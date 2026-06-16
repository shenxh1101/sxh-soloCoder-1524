import { useState } from 'react';
import { TabType } from '@/types';
import BottomNav from '@/components/BottomNav';
import InventoryPage from '@/pages/InventoryPage';
import PurchasePage from '@/pages/PurchasePage';
import SalePage from '@/pages/SalePage';
import LossPage from '@/pages/LossPage';
import StatsPage from '@/pages/StatsPage';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('inventory');

  const renderPage = () => {
    switch (activeTab) {
      case 'inventory':
        return <InventoryPage />;
      case 'purchase':
        return <PurchasePage />;
      case 'sale':
        return <SalePage />;
      case 'loss':
        return <LossPage />;
      case 'stats':
        return <StatsPage />;
      default:
        return <InventoryPage />;
    }
  };

  return (
    <div className="min-h-screen bg-amber-50/50">
      <div className="max-w-lg mx-auto bg-amber-50/50 min-h-screen relative">
        <main className="pb-20">{renderPage()}</main>
        <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  );
}
