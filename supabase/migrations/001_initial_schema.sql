-- WMS Pro - Complete Database Schema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ENUMS
CREATE TYPE user_role AS ENUM ('owner', 'admin', 'staff', 'client');
CREATE TYPE order_status AS ENUM ('draft', 'pending', 'processing', 'shipped', 'delivered', 'cancelled');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'partial', 'refunded');
CREATE TYPE movement_type AS ENUM ('receive', 'pick', 'adjust', 'transfer', 'return', 'sale');

-- ORGANIZATIONS
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    plan TEXT DEFAULT 'starter',
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- USERS
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    role user_role NOT NULL DEFAULT 'staff',
    full_name TEXT,
    email TEXT,
    phone TEXT,
    warehouse_id UUID,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_users_org ON users(organization_id);

-- WAREHOUSES
CREATE TABLE warehouses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    address JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, code)
);
ALTER TABLE users ADD CONSTRAINT fk_users_warehouse FOREIGN KEY (warehouse_id) REFERENCES warehouses(id) ON DELETE SET NULL;
CREATE INDEX idx_warehouses_org ON warehouses(organization_id);

-- CLIENTS
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    company_name TEXT NOT NULL,
    contact_name TEXT, email TEXT, phone TEXT,
    billing_address JSONB DEFAULT '{}',
    shipping_address JSONB DEFAULT '{}',
    credit_limit NUMERIC(12,2) DEFAULT 0,
    payment_terms TEXT DEFAULT 'net_30',
    tax_exempt BOOLEAN DEFAULT false, tax_id TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_clients_org ON clients(organization_id);

-- CLIENT USERS
CREATE TABLE client_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role TEXT DEFAULT 'buyer',
    approval_limit NUMERIC(12,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(client_id, user_id)
);

-- CATEGORIES
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    parent_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, code)
);
CREATE INDEX idx_categories_org ON categories(organization_id);

-- SUPPLIERS
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL, code TEXT NOT NULL,
    contact_name TEXT, email TEXT, phone TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, code)
);
CREATE INDEX idx_suppliers_org ON suppliers(organization_id);

-- BIN LOCATIONS
CREATE TABLE bin_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    warehouse_id UUID REFERENCES warehouses(id) ON DELETE CASCADE NOT NULL,
    zone TEXT NOT NULL, aisle TEXT NOT NULL, rack TEXT NOT NULL, bin TEXT NOT NULL,
    barcode TEXT UNIQUE, is_active BOOLEAN DEFAULT true,
    UNIQUE(warehouse_id, zone, aisle, rack, bin)
);
CREATE INDEX idx_bins_org ON bin_locations(organization_id);
CREATE INDEX idx_bins_warehouse ON bin_locations(warehouse_id);

-- PARTS
CREATE TABLE parts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    sku TEXT NOT NULL, mpn TEXT, name TEXT NOT NULL, description TEXT,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    brand TEXT, weight_lbs NUMERIC(8,2),
    dimensions_in JSONB DEFAULT '{"l":0,"w":0,"h":0}',
    cost NUMERIC(10,2) DEFAULT 0, price NUMERIC(10,2) DEFAULT 0,
    reorder_point INTEGER DEFAULT 0, reorder_qty INTEGER DEFAULT 0,
    primary_supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
    lead_time_days INTEGER DEFAULT 0, is_active BOOLEAN DEFAULT true,
    is_kit BOOLEAN DEFAULT false, kit_components JSONB DEFAULT '[]',
    has_serial BOOLEAN DEFAULT false, has_hazmat BOOLEAN DEFAULT false,
    has_core_charge BOOLEAN DEFAULT false, core_charge_amount NUMERIC(10,2),
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, sku)
);
CREATE INDEX idx_parts_org ON parts(organization_id);
CREATE INDEX idx_parts_sku ON parts(sku);

-- VEHICLES
CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    year INTEGER NOT NULL, make TEXT NOT NULL, model TEXT NOT NULL,
    engine TEXT, submodel TEXT, is_active BOOLEAN DEFAULT true,
    UNIQUE(year, make, model, COALESCE(engine,''))
);
CREATE INDEX idx_vehicles_ymm ON vehicles(year, make, model);

