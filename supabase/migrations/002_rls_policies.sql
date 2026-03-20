-- WMS Pro - RLS Policies (Multi-Tenancy)
-- Run AFTER 001_initial_schema.sql

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE bin_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE picking_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_memos ENABLE ROW LEVEL SECURITY;
ALTER TABLE returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE part_compatibility ENABLE ROW LEVEL SECURITY;
ALTER TABLE serial_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE supersessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cross_references ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION get_user_organization_id()
RETURNS UUID AS $$
  SELECT organization_id FROM users WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM users WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION get_user_warehouse_id()
RETURNS UUID AS $$
  SELECT warehouse_id FROM users WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_owner_or_admin()
RETURNS BOOLEAN AS $$
  SELECT get_user_role() IN ('owner', 'admin')
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ============================================================
-- ORGANIZATIONS
-- ============================================================
CREATE POLICY "_orgs_select" ON organizations FOR SELECT
  USING (id = get_user_organization_id());

CREATE POLICY "orgs_manage" ON organizations FOR ALL
  USING (get_user_role() = 'owner');

-- ============================================================
-- USERS
-- ============================================================
CREATE POLICY "users_select" ON users FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "users_manage" ON users FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- CLIENTS
-- ============================================================
CREATE POLICY "clients_select" ON clients FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "clients_manage" ON clients FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- WAREHOUSES
-- ============================================================
CREATE POLICY "warehouses_select" ON warehouses FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "warehouses_manage" ON warehouses FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- BIN LOCATIONS
-- ============================================================
CREATE POLICY "bins_select" ON bin_locations FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "bins_manage" ON bin_locations FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE POLICY "categories_select" ON categories FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "categories_manage" ON categories FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- SUPPLIERS
-- ============================================================
CREATE POLICY "suppliers_select" ON suppliers FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "suppliers_manage" ON suppliers FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- PARTS
-- ============================================================
CREATE POLICY "parts_select" ON parts FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "parts_manage" ON parts FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- VEHICLES (reference data)
-- ============================================================
CREATE POLICY "vehicles_select" ON vehicles FOR SELECT USING (true);
CREATE POLICY "vehicles_manage" ON vehicles FOR ALL
  USING (is_owner_or_admin());

-- ============================================================
-- PART COMPATIBILITY
-- ============================================================
CREATE POLICY "compat_select" ON part_compatibility FOR SELECT
  USING (part_id IN (SELECT id FROM parts WHERE organization_id = get_user_organization_id()));

CREATE POLICY "compat_manage" ON part_compatibility FOR ALL
  USING (part_id IN (SELECT id FROM parts WHERE organization_id = get_user_organization_id())
    AND is_owner_or_admin());

-- ============================================================
-- SUPERSESSIONS
-- ============================================================
CREATE POLICY "supersessions_select" ON supersessions FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "supersessions_manage" ON supersessions FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- CROSS REFERENCES
-- ============================================================
CREATE POLICY "xrefs_select" ON cross_references FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "xrefs_manage" ON cross_references FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- INVENTORY
-- ============================================================
CREATE POLICY "inventory_select" ON inventory FOR SELECT
  USING (
    warehouse_id IN (SELECT id FROM warehouses WHERE organization_id = get_user_organization_id())
    AND (
      get_user_role() IN ('owner', 'admin')
      OR warehouse_id = get_user_warehouse_id()
    )
  );

CREATE POLICY "inventory_manage" ON inventory FOR ALL
  USING (
    warehouse_id IN (SELECT id FROM warehouses WHERE organization_id = get_user_organization_id())
    AND get_user_role() IN ('owner', 'admin', 'staff')
  );

-- ============================================================
-- SERIAL NUMBERS
-- ============================================================
CREATE POLICY "serial_select" ON serial_numbers FOR SELECT
  USING (
    warehouse_id IN (SELECT id FROM warehouses WHERE organization_id = get_user_organization_id())
    AND (
      get_user_role() IN ('owner', 'admin')
      OR warehouse_id = get_user_warehouse_id()
    )
  );

CREATE POLICY "serial_manage" ON serial_numbers FOR ALL
  USING (
    warehouse_id IN (SELECT id FROM warehouses WHERE organization_id = get_user_organization_id())
    AND get_user_role() IN ('owner', 'admin', 'staff')
  );

-- ============================================================
-- CLIENT PRICING TIERS
-- ============================================================
CREATE POLICY "pricing_select" ON client_pricing_tiers FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "pricing_manage" ON client_pricing_tiers FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- ORDERS
-- ============================================================
CREATE POLICY "orders_select" ON orders FOR SELECT
  USING (
    organization_id = get_user_organization_id()
    AND (
      get_user_role() IN ('owner', 'admin')
      OR get_user_role() = 'staff'
      OR client_id IN (
          SELECT client_id FROM client_users WHERE user_id = auth.uid()
        )
    )
  );

CREATE POLICY "orders_insert" ON orders FOR INSERT
  WITH CHECK (
    organization_id = get_user_organization_id()
    AND get_user_role() IN ('owner', 'admin', 'client')
  );

CREATE POLICY "orders_update" ON orders FOR UPDATE
  USING (
    organization_id = get_user_organization_id()
    AND get_user_role() IN ('owner', 'admin', 'staff')
  );

-- ============================================================
-- ORDER ITEMS
-- ============================================================
CREATE POLICY "order_items_select" ON order_items FOR SELECT
  USING (order_id IN (SELECT id FROM orders WHERE organization_id = get_user_organization_id()));

CREATE POLICY "order_items_manage" ON order_items FOR ALL
  USING (order_id IN (SELECT id FROM orders WHERE organization_id = get_user_organization_id())
    AND get_user_role() IN ('owner', 'admin', 'staff'));

-- ============================================================
-- PICKING TASKS
-- ============================================================
CREATE POLICY "picking_select" ON picking_tasks FOR SELECT
  USING (
    organization_id = get_user_organization_id()
    AND (
      assigned_to = auth.uid()
      OR get_user_role() IN ('owner', 'admin')
    )
  );

CREATE POLICY "picking_manage" ON picking_tasks FOR ALL
  USING (organization_id = get_user_organization_id() AND get_user_role() IN ('owner', 'admin'));

-- ============================================================
-- INVENTORY MOVEMENTS (audit trail)
-- ============================================================
CREATE POLICY "movements_select" ON inventory_movements FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "movements_insert" ON inventory_movements FOR INSERT
  WITH CHECK (
    organization_id = get_user_organization_id()
    AND get_user_role() IN ('owner', 'admin', 'staff')
  );

-- ============================================================
-- CREDIT MEMOS
-- ============================================================
CREATE POLICY "memos_select" ON credit_memos FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "memos_manage" ON credit_memos FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- RETURNS
-- ============================================================
CREATE POLICY "returns_select" ON returns FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "returns_manage" ON returns FOR ALL
  USING (organization_id = get_user_organization_id() AND is_owner_or_admin());

-- ============================================================
-- REALTIME
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE inventory;
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE picking_tasks;
