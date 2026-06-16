import { Home, ShoppingCart, TrendingUp, Trash2, BarChart3 } from 'lucide-react';
import { TabType } from '@/types';

interface BottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const tabs = [
  { id: 'inventory' as TabType, label: '库存', icon: Home },
  { id: 'purchase' as TabType, label: '进货', icon: ShoppingCart },
  { id: 'sale' as TabType, label: '销售', icon: TrendingUp },
  { id: 'loss' as TabType, label: '损耗', icon: Trash2 },
  { id: 'stats' as TabType, label: '统计', icon: BarChart3 },
];

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-area-bottom">
      <div className="max-w-lg mx-auto flex justify-around items-center h-16 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 px-2 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'text-green-600 scale-105'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className={isActive ? 'mb-0.5' : 'mb-0.5'}
              />
              <span
                className={`text-xs font-medium ${
                  isActive ? 'text-green-600' : 'text-gray-500'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
