export type Currency = string;
export type Country = string;

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  image: string;
  itemCount: number;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  logo: string;
  banner: string;
  category: string;
  rating: number;
  reviewCount: number;
  status: 'active' | 'pending' | 'suspended';
  ownerName: string;
  email: string;
  phone: string;
  description: string;
  joinedDate: string;
  productsCount: number;
  totalSales: number;
}

export interface Product {
  id: string;
  storeId: string;
  storeName: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  description: string;
  inStock: boolean;
  stockQuantity: number;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  attributes?: { [key: string]: string };
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedAttributes?: { [key: string]: string };
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: CartItem[];
  totalAmount: number;
  subtotalAmount?: number;
  discountAmount?: number;
  shippingFee?: number;
  shippingSpeed?: 'standard' | 'express';
  promoCode?: string;
  courierPartner?: string;
  orderNotes?: string;
  currency: string;
  status: 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Pending' | 'Failed';
  fulfillmentType?: 'Delivery' | 'Pickup';
  orderType?: 'mall' | 'cafe';
  department?: string;
  shippingAddress: {
    fullName: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
    phone: string;
  };
  createdAt: string;
  trackingNumber: string;
}

export interface Review {
  id: string;
  productId?: string;
  productName?: string;
  storeId?: string;
  storeName?: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Complaint {
  id: string;
  ticketNumber: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  date: string;
  priority: 'Low' | 'Medium' | 'High';
  orderNumber?: string;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  discountCode: string;
  discountValue: string;
  validUntil: string;
  image: string;
  category: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  totalOrders: number;
  totalSpent: number;
  joinedDate: string;
  status: 'active' | 'blocked';
}

export interface DepartmentSubGroup {
  title: string;
  categories: string[];
}

export interface DepartmentInfo {
  id: 'ground-floor' | 'first-floor' | 'lifestyle' | 'grocery';
  name: string;
  floorLabel: string;
  tagline: string;
  description: string;
  bannerImage: string;
  subGroups: DepartmentSubGroup[];
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

