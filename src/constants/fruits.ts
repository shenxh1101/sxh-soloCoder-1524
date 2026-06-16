import { Fruit, StoreSettings } from '@/types';

export const FRUITS: Fruit[] = [
  { id: 'apple', name: '苹果', emoji: '🍎', color: '#ef4444' },
  { id: 'banana', name: '香蕉', emoji: '🍌', color: '#eab308' },
  { id: 'orange', name: '橘子', emoji: '🍊', color: '#f97316' },
  { id: 'grape', name: '葡萄', emoji: '🍇', color: '#a855f7' },
  { id: 'watermelon', name: '西瓜', emoji: '🍉', color: '#22c55e' },
];

export const DEFAULT_SETTINGS: StoreSettings = {
  lowStockThreshold: 10,
  salePriceMarkup: 0.5,
};

export const getFruitById = (id: string): Fruit | undefined => {
  return FRUITS.find((f) => f.id === id);
};

export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};
