import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { FRUITS, formatDate } from '@/constants/fruits';
import { ShoppingCart, Plus, Minus } from 'lucide-react';
import RecordList from '@/components/RecordList';

export default function PurchasePage() {
  const { purchases, addPurchase, deletePurchase, inventory } = useStore();
  const [selectedFruit, setSelectedFruit] = useState(FRUITS[0].id);
  const [quantity, setQuantity] = useState<string>('');
  const [unitPrice, setUnitPrice] = useState<string>('');
  const [showSuccess, setShowSuccess] = useState(false);

  const today = formatDate(new Date());
  const todayPurchases = purchases.filter((p) => p.date === today);

  const handleSubmit = () => {
    const qty = parseFloat(quantity);
    const price = parseFloat(unitPrice);

    if (!qty || qty <= 0) {
      alert('请输入有效的进货数量');
      return;
    }
    if (!price || price <= 0) {
      alert('请输入有效的进价');
      return;
    }

    addPurchase(selectedFruit, qty, price);
    setQuantity('');
    setUnitPrice('');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 1500);
  };

  const selectedFruitData = FRUITS.find((f) => f.id === selectedFruit);
  const currentStock = inventory[selectedFruit]?.quantity || 0;
  const totalAmount =
    parseFloat(quantity || '0') * parseFloat(unitPrice || '0');

  return (
    <div className="pb-20">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-2xl font-bold text-gray-800">进货管理</h1>
        <p className="text-sm text-gray-500 mt-1">记录每日进货的水果和价格</p>
      </div>

      {showSuccess && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg animate-bounce">
          ✓ 进货成功
        </div>
      )}

      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingCart className="text-green-600" size={20} />
            <span className="font-semibold text-gray-800">录入进货</span>
          </div>

          <div className="mb-4">
            <label className="text-sm text-gray-600 mb-2 block">选择水果</label>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {FRUITS.map((fruit) => (
                <button
                  key={fruit.id}
                  onClick={() => setSelectedFruit(fruit.id)}
                  className={`flex flex-col items-center p-3 rounded-xl min-w-16 transition-all ${
                    selectedFruit === fruit.id
                      ? 'bg-green-100 border-2 border-green-500 scale-105'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }`}
                >
                  <span className="text-2xl">{fruit.emoji}</span>
                  <span className="text-xs mt-1 text-gray-700">{fruit.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-3 text-sm text-gray-500">
            当前库存：
            <span className="font-medium text-gray-700">
              {currentStock.toFixed(1)} 斤
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                进货数量（斤）
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const q = Math.max(0, (parseFloat(quantity) || 0) - 1);
                    setQuantity(q > 0 ? q.toString() : '');
                  }}
                  className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                  <Minus size={18} />
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="输入斤数"
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-center text-lg"
                />
                <button
                  onClick={() => {
                    const q = (parseFloat(quantity) || 0) + 1;
                    setQuantity(q.toString());
                  }}
                  className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                进价（元/斤）
              </label>
              <input
                type="number"
                step="0.1"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="输入进价"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-center text-lg"
              />
            </div>
          </div>

          {totalAmount > 0 && (
            <div className="mt-4 p-3 bg-green-50 rounded-xl flex justify-between items-center">
              <span className="text-sm text-green-700">进货总价</span>
              <span className="text-xl font-bold text-green-600">
                ¥{totalAmount.toFixed(2)}
              </span>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!quantity || !unitPrice}
            className="w-full mt-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            确认进货
          </button>
        </div>
      </div>

      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-800">今日进货记录</h2>
          <span className="text-sm text-gray-500">
            共 {todayPurchases.length} 笔
          </span>
        </div>
        <RecordList
          records={todayPurchases}
          type="purchase"
          onDelete={deletePurchase}
        />
      </div>
    </div>
  );
}
