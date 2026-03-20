# WMS Pro - Complete Setup Guide

## Step 1: Supabase Database Setup

1. Go to https://supabase.com and select your project
2. Open **SQL Editor** in the left sidebar
3. **Run each migration file in order:**

### Migration 1: Initial Schema (308 lines)
Copy contents of: `supabase/migrations/001_initial_schema.sql`
Paste and run in SQL Editor

### Migration 2: RLS Policies (169 lines)
Copy contents of: `supabase/migrations/002_rls_policies.sql`
Paste and run in SQL Editor

### Migration 3: Operations Tables (if exists)
Copy contents of: `supabase/migrations/003_operations.sql`
Paste and run in SQL Editor

---

## Step 2: Create Your Account

1. Go to your WMS Pro app URL
2. Click **Sign Up**
3. Create your organization

> **Note:** The first user will be created as **owner** role. You need to manually update your user record to set role='owner' in the `users` table.

To set yourself as owner, run this SQL in Supabase:
```sql
UPDATE users 
SET role = 'owner' 
WHERE id = auth.uid();
```

---

## Step 3: Deploy to Vercel

### Option A: GitHub Deploy (Recommended)

1. Push your code to GitHub
2. Go to https://vercel.com
3. Import your GitHub repo
4. Add environment variables:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://jvjsmkawwmcpdhlrmfyp.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | (your anon key) |

5. Click **Deploy**

### Option B: CLI Deploy

```bash
npm i -g vercel
cd wms-pro
vercel
```

---

## Step 4: Add Sample Data

Run this SQL to add a warehouse and sample items:

```sql
-- Insert a warehouse
INSERT INTO warehouses (id, organization_id, name, code)
SELECT 
    gen_random_uuid(),
    id,
    'Main Warehouse',
    'WH001'
FROM organizations LIMIT 1;

-- Insert sample category
INSERT INTO categories (id, organization_id, name, code)
SELECT 
    gen_random_uuid(),
    id,
    'General',
    'GEN'
FROM organizations LIMIT 1;

-- Insert sample supplier
INSERT INTO suppliers (id, organization_id, name, code)
SELECT 
    gen_random_uuid(),
    id,
    'Default Supplier',
    'SUP001'
FROM organizations LIMIT 1;
```

---

## Step 5: Test the App

1. Log out and log back in
2. Go to **Dashboard** - should see stats
3. Go to **Items** - add your first item
4. Go to **Inventory** - check stock levels
5. Go to **Warehouses** - verify warehouse created

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (safe for browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key (never expose to browser) |

---

## Troubleshooting

### "User not found in users table"
Run the owner update SQL in Step 2.

### "RLS policy denied"
Make sure you're logged in and the users table has your auth.uid().

### "Table does not exist"
Make sure you ran all 3 migration files in order.

---

## Features Overview

### Admin Portal (/dashboard)
- Dashboard with stats
- Items CRUD
- Inventory management
- Orders processing
- Warehouses/Customers/Suppliers
- Purchase Orders & Receiving
- Reports

### Staff Portal (/staff)
- Task list
- Barcode scanning
- Stock transfers
- Pick/Pack operations

### Client Portal (/track)
- Order tracking
- Order history
- Account management

