import { clsx, type ClassValue } from 'clsx';
import { type LocationStock, type Movement, type Purchase } from './types';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Format weight in Kilograms with commas (e.g. 5,000 kg)
 */
export function formatWeight(kg: number | null | undefined): string {
  if (kg === null || kg === undefined || isNaN(kg)) return '0 kg';
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(kg) + ' kg';
}

/**
 * Format currency in INR (₹)
 */
export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format date string to Indian format DD Mon YYYY
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateString;
  }
}

/**
 * Shorten UUID for high-density ERP tables
 */
export function shortUuid(uuid: string): string {
  if (!uuid) return '';
  if (uuid.length < 8) return uuid;
  return '#' + uuid.substring(0, 8).toUpperCase();
}

/**
 * Calculate stock balances for a single purchase based on its movements.
 *
 * Simplified rules:
 * - `weight` is the single source of truth for each movement leg.
 * - Intermediate legs (Supplier→Annealing, Annealing→Wire Draw, Wire Draw→Factory)
 *   all use `weight` as the dispatched AND received quantity.
 * - Loss is ONLY calculated at Factory arrival:
 *     Loss = purchased_weight − total weight received at Factory
 * - Factory "received" = sum of `weight` for all movements where to_location = 'Factory'.
 */
export function calculatePurchaseStock(
  purchase: Purchase,
  movements: Movement[]
): LocationStock {
  const pMovements = movements.filter((m) => m.purchase_id === purchase.purchase_id);

  // ── 1. Supplier balance ───────────────────────────────────────────────────
  const sentFromSupplier = pMovements
    .filter((m) => m.from_location === 'Supplier')
    .reduce((sum, m) => sum + (m.weight || 0), 0);

  const supplierStock = Math.max(0, purchase.purchased_weight - sentFromSupplier);

  // ── 2. Annealing balance ──────────────────────────────────────────────────
  const receivedAtAnnealing = pMovements
    .filter((m) => m.to_location === 'Annealing')
    .reduce((sum, m) => sum + (m.weight || 0), 0);

  const sentFromAnnealing = pMovements
    .filter((m) => m.from_location === 'Annealing')
    .reduce((sum, m) => sum + (m.weight || 0), 0);

  const annealingStock = Math.max(0, receivedAtAnnealing - sentFromAnnealing);

  // ── 3. Wire Draw balance ──────────────────────────────────────────────────
  const receivedAtWireDraw = pMovements
    .filter((m) => m.to_location === 'Wire Draw')
    .reduce((sum, m) => sum + (m.weight || 0), 0);

  const sentFromWireDraw = pMovements
    .filter((m) => m.from_location === 'Wire Draw')
    .reduce((sum, m) => sum + (m.weight || 0), 0);

  const wireDrawStock = Math.max(0, receivedAtWireDraw - sentFromWireDraw);

  // ── 4. Factory balance (what has arrived at Factory) ─────────────────────
  const factoryStock = pMovements
    .filter((m) => m.to_location === 'Factory')
    .reduce((sum, m) => sum + (m.weight || 0), 0);

  // ── 5. Derived values ─────────────────────────────────────────────────────
  const availableStock = supplierStock + annealingStock + wireDrawStock;
  const pendingStock = Math.max(0, purchase.purchased_weight - factoryStock);

  // ── 6. Loss — calculated ONLY when Invoice status is Marked Completed ────
  // Formula: Loss (KG) = Supplier Invoice Weight − Total Weight Received at Factory
  // Zero loss calculated during dispatch, wire drawing, or intermediate steps.
  let totalLoss = 0;
  let lossPercent = 0;

  if (purchase.status === 'Completed') {
    totalLoss = Math.max(0, purchase.purchased_weight - factoryStock);
    lossPercent = purchase.purchased_weight > 0 ? (totalLoss / purchase.purchased_weight) * 100 : 0;
  }

  return {
    supplier: supplierStock,
    annealing: annealingStock,
    wire_draw: wireDrawStock,
    factory: factoryStock,
    pending_stock: pendingStock,
    available_stock: availableStock,
    total_loss: Math.round(totalLoss * 100) / 100,
    loss_percent: Math.round(lossPercent * 100) / 100,
  };
}

/**
 * Determine a human-readable "current location" for a purchase
 * based on where stock is currently sitting.
 */
export function getCurrentLocation(stock: LocationStock): string {
  if (stock.wire_draw > 0) return 'Wire Draw';
  if (stock.annealing > 0) return 'Annealing';
  if (stock.supplier > 0) return 'Supplier';
  if (stock.factory > 0) return 'Factory';
  return 'In Transit';
}
