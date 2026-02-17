export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  sizes?: string[];
  colors?: string[];
  isNew?: boolean;
  isTrending?: boolean;
  inStock?: boolean;
  rating: number;
  reviews: number;
}

export interface CartItem extends Product {
  cartId: string;
  selectedSize?: string;
  selectedColor?: string;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
  wishlist: string[]; // Product IDs
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  date: string;
  address: Address;
  trackingId?: string;
}

export interface Address {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export type Category = 
  | 'Clothing' | 'Saree' | 'Kurti' | 'Dress' | 'Tops' | 'Jeans' 
  | 'Ethnic' | 'Western' | 'Footwear' | 'Bags' | 'Jewelry' 
  | 'Beauty & Makeup' | 'Skincare' | 'Haircare' | 'Perfume' 
  | 'Watches' | 'Lingerie' | 'Activewear' | 'Accessories';