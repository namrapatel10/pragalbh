export type CompanyType = 'Supplier' | 'Annealing' | 'Wire Draw';

export type LocationType = 'Supplier' | 'Annealing' | 'Wire Draw' | 'Factory';

export type MovementStatus = 'Pending' | 'In Process' | 'Completed' | 'Dispatched' | 'Received';

export type PurchaseStatus = 'Open' | 'In Transit' | 'Completed';

export interface Company {
  company_id: string;
  company_name: string;
  company_type: CompanyType;
  contact_person?: string;
  phone?: string;
  created_at?: string;
}

export interface SteelGrade {
  grade_id: string;
  grade_name: string;
  description?: string;
  created_at?: string;
}

export interface Purchase {
  purchase_id: string;
  purchase_date: string;
  supplier_id: string;
  invoice_number: string;
  grade: string;
  input_diameter: number; // Raw Wire Rod Size in mm
  output_diameter?: number; // Target Wire Draw Size in mm
  purchased_weight: number; // in kg
  cost: number; // in INR
  annealing_required: boolean;
  status: PurchaseStatus;
  final_loss_kg?: number; // Calculated ONLY when marked Completed
  final_loss_percent?: number; // Calculated ONLY when marked Completed
  created_at?: string;

  // Joined relation
  supplier?: Company;
}

export interface Movement {
  movement_id: string;
  purchase_id: string;
  from_location: LocationType;
  to_location: LocationType;
  company_id: string;
  movement_type: 'Dispatch' | 'Receipt' | 'Processing';
  weight: number; // Weight moved (kg) — single source of truth
  received_weight?: number; // Kept for DB compatibility; always equals weight for non-factory legs
  output_diameter?: number; // Output diameter (mm) — Mandatory for Wire Draw
  loss_weight: number; // Factory loss weight (0 for non-factory legs)
  loss_percent: number; // Auto-calculated percentage (0 for non-factory legs)
  movement_date: string;
  status: MovementStatus;
  remarks?: string;
  created_at?: string;

  // Joined relations
  company?: Company;
  purchase?: Purchase;
}

export interface LocationStock {
  supplier: number;
  annealing: number;
  wire_draw: number;
  factory: number;
  pending_stock: number; // Purchased weight minus Factory received weight
  available_stock: number; // Stock currently sitting at Supplier + Annealing + Wire Draw
  total_loss: number; // Computed strictly at Factory: purchased_weight - factory_received
  loss_percent: number;
}

export interface DashboardMetrics {
  totalPurchased: number;
  supplierStock: number;
  annealingStock: number;
  wireDrawStock: number;
  factoryStock: number;
  pendingStock: number;
  availableStock: number;
  totalLossWeight: number;
  averageLossPercent: number;
  openPurchasesCount: number;
  completedPurchasesCount: number;
  inTransitPurchasesCount: number;
}

/**
 * Form data for recording a movement — designed for Wire Draw & process movements.
 */
export interface MovementFormData {
  purchase_id: string;
  from_location: LocationType;
  to_location: LocationType;
  company_id: string;
  weight: number; // Weight Sent (KG)
  output_diameter?: number; // Mandatory for Wire Draw movements
  movement_date: string;
  status?: MovementStatus;
  remarks?: string;
}

export interface AuditLog {
  log_id: string;
  actor: string;
  action: string;
  table_name: string;
  record_id?: string;
  old_value?: any;
  new_value?: any;
  created_at: string;
}

/**
 * Only one card type on dashboard: Available Stock.
 */
export type StockCardType = 'AVAILABLE_STOCK';

export interface StockDetailItem {
  purchase_id: string;
  invoice_number: string;
  supplier_name: string;
  grade: string;
  input_diameter: number;
  purchased_weight: number;
  current_location: string;
  available_weight: number;
  status: PurchaseStatus;
}
