# WMS Pro

Multi-tenant Warehouse Management System built with Next.js 14 + Supabase.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Hosting | Vercel (free tier) |

**Total Cost: $0/month**

---

## Phase 1 Complete ✅

- [x] Project structure created
- [x] Dashboard with stats and activity
- [x] Items management pages (UI ready)
- [x] Inventory, Orders, Customers, Suppliers, Warehouses pages
- [x] Database schema (21 tables)
- [x] TypeScript types

## Phase 2 Complete ✅

- [x] Supabase Auth integration
  - [x] Login page with email/password + Google OAuth
  - [x] Register page with organization creation
  - [x] Auth middleware for route protection
  - [x] Auth callback handler
- [x] API Routes
  - [x] Items CRUD (`/api/items`)
  - [x] Inventory read + adjust (`/api/inventory`)
  - [x] Orders CRUD (`/api/orders`)
  - [x] Categories (`/api/categories`)
- [x] Row Level Security (RLS) policies
- [x] Item form component with validation
- [x] Real data connection (no more mocks)

## Phase 3: In Progress 🔄

- [ ] Dashboard with real data
- [ ] Warehouses CRUD with API
- [ ] Customers CRUD with API
- [ ] Suppliers CRUD with API
- [ ] Inventory management with stock adjustments
- [ ] Order workflow (create → pick → pack → ship)
- [ ] Barcode scanning page
- [ ] Receiving page
- [ ] Purchase orders

## Phase 4: Future

- [ ] Cycle counts
- [ ] Inter-warehouse transfers
- [ ] Reports and analytics
- [ ] Bulk import/export (Excel)
- [ ] PDF label generation
- [ ] Email notifications
- [ ] Client portal
- [ ] Staff PWA

---

## Setup Instructions

### 1. Create Supabase Project

1. Go to https://supabase.com
2. Create a new project
3. Note your project URL and anon/service keys

### 2. Set Up Database

1. Go to Supabase SQL Editor
2. Run `supabase/schema.sql` first
3. Then run `supabase/rls-policies.sql`

### 3. Configure Environment

```bash
cd wms-pro
cp .env.local.example .env.local
```

Update `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Enable Google OAuth (Optional)

1. Go to Supabase Dashboard > Authentication > Providers
2. Enable Google
3. Add your Google OAuth credentials

### 5. Run Development Server

```bash
npm install
npm run dev
```

Open http://localhost:3000

### 6. Deploy to Vercel

1. Push to GitHub
2. Import to Vercel
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

---

## Project Structure

```
wms-pro/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/         # Login page
│   │   │   └── register/       # Registration page
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/      # Dashboard home
│   │   │   ├── items/         # Items management
│   │   │   ├── inventory/     # Stock levels
│   │   │   ├── orders/        # Order management
│   │   │   ├── customers/     # Customer management
│   │   │   ├── suppliers/     # Supplier management
│   │   │   ├── warehouses/    # Warehouse management
│   │   │   └── settings/      # Settings
│   │   ├── api/
│   │   │   ├── auth/callback/ # Auth callback
│   │   │   ├── items/        # Items API
│   │   │   ├── inventory/     # Inventory API
│   │   │   ├── orders/        # Orders API
│   │   │   └── categories/    # Categories API
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── items/
│   │       └── item-form.tsx  # Item CRUD form
│   ├── lib/
│   │   ├── supabase/          # Supabase clients
│   │   └── utils.ts           # Utilities
│   ├── middleware.ts           # Auth middleware
│   └── types/
│       └── database.ts         # TypeScript types
├── supabase/
│   ├── schema.sql             # Database schema
│   └── rls-policies.sql       # Security policies
└── package.json
```

---

## Database Schema (21 Tables)

| Table | Description |
|-------|-------------|
| organizations | Tenant/organization |
| profiles | User profiles linked to auth |
| warehouses | Physical warehouse locations |
| bins | Storage bin locations |
| customers | Customer accounts |
| suppliers | Supplier accounts |
| categories | Item categories |
| items | Product catalog |
| stock | Inventory levels |
| stock_movements | Audit trail |
| orders | Customer orders |
| order_items | Order line items |
| purchase_orders | Supplier POs |
| po_items | PO line items |
| receiving | Inbound shipments |
| receiving_items | Receiving line items |
| cycle_counts | Inventory counts |
| cycle_count_items | Count line items |
| transfers | Inter-warehouse transfers |
| transfer_items | Transfer line items |

---

## Role-Based Access

| Role | Access |
|------|--------|
| owner | Full access + user management |
| admin | Full operational access |
| staff | Picking, receiving, order processing |
| client | Self-service portal (future) |

---

## License

MIT
