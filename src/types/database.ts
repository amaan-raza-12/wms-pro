export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'owner' | 'admin' | 'staff' | 'client';
export type OrderStatus = 'draft' | 'pending' | 'confirmed' | 'picking' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'on_hold';
export type PaymentStatus = 'unpaid' | 'partially_paid' | 'paid' | 'refunded' | 'voided';
export type Priority = 'low' | 'normal' | 'high' | 'urgent';
export type MovementType = 'sale' | 'purchase' | 'adjustment' | 'transfer_out' | 'transfer_in' | 'cycle_count' | 'return_in' | 'return_out' | 'receiving';
export type POStatus = 'draft' | 'sent' | 'partial' | 'received' | 'cancelled';
export type ReceivingStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type TransferStatus = 'pending' | 'in_transit' | 'received' | 'cancelled';

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          plan: string;
          settings: Json;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['organizations']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['organizations']['Insert']>;
      };
      profiles: {
        Row: {
          id: string;
          organization_id: string;
          email: string;
          full_name: string | null;
          phone: string | null;
          role: UserRole;
          warehouse_id: string | null;
          avatar_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      warehouses: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          code: string;
          address: Json;
          contact_phone: string | null;
          contact_email: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['warehouses']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['warehouses']['Insert']>;
      };
      items: {
        Row: {
          id: string;
          organization_id: string;
          sku: string;
          name: string;
          description: string | null;
          category_id: string | null;
          brand: string | null;
          model: string | null;
          unit: string;
          barcode: string | null;
          cost: number;
          price: number;
          wholesale_price: number | null;
          min_stock_level: number;
          max_stock_level: number;
          reorder_point: number;
          weight: number | null;
          dimensions: Json;
          tax_rate: number;
          image_url: string | null;
          is_active: boolean;
          is_kit: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['items']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['items']['Insert']>;
      };
      orders: {
        Row: {
          id: string;
          organization_id: string;
          order_number: string;
          customer_id: string | null;
          warehouse_id: string | null;
          status: OrderStatus;
          payment_status: PaymentStatus;
          priority: Priority;
          subtotal: number;
          tax_amount: number;
          shipping_amount: number;
          discount_amount: number;
          total: number;
          shipping_method: string | null;
          tracking_number: string | null;
          notes: string | null;
          placed_by: string | null;
          approved_by: string | null;
          shipped_at: string | null;
          delivered_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['orders']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['orders']['Insert']>;
      };
      customers: {
        Row: {
          id: string;
          organization_id: string;
          company_name: string;
          contact_name: string | null;
          email: string | null;
          phone: string | null;
          billing_address: Json;
          shipping_address: Json;
          tax_id: string | null;
          credit_limit: number;
          payment_terms: string;
          notes: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['customers']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['customers']['Insert']>;
      };
    };
  };
}

export type Organization = Database['public']['Tables']['organizations']['Row'];
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Warehouse = Database['public']['Tables']['warehouses']['Row'];
export type Item = Database['public']['Tables']['items']['Row'];
export type Order = Database['public']['Tables']['orders']['Row'];
export type Customer = Database['public']['Tables']['customers']['Row'];
