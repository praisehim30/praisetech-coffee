export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image_url: string;
  badge: string;
  available: boolean;
  sort_order: number;
}

export interface CartLine {
  item: MenuItem;
  qty: number;
}

export interface Order {
  id: string;
  ref: string;
  customer_name: string;
  phone: string;
  email: string;
  items: { name: string; price: number; qty: number }[];
  total: number;
  pickup_time: string;
  notes: string;
  status: string;
  created_at: string;
}

export interface Reservation {
  id: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  guests: number;
  notes: string;
  status: string;
  created_at: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  body: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface Settings {
  business_name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
}
