import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  InventoryItem,
  PurchaseRecord,
  SaleRecord,
  LossRecord,
  StoreSettings,
} from '@/types';
import { DEFAULT_SETTINGS, formatDate, generateId } from '@/constants/fruits';

interface FruitStore {
  inventory: Record<string, InventoryItem>;
  purchases: PurchaseRecord[];
  sales: SaleRecord[];
  losses: LossRecord[];
  settings: StoreSettings;

  addPurchase: (fruitId: string, quantity: number, unitPrice: number) => void;
  addSale: (fruitId: string, quantity: number, unitPrice: number) => boolean;
  addLoss: (fruitId: string, quantity: number, reason: string) => boolean;
  deletePurchase: (id: string) => void;
  deleteSale: (id: string) => void;
  deleteLoss: (id: string) => void;
  updateSettings: (settings: Partial<StoreSettings>) => void;
  getInventoryQuantity: (fruitId: string) => number;
  getAvgDailySales: (fruitId: string, days: number) => number;
  getEstimatedDaysLeft: (fruitId: string) => number | null;
  clearAllData: () => void;
}

export const useStore = create<FruitStore>()(
  persist(
    (set, get) => ({
      inventory: {},
      purchases: [],
      sales: [],
      losses: [],
      settings: DEFAULT_SETTINGS,

      addPurchase: (fruitId, quantity, unitPrice) => {
        const now = new Date();
        const dateStr = formatDate(now);
        const timestamp = now.getTime();
        const totalPrice = quantity * unitPrice;

        const purchase: PurchaseRecord = {
          id: generateId(),
          fruitId,
          quantity,
          unitPrice,
          totalPrice,
          date: dateStr,
          timestamp,
        };

        set((state) => {
          const currentInventory = state.inventory[fruitId];
          let newQuantity = quantity;
          let newAvgCost = unitPrice;

          if (currentInventory && currentInventory.quantity > 0) {
            const oldTotalValue =
              currentInventory.quantity * currentInventory.avgCostPrice;
            const newTotalValue = oldTotalValue + totalPrice;
            newQuantity = currentInventory.quantity + quantity;
            newAvgCost = newTotalValue / newQuantity;
          }

          return {
            purchases: [purchase, ...state.purchases],
            inventory: {
              ...state.inventory,
              [fruitId]: {
                fruitId,
                quantity: newQuantity,
                avgCostPrice: newAvgCost,
                lastPurchaseDate: dateStr,
              },
            },
          };
        });
      },

      addSale: (fruitId, quantity, unitPrice) => {
        const state = get();
        const inventory = state.inventory[fruitId];

        if (!inventory || inventory.quantity < quantity) {
          return false;
        }

        const now = new Date();
        const dateStr = formatDate(now);
        const timestamp = now.getTime();
        const totalPrice = quantity * unitPrice;
        const costPrice = quantity * inventory.avgCostPrice;
        const profit = totalPrice - costPrice;

        const sale: SaleRecord = {
          id: generateId(),
          fruitId,
          quantity,
          unitPrice,
          totalPrice,
          costPrice,
          profit,
          date: dateStr,
          timestamp,
        };

        const newQuantity = inventory.quantity - quantity;

        set((s) => ({
          sales: [sale, ...s.sales],
          inventory: {
            ...s.inventory,
            [fruitId]: {
              ...inventory,
              quantity: newQuantity,
            },
          },
        }));

        return true;
      },

      addLoss: (fruitId, quantity, reason) => {
        const state = get();
        const inventory = state.inventory[fruitId];

        if (!inventory || inventory.quantity < quantity) {
          return false;
        }

        const now = new Date();
        const dateStr = formatDate(now);
        const timestamp = now.getTime();
        const costPrice = quantity * inventory.avgCostPrice;

        const loss: LossRecord = {
          id: generateId(),
          fruitId,
          quantity,
          costPrice,
          reason,
          date: dateStr,
          timestamp,
        };

        const newQuantity = inventory.quantity - quantity;

        set((s) => ({
          losses: [loss, ...s.losses],
          inventory: {
            ...s.inventory,
            [fruitId]: {
              ...inventory,
              quantity: newQuantity,
            },
          },
        }));

        return true;
      },

      deletePurchase: (id) => {
        set((state) => {
          const purchase = state.purchases.find((p) => p.id === id);
          if (!purchase) return state;

          const inventory = state.inventory[purchase.fruitId];
          if (!inventory) {
            return {
              purchases: state.purchases.filter((p) => p.id !== id),
            };
          }

          const newQuantity = Math.max(0, inventory.quantity - purchase.quantity);
          let newAvgCost = inventory.avgCostPrice;

          if (newQuantity > 0) {
            const remainingValue =
              inventory.quantity * inventory.avgCostPrice - purchase.totalPrice;
            newAvgCost = remainingValue / newQuantity;
          }

          return {
            purchases: state.purchases.filter((p) => p.id !== id),
            inventory: {
              ...state.inventory,
              [purchase.fruitId]: {
                ...inventory,
                quantity: newQuantity,
                avgCostPrice: newAvgCost,
              },
            },
          };
        });
      },

      deleteSale: (id) => {
        set((state) => {
          const sale = state.sales.find((s) => s.id === id);
          if (!sale) return state;

          const inventory = state.inventory[sale.fruitId];
          if (!inventory) {
            return {
              sales: state.sales.filter((s) => s.id !== id),
            };
          }

          const newQuantity = inventory.quantity + sale.quantity;

          return {
            sales: state.sales.filter((s) => s.id !== id),
            inventory: {
              ...state.inventory,
              [sale.fruitId]: {
                ...inventory,
                quantity: newQuantity,
              },
            },
          };
        });
      },

      deleteLoss: (id) => {
        set((state) => {
          const loss = state.losses.find((l) => l.id === id);
          if (!loss) return state;

          const inventory = state.inventory[loss.fruitId];
          if (!inventory) {
            return {
              losses: state.losses.filter((l) => l.id !== id),
            };
          }

          const newQuantity = inventory.quantity + loss.quantity;

          return {
            losses: state.losses.filter((l) => l.id !== id),
            inventory: {
              ...state.inventory,
              [loss.fruitId]: {
                ...inventory,
                quantity: newQuantity,
              },
            },
          };
        });
      },

      updateSettings: (settings) => {
        set((state) => ({
          settings: { ...state.settings, ...settings },
        }));
      },

      getInventoryQuantity: (fruitId) => {
        const state = get();
        return state.inventory[fruitId]?.quantity || 0;
      },

      getAvgDailySales: (fruitId, days = 7) => {
        const state = get();
        const now = new Date();
        const cutoffDate = new Date();
        cutoffDate.setDate(now.getDate() - days);
        const cutoffTime = cutoffDate.getTime();

        const recentSales = state.sales.filter(
          (s) => s.fruitId === fruitId && s.timestamp >= cutoffTime
        );

        if (recentSales.length === 0) return 0;

        const totalQuantity = recentSales.reduce((sum, s) => sum + s.quantity, 0);
        return totalQuantity / days;
      },

      getEstimatedDaysLeft: (fruitId) => {
        const state = get();
        const inventory = state.inventory[fruitId];
        if (!inventory || inventory.quantity <= 0) return 0;

        const avgDaily = state.getAvgDailySales(fruitId, 7);
        if (avgDaily <= 0) return null;

        return inventory.quantity / avgDaily;
      },

      clearAllData: () => {
        set({
          inventory: {},
          purchases: [],
          sales: [],
          losses: [],
        });
      },
    }),
    {
      name: 'fruit-store-data',
    }
  )
);
