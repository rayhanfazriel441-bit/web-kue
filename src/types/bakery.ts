export type CakeCategory =
  | 'Semua'
  | 'Kue Tart'
  | 'Bolu & Lapis'
  | 'Hampers & Pastry';

export interface ProductSize {
  id: string;
  label: string;
  servingInfo: string;
  price: number;
}

export interface CakeProduct {
  id: string;
  slug: string;
  name: string;
  category: Exclude<CakeCategory, 'Semua'>;
  image: string;
  imageAlt: string;
  tag?: string;
  availability: string;
  shortDescription: string;
  description: string;
  ingredients: string[];
  storageNote: string;
  popularity: number;
  sizes: ProductSize[];
  isBirthdayReady: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  productName: string;
  category: string;
  image: string;
  sizeId: string;
  sizeLabel: string;
  unitPrice: number;
  quantity: number;
  greetingNote?: string;
}

export type DeliveryMethod = 'delivery' | 'pickup';
export type PaymentMethod = 'bca' | 'qris' | 'cod';

export interface SavedOrder {
  id: string;
  ownerId?: string;
  createdAt: string;
  type: 'catalog' | 'custom';
  status:
    | 'Menunggu Konfirmasi'
    | 'Diproses di Dapur'
    | 'Siap Dikirim'
    | 'Selesai'
    | 'Dibatalkan';
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  deliveryDate: string;
  deliverySlot: string;
  address?: string;
  postalCode?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  customSummary?: {
    occasion: string;
    size: string;
    flavor: string;
    filling: string;
    inscription: string;
  };
}