-- PART COMPATIBILITY
CREATE TABLE part_compatibility (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    part_id UUID REFERENCES parts(id) ON DELETE CASCADE NOT NULL,
    vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE NOT NULL,
    fitment_position TEXT, basevehicleid TEXT, qualifier TEXT,
    UNIQUE(part_id, vehicle_id)
);

-- CROSS REFERENCES
CREATE TABLE cross_references (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    part_id UUID REFERENCES parts(id) ON DELETE CASCADE NOT NULL,
    reference_type TEXT, reference_number TEXT, reference_brand TEXT,
    UNIQUE(part_id, reference_type, reference_number)
);

-- SUPERSESSIONS
CREATE TABLE supersessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    original_part_id UUID REFERENCES parts(id) ON DELETE CASCADE NOT NULL,
    superseded_part_id UUID REFERENCES parts(id) ON DELETE CASCADE NOT NULL,
    direction TEXT DEFAULT 'to_new',
    UNIQUE(original_part_id, superseded_part_id)
);

-- INVENTORY
CREATE TABLE inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    part_id UUID REFERENCES parts(id) ON DELETE CASCADE NOT NULL,
    warehouse_id UUID REFERENCES warehouses(id) ON DELETE CASCADE NOT NULL,
    bin_id UUID REFERENCES bin_locations(id) ON DELETE SET NULL,
    quantity_on_hand INTEGER DEFAULT 0, quantity_reserved INTEGER DEFAULT 0,
    quantity_on_order INTEGER DEFAULT 0, last_counted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(part_id, warehouse_id, bin_id)
);
CREATE INDEX idx_inventory_part ON inventory(part_id);
CREATE INDEX idx_inventory_warehouse ON inventory(warehouse_id);

-- SERIAL NUMBERS
CREATE TABLE serial_numbers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    part_id UUID REFERENCES parts(id) ON DELETE CASCADE NOT NULL,
    warehouse_id UUID REFERENCES warehouses(id) ON DELETE CASCADE NOT NULL,
    serial_number TEXT NOT NULL, bin_id UUID REFERENCES bin_locations(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'available', cost NUMERIC(10,2),
    received_at TIMESTAMPTZ, sold_at TIMESTAMPTZ,
    UNIQUE(part_id, serial_number)
);

-- CLIENT PRICING TIERS
CREATE TABLE client_pricing_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    tier_name TEXT, discount_percent NUMERIC(5,2) DEFAULT 0,
    discount_amount NUMERIC(10,2) DEFAULT 0, is_default BOOLEAN DEFAULT false
);

-- ORDERS
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
    order_number TEXT NOT NULL, status order_status DEFAULT 'draft',
    payment_status payment_status DEFAULT 'pending',
    subtotal NUMERIC(12,2) DEFAULT 0, tax_amount NUMERIC(12,2) DEFAULT 0,
    shipping_amount NUMERIC(12,2) DEFAULT 0, total NUMERIC(12,2) DEFAULT 0,
    shipping_method TEXT, tracking_number TEXT, tracking_url TEXT,
    shipped_at TIMESTAMPTZ, placed_by UUID REFERENCES auth.users(id),
    approved_by UUID REFERENCES auth.users(id), notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, order_number)
);
CREATE INDEX idx_orders_org ON orders(organization_id);
CREATE INDEX idx_orders_client ON orders(client_id);
CREATE INDEX idx_orders_status ON orders(status);

-- ORDER ITEMS
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    part_id UUID REFERENCES parts(id) ON DELETE SET NULL,
    sku TEXT NOT NULL, part_name TEXT,
    quantity_ordered INTEGER NOT NULL, quantity_picked INTEGER DEFAULT 0,
    quantity_shipped INTEGER DEFAULT 0, unit_price NUMERIC(10,2) NOT NULL,
    line_total NUMERIC(12,2) NOT NULL, serial_number_id UUID REFERENCES serial_numbers(id),
    is_substitution BOOLEAN DEFAULT false, original_part_id UUID REFERENCES parts(id),
    notes TEXT, created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_order_items_order ON order_items(order_id);

