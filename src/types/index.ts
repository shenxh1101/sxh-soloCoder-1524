export interface Fruit {
  id: string;
  name: string;
  emoji: string;
  color: string;
  defaultPrice?: number;
}

export interface InventoryItem {
  fruitId: string;
  quantity: number;
  avgCostPrice: number;
  lastPurchaseDate: string;
}

export interface PurchaseRecord {
  id: string;
  fruitId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  date: string;
  timestamp: number;
}

export interface SaleRecord {
  id: string;
  fruitId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  costPrice: number;
  profit: number;
  date: string;
  timestamp: number;
}

export interface LossRecord {
  id: string;
  fruitId: string;
  quantity: number;
  costPrice: number;
  reason: string;
  date: string;
  timestamp: number;
}

export interface StoreSettings {
  lowStockThreshold: number;
  salePriceMarkup: number;
}

export type TabType = 'inventory' | 'purchase' | 'sale' | 'loss' | 'stats';
