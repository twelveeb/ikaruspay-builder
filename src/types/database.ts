export type BusinessType =
  | "moda"
  | "alimentacao"
  | "eletronica"
  | "beleza"
  | "casa"
  | "outro";

export type ColorPaletteKey = "ocean" | "sunset" | "forest" | "mono";

export type StoreStatus = "draft" | "active";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed";

export type Store = {
  id: string;
  owner_id: string;
  name: string;
  subdomain: string;
  business_type: BusinessType;
  logo_url: string | null;
  color_palette: ColorPaletteKey;
  phone: string;
  whatsapp: string | null;
  address: string;
  city: string;
  province: string;
  status: StoreStatus;
  created_at: string;
  updated_at: string;
};

export type Product = {
  id: string;
  store_id: string;
  name: string;
  price: number;
  description: string | null;
  photo_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type Order = {
  id: string;
  store_id: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  notes: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string | null;
  payment_reference: string | null;
  total_amount: number;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
};

export type Database = {
  public: {
    Tables: {
      stores: {
        Row: Store;
        Insert: Omit<Store, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Store, "id" | "owner_id" | "created_at" | "updated_at">>;
        Relationships: [];
      };
      products: {
        Row: Product;
        Insert: Omit<Product, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Product, "id" | "store_id" | "created_at" | "updated_at">>;
        Relationships: [];
      };
      orders: {
        Row: Order;
        Insert: Omit<Order, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Order, "id" | "store_id" | "created_at" | "updated_at">>;
        Relationships: [];
      };
      order_items: {
        Row: OrderItem;
        Insert: Omit<OrderItem, "id">;
        Update: Partial<Omit<OrderItem, "id" | "order_id">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
