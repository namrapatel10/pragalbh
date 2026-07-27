-- Pragalbh Overseas - Coil Tracking System Database Schema
-- Database: PostgreSQL / Supabase
-- Includes Output Diameter tracking, Audit Logs, UUID primary keys, Indexing, and Row Level Security (RLS)

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Companies Table
CREATE TABLE IF NOT EXISTS public.companies (
    company_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name TEXT NOT NULL,
    company_type TEXT NOT NULL CHECK (company_type IN ('Supplier', 'Annealing', 'Wire Draw')),
    contact_person TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Purchases Table
CREATE TABLE IF NOT EXISTS public.purchases (
    purchase_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
    supplier_id UUID NOT NULL REFERENCES public.companies(company_id) ON DELETE RESTRICT,
    invoice_number TEXT NOT NULL,
    grade TEXT NOT NULL,
    input_diameter NUMERIC(6,2) NOT NULL CHECK (input_diameter > 0),
    output_diameter NUMERIC(6,2) CHECK (output_diameter > 0),
    purchased_weight NUMERIC(12,2) NOT NULL CHECK (purchased_weight > 0),
    cost NUMERIC(14,2) DEFAULT 0.00 CHECK (cost >= 0),
    annealing_required BOOLEAN NOT NULL DEFAULT TRUE,
    status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Transit', 'Completed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Movements Table
CREATE TABLE IF NOT EXISTS public.movements (
    movement_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_id UUID NOT NULL REFERENCES public.purchases(purchase_id) ON DELETE CASCADE,
    from_location TEXT NOT NULL CHECK (from_location IN ('Supplier', 'Annealing', 'Wire Draw', 'Factory')),
    to_location TEXT NOT NULL CHECK (to_location IN ('Annealing', 'Wire Draw', 'Factory')),
    company_id UUID NOT NULL REFERENCES public.companies(company_id) ON DELETE RESTRICT,
    movement_type TEXT NOT NULL DEFAULT 'Dispatch' CHECK (movement_type IN ('Dispatch', 'Receipt', 'Processing')),
    weight NUMERIC(12,2) NOT NULL CHECK (weight > 0),
    received_weight NUMERIC(12,2),
    output_diameter NUMERIC(6,2),
    loss_weight NUMERIC(12,2) DEFAULT 0.00 CHECK (loss_weight >= 0),
    loss_percent NUMERIC(5,2) DEFAULT 0.00 CHECK (loss_percent >= 0),
    movement_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL DEFAULT 'Completed' CHECK (status IN ('Pending', 'In Process', 'Completed', 'Dispatched', 'Received', 'In Processing')),
    remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Audit Logs Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
    log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor TEXT NOT NULL DEFAULT 'Staff Member',
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id UUID,
    old_value JSONB,
    new_value JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_purchases_supplier ON public.purchases(supplier_id);
CREATE INDEX IF NOT EXISTS idx_purchases_invoice ON public.purchases(invoice_number);
CREATE INDEX IF NOT EXISTS idx_purchases_grade ON public.purchases(grade);
CREATE INDEX IF NOT EXISTS idx_purchases_status ON public.purchases(status);
CREATE INDEX IF NOT EXISTS idx_movements_purchase ON public.movements(purchase_id);
CREATE INDEX IF NOT EXISTS idx_movements_company ON public.movements(company_id);
CREATE INDEX IF NOT EXISTS idx_movements_from_to ON public.movements(from_location, to_location);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table ON public.audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_record ON public.audit_logs(record_id);

-- 7. Enable Row Level Security (RLS)
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow public read companies" ON public.companies FOR SELECT USING (true);
CREATE POLICY "Allow public insert companies" ON public.companies FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update companies" ON public.companies FOR UPDATE USING (true);
CREATE POLICY "Allow public delete companies" ON public.companies FOR DELETE USING (true);

CREATE POLICY "Allow public read purchases" ON public.purchases FOR SELECT USING (true);
CREATE POLICY "Allow public insert purchases" ON public.purchases FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update purchases" ON public.purchases FOR UPDATE USING (true);
CREATE POLICY "Allow public delete purchases" ON public.purchases FOR DELETE USING (true);

CREATE POLICY "Allow public read movements" ON public.movements FOR SELECT USING (true);
CREATE POLICY "Allow public insert movements" ON public.movements FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update movements" ON public.movements FOR UPDATE USING (true);
CREATE POLICY "Allow public delete movements" ON public.movements FOR DELETE USING (true);

CREATE POLICY "Allow public read audit_logs" ON public.audit_logs FOR SELECT USING (true);
CREATE POLICY "Allow public insert audit_logs" ON public.audit_logs FOR INSERT WITH CHECK (true);

-- 8. Seed Companies (Hex UUIDs)
INSERT INTO public.companies (company_id, company_name, company_type, contact_person, phone) VALUES
('10000000-0000-0000-0000-000000000001', 'Tata Steel Ltd - Wire Rod Division', 'Supplier', 'Rajesh Sharma', '+91 98765 43210'),
('10000000-0000-0000-0000-000000000002', 'JSW Steel Products Ltd', 'Supplier', 'Vikram Patel', '+91 98123 45678'),
('10000000-0000-0000-0000-000000000003', 'Apex Thermal Annealers', 'Annealing', 'Amit Kumar', '+91 99887 76655'),
('10000000-0000-0000-0000-000000000004', 'Thermal Heat Treaters', 'Annealing', 'Sanjay Mehta', '+91 97654 32109'),
('10000000-0000-0000-0000-000000000005', 'Precision Wire Drawers Pvt Ltd', 'Wire Draw', 'Manoj Gupta', '+91 98989 89898'),
('10000000-0000-0000-0000-000000000006', 'National Fastener Wire Processing', 'Wire Draw', 'Ramesh Shah', '+91 91234 56789')
ON CONFLICT (company_id) DO NOTHING;

-- Seed Sample Purchases (Hex UUIDs)
INSERT INTO public.purchases (purchase_id, purchase_date, supplier_id, invoice_number, grade, input_diameter, output_diameter, purchased_weight, cost, annealing_required, status) VALUES
('20000000-0000-0000-0000-000000000001', '2026-07-20', '10000000-0000-0000-0000-000000000001', 'INV-2026-0891', 'SAE 1008', 5.50, 4.20, 5000.00, 325000.00, true, 'In Transit'),
('20000000-0000-0000-0000-000000000002', '2026-07-22', '10000000-0000-0000-0000-000000000002', 'INV-JSW-4012', 'HC 80B', 6.50, 5.00, 8500.00, 612000.00, true, 'In Transit'),
('20000000-0000-0000-0000-000000000003', '2026-07-24', '10000000-0000-0000-0000-000000000001', 'INV-2026-0940', 'CHQ 10B21', 8.00, 6.00, 4000.00, 280000.00, false, 'In Transit')
ON CONFLICT (purchase_id) DO NOTHING;

-- Seed Sample Movements (Hex UUIDs)
INSERT INTO public.movements (movement_id, purchase_id, from_location, to_location, company_id, movement_type, weight, received_weight, output_diameter, loss_weight, loss_percent, movement_date, status, remarks) VALUES
('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Supplier', 'Annealing', '10000000-0000-0000-0000-000000000003', 'Dispatch', 3500.00, 3500.00, NULL, 0.00, 0.00, '2026-07-21', 'Received', 'Dispatched 3,500 kg to Apex Annealers'),
('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'Annealing', 'Wire Draw', '10000000-0000-0000-0000-000000000005', 'Dispatch', 2000.00, 2000.00, 4.20, 0.00, 0.00, '2026-07-23', 'Received', 'Sent for drawing down to 4.20mm'),
('30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000001', 'Wire Draw', 'Factory', '10000000-0000-0000-0000-000000000005', 'Dispatch', 1000.00, 975.00, 4.20, 25.00, 2.50, '2026-07-25', 'Received', 'Delivered 975 kg finished drawn coil into Factory (25 kg scale loss)')
ON CONFLICT (movement_id) DO NOTHING;