-- PICKING TASKS
CREATE TABLE picking_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'pending', priority INTEGER DEFAULT 5,
    notes TEXT, started_at TIMESTAMPTZ, completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- INVENTORY MOVEMENTS
CREATE TABLE inventory_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    part_id UUID REFERENCES parts(id) ON DELETE CASCADE NOT NULL,
    warehouse_id UUID REFERENCES warehouses(id) ON DELETE CASCADE NOT NULL,
    bin_id UUID REFERENCES bin_locations(id) ON DELETE SET NULL,
    movement_type movement_type NOT NULL, quantity INTEGER NOT NULL,
    quantity_before INTEGER NOT NULL, quantity_after INTEGER NOT NULL,
    reference_type TEXT, reference_id UUID, reason TEXT, notes TEXT,
    created_by UUID REFERENCES auth.users(id), created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_movements_part ON inventory_movements(part_id);

-- CREDIT MEMOS
CREATE TABLE credit_memos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    credit_memo_number TEXT NOT NULL, amount NUMERIC(12,2) NOT NULL,
    balance NUMERIC(12,2) NOT NULL, applied_to_order_id UUID REFERENCES orders(id),
    status TEXT DEFAULT 'open', notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, credit_memo_number)
);

-- RETURNS
CREATE TABLE returns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    return_number TEXT NOT NULL, order_id UUID REFERENCES orders(id),
    status TEXT DEFAULT 'requested', reason_code TEXT,
    restocking_fee NUMERIC(10,2) DEFAULT 0, credit_amount NUMERIC(12,2),
    notes TEXT, created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, return_number)
);

-- PURCHASE ORDERS
CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
    po_number TEXT NOT NULL, status TEXT DEFAULT 'draft',
    expected_date DATE, subtotal NUMERIC(12,2) DEFAULT 0,
    tax_amount NUMERIC(12,2) DEFAULT 0, total NUMERIC(12,2) DEFAULT 0,
    notes TEXT, created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, po_number)
);

-- PURCHASE ORDER ITEMS
CREATE TABLE purchase_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_order_id UUID REFERENCES purchase_orders(id) ON DELETE CASCADE NOT NULL,
    part_id UUID REFERENCES parts(id) ON DELETE SET NULL,
    sku TEXT NOT NULL, part_name TEXT,
    quantity_ordered INTEGER NOT NULL, quantity_received INTEGER DEFAULT 0,
    unit_cost NUMERIC(10,2) NOT NULL, line_total NUMERIC(12,2) NOT NULL
);

-- CYCLE COUNTS
CREATE TABLE cycle_counts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    warehouse_id UUID REFERENCES warehouses(id) ON DELETE CASCADE NOT NULL,
    cycle_count_number TEXT NOT NULL, status TEXT DEFAULT 'pending',
    counted_by UUID REFERENCES auth.users(id), counted_at TIMESTAMPTZ,
    notes TEXT, created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, cycle_count_number)
);

-- CYCLE COUNT ITEMS
CREATE TABLE cycle_count_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cycle_count_id UUID REFERENCES cycle_counts(id) ON DELETE CASCADE NOT NULL,
    part_id UUID REFERENCES parts(id) ON DELETE CASCADE NOT NULL,
    bin_id UUID REFERENCES bin_locations(id) ON DELETE SET NULL,
    expected_qty INTEGER NOT NULL, counted_qty INTEGER,
    variance INTEGER, status TEXT DEFAULT 'pending'
);

-- INTER-WAREHOUSE TRANSFERS
CREATE TABLE transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
    transfer_number TEXT NOT NULL,
    from_warehouse_id UUID REFERENCES warehouses(id) ON DELETE CASCADE NOT NULL,
    to_warehouse_id UUID REFERENCES warehouses(id) ON DELETE CASCADE NOT NULL,
    status TEXT DEFAULT 'pending',
    notes TEXT, created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, transfer_number)
);

-- TRANSFER ITEMS
CREATE TABLE transfer_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transfer_id UUID REFERENCES transfers(id) ON DELETE CASCADE NOT NULL,
    part_id UUID REFERENCES parts(id) ON DELETE CASCADE NOT NULL,
    quantity_sent INTEGER DEFAULT 0, quantity_received INTEGER DEFAULT 0
);
