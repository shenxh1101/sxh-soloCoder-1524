import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { FRUITS, formatDate } from '@/constants/fruits';
import { TrendingUp, Plus, Minus } from 'lucide-react';
import RecordList from '@/components/RecordList';

export default function SalePage() {
  const { sales, addSale, inventory, settings } = useStore();
  const [selectedFruit, setSelectedFruit] = useState(FRUITS[0].id);
  const [quantity, setQuantity] = useState<string>('');
  const [unitPrice, setUnitPrice] = useState<string>('');

  useEffect(() => {
    const inv = inventory[selectedFruit];
    if (inv && inv.avgCostPrice > 0 && !unitPrice) {
      setUnitPrice((inv.avgCostPrice * (1 + settings.salePriceMarkup)).toFixed(2));
    }
  }, [selectedFruit, inventory, settings.salePriceMarkup]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState<string | null>(null);

  const today = formatDate(new Date());
  const todaySales = sales.filter((s) => s.date === today);

  const selectedFruitData = FRUITS.find((f) => f.id === selectedFruit);
  const inventoryItem = inventory[selectedFruit];
  const currentStock = inventoryItem?.quantity || 0;
  const avgCost = inventoryItem?.avgCostPrice || 0;

  const suggestedPrice = avgCost * (1 + settings.salePriceMarkup);

  const handleFruitSelect = (fruitId: string) => {
    setSelectedFruit(fruitId);
    const inv = inventory[fruitId];
    if (inv && inv.avgCostPrice > 0) {
      setUnitPrice((inv.avgCostPrice * (1 + settings.salePriceMarkup)).toFixed(2));
    }
  };

  const handleSubmit = () => {
    const qty = parseFloat(quantity);
    const price = parseFloat(unitPrice);

    if (!qty || qty <= 0) {
      setShowError('请输入有效的销售数量');
      setTimeout(() => setShowError(null), 2000);
      return;
    }
    if (!price || price <= 0) {
      setShowError('请输入有效的售价');
      setTimeout(() => setShowError(null), 2000);
      return;
    }
    if (qty > currentStock) {
      setShowError(`库存不足，当前只有 ${currentStock.toFixed(1)} 斤`);
      setTimeout(() => setShowError(null), 2000);
      return;
    }

    const success = addSale(selectedFruit, qty, price);
    if (success) {
      setQuantity('');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1500);
    }
  };

  const totalAmount =
    parseFloat(quantity || '0') * parseFloat(unitPrice || '0');
  const estimatedProfit =
    parseFloat(quantity || '0') * (parseFloat(unitPrice || '0') - avgCost);

  const todayTotal = todaySales.reduce((sum, s) => sum + s.totalPrice, 0);
  const todayProfit = todaySales.reduce((sum, s) => sum + s.profit, 0);

  return (
    <div className="pb-20">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-2xl font-bold text-gray-800">销售管理</h1>
        <p className="text-sm text-gray-500 mt-1">快速录入销售，自动计算毛利</p>
      </div>

      {showSuccess && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg">
          ✓ 销售成功
        </div>
      )}

      {showError && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white px-6 py-3 rounded-full shadow-lg">
          ✗ {showError}
        </div>
      )}

      <div className="px-4 mt-4">
        <div className="bg-gradient-to-r from-orange-400 to-amber-500 rounded-2xl p-4 text-white mb-4">
          <div className="text-sm opacity-90">今日销售</div>
          <div className="mt-1 flex items-end justify-between">
            <div>
              <div className="text-3xl font-bold">¥{todayTotal.toFixed(2)}</div>
              <div className="text-xs opacity-80 mt-1">
                毛利 ¥{todayProfit.toFixed(2)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{todaySales.length}</div>
              <div className="text-xs opacity-80">笔交易</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="text-orange-500" size={20} />
            <span className="font-semibold text-gray-800">录入销售</span>
          </div>

          <div className="mb-4">
            <label className="text-sm text-gray-600 mb-2 block">选择水果</label>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {FRUITS.map((fruit) => {
                const stock = inventory[fruit.id]?.quantity || 0;
                const isOutOfStock = stock <= 0;
                return (
                  <button
                    key={fruit.id}
                    onClick={() => !isOutOfStock && handleFruitSelect(fruit.id)}
                    className={`flex flex-col items-center p-3 rounded-xl min-w-16 transition-all ${
                      isOutOfStock
                        ? 'bg-gray-100 opacity-50 cursor-not-allowed'
                        : selectedFruit === fruit.id
                        ? 'bg-orange-100 border-2 border-orange-500 scale-105'
                        : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                    }`}
                    disabled={isOutOfStock}
                  >
                    <span className="text-2xl">{fruit.emoji}</span>
                    <span className="text-xs mt-1 text-gray-700">{fruit.name}</span>
                    <span className="text-xs text-gray-400">
                      {stock.toFixed(0)}斤
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-3 flex justify-between text-sm">
            <span className="text-gray-500">
              当前库存：
              <span className="font-medium text-gray-700">
                {currentStock.toFixed(1)} 斤
              </span>
            </span>
            <span className="text-gray-500">
              建议售价：
              <span className="font-medium text-orange-500">
                ¥{suggestedPrice.toFixed(2)}/斤
              </span>
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                销售数量（斤）
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const q = Math.max(0, (parseFloat(quantity) || 0) - 0.5);
                    setQuantity(q > 0 ? q.toString() : '');
                  }}
                  className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                  <Minus size={18} />
                </button>
                <input
                  type="number"
                  step="0.1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="输入斤数"
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-center text-lg"
                />
                <button
                  onClick={() => {
                    const q = (parseFloat(quantity) || 0) + 0.5;
                    if (q <= currentStock) {
                      setQuantity(q.toString());
                    }
                  }}
                  className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                售价（元/斤）
              </label>
              <input
                type="number"
                step="0.1"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                placeholder="输入售价"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-center text-lg"
              />
            </div>
          </div>

          {totalAmount > 0 && (
            <div className="mt-4 space-y-2">
              <div className="p-3 bg-orange-50 rounded-xl flex justify-between items-center">
                <span className="text-sm text-orange-700">销售金额</span>
                <span className="text-xl font-bold text-orange-600">
                  ¥{totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="p-3 bg-green-50 rounded-xl flex justify-between items-center">
                <span className="text-sm text-green-700">预估毛利</span>
                <span className="text-xl font-bold text-green-600">
                  ¥{estimatedProfit.toFixed(2)}
                </span>
              </div>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!quantity || !unitPrice || currentStock <= 0}
            className="w-full mt-4 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            确认销售
          </button>
        </div>
      </div>

      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-800">今日销售记录</h2>
          <span className="text-sm text-gray-500">
            共 {todaySales.length} 笔
          </span>
        </div>
        <RecordList
          records={todaySales}
          type="sale"
          onDelete={(id) => {
            if (confirm('确定要删除这条销售记录吗？库存将恢复。')) {
              useStore.getState().deleteSale(id);
            }
          }}
        />
      </div>
    </div>
  );
}
