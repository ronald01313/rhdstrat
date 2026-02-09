export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  category: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Transaction {
  id: string;
  total_amount: number;
  cash_received: number;
  change_given: number;
  status: string;
  created_at: string;
}
