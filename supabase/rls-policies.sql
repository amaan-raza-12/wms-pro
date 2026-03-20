-- Enable Row Level Security on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE bins ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE po_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE receiving ENABLE ROW LEVEL SECURITY;
ALTER TABLE receiving_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycle_counts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cycle_count_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfer_items ENABLE ROW LEVEL SECURITY;

-- Organizations: Users can only see their own organization
CREATE POLICY "Users can view own organization"
  ON organizations FOR SELECT
  USING (id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

-- Profiles: Users can view all profiles in their org
CREATE POLICY "Users can view profiles in org"
  ON profiles FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

-- Profiles: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid());

-- Profiles: Only owners can insert new profiles
CREATE POLICY "Owners can insert profiles"
  ON profiles FOR INSERT
  WITH CHECK (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role = 'owner'
  ));

-- Warehouses: Users can CRUD warehouses in their org
CREATE POLICY "Users can view warehouses in org"
  ON warehouses FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can insert warehouses"
  ON warehouses FOR INSERT
  WITH CHECK (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
  ));

CREATE POLICY "Admins can update warehouses"
  ON warehouses FOR UPDATE
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
  ));

CREATE POLICY "Owners can delete warehouses"
  ON warehouses FOR DELETE
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role = 'owner'
  ));

-- Bins: Same pattern as warehouses
CREATE POLICY "Users can view bins in org"
  ON bins FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can CRUD bins"
  ON bins FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
  ));

-- Customers: Users can view customers, admins can CRUD
CREATE POLICY "Users can view customers in org"
  ON customers FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can CRUD customers"
  ON customers FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
  ));

-- Suppliers: Same pattern
CREATE POLICY "Users can view suppliers in org"
  ON suppliers FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can CRUD suppliers"
  ON suppliers FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
  ));

-- Categories: Same pattern
CREATE POLICY "Users can view categories in org"
  ON categories FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can CRUD categories"
  ON categories FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
  ));

-- Items: Users can view, admins can CRUD
CREATE POLICY "Users can view items in org"
  ON items FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can CRUD items"
  ON items FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
  ));

-- Stock: Users can view, staff+ can update
CREATE POLICY "Users can view stock in org"
  ON stock FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can update stock"
  ON stock FOR UPDATE
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

CREATE POLICY "Staff can insert stock"
  ON stock FOR INSERT
  WITH CHECK (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

-- Stock Movements: Users can view, staff+ can insert
CREATE POLICY "Users can view stock movements in org"
  ON stock_movements FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can insert stock movements"
  ON stock_movements FOR INSERT
  WITH CHECK (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

-- Orders: Users can view their org, staff+ can create
CREATE POLICY "Users can view orders in org"
  ON orders FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can insert orders"
  ON orders FOR INSERT
  WITH CHECK (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

CREATE POLICY "Staff can update orders"
  ON orders FOR UPDATE
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

-- Order Items: Same as orders
CREATE POLICY "Users can view order items in org"
  ON order_items FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can CRUD order items"
  ON order_items FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

-- Purchase Orders: Same pattern
CREATE POLICY "Users can view POs in org"
  ON purchase_orders FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can CRUD POs"
  ON purchase_orders FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
  ));

-- PO Items: Same pattern
CREATE POLICY "Users can view PO items in org"
  ON po_items FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can CRUD PO items"
  ON po_items FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin')
  ));

-- Receiving: Same pattern
CREATE POLICY "Users can view receiving in org"
  ON receiving FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can CRUD receiving"
  ON receiving FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

-- Receiving Items: Same pattern
CREATE POLICY "Users can view receiving items in org"
  ON receiving_items FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can CRUD receiving items"
  ON receiving_items FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

-- Cycle Counts: Same pattern
CREATE POLICY "Users can view cycle counts in org"
  ON cycle_counts FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can CRUD cycle counts"
  ON cycle_counts FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

-- Cycle Count Items: Same pattern
CREATE POLICY "Users can view cycle count items in org"
  ON cycle_count_items FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can CRUD cycle count items"
  ON cycle_count_items FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

-- Transfers: Same pattern
CREATE POLICY "Users can view transfers in org"
  ON transfers FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can CRUD transfers"
  ON transfers FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));

-- Transfer Items: Same pattern
CREATE POLICY "Users can view transfer items in org"
  ON transfer_items FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Staff can CRUD transfer items"
  ON transfer_items FOR ALL
  USING (organization_id IN (
    SELECT organization_id FROM profiles WHERE id = auth.uid() AND role IN ('owner', 'admin', 'staff')
  ));
