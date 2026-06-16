import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { FRUITS, formatDate } from '@/constants/fruits';
import { Trash2, Plus, Minus } from 'lucide-react';
import RecordList from '@/components/RecordList';

export default function LossPage() {
  const { losses, addLoss, inventory } = useStore();
  const [selectedFruit, setSelectedFruit] = useState(FRUITS[0].id);
  const [quantity, setQuantity] = useState<string>('');
  const [reason, setReason] = useState('腐烂');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState<string | null>(null);

  const today = formatDate(new Date());
  const todayLosses = losses.filter((l) => l.date === today);

  const inventoryItem = inventory[selectedFruit];
  const currentStock = inventoryItem?.quantity || 0;
  const avgCost = inventoryItem?.avgCostPrice || 0;
  const estimatedLossCost = parseFloat(quantity || '0') * avgCost;

  const reasons = ['腐烂', '损坏', '其他'];

  const handleSubmit = () => {
    const qty = parseFloat(quantity);

    if (!qty || qty <= 0) {
      setShowError('请输入有效的损耗数量');
      setTimeout(() => setShowError(null), 2000);
      return;
    }
    if (qty > currentStock) {
      setShowError(`库存不足，当前只有 ${currentStock.toFixed(1)} 斤`);
      setTimeout(() => setShowError(null), 2000);
      return;
    }

    const success = addLoss(selectedFruit, qty, reason);
    if (success) {
      setQuantity('');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1500);
    }
  };

  const todayTotalLoss = todayLosses.reduce((sum, l) => sum + l.costPrice, 0);
  const todayTotalQty = todayLosses.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <div className="pb-20">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-2xl font-bold text-gray-800">损耗管理</h1>
        <p className="text-sm text-gray-500 mt-1">记录每日坏果损耗情况</p>
      </div>

      {showSuccess && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg">
          ✓ 记录成功
        </div>
      )}

      {showError && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white px-6 py-3 rounded-full shadow-lg">
          ✗ {showError}
        </div>
      )}

      <div className="px-4 mt-4">
        <div className="bg-gradient-to-r from-red-400 to-rose-500 rounded-2xl p-4 text-white mb-4">
          <div className="text-sm opacity-90">今日损耗</div>
          <div className="mt-1 flex items-end justify-between">
            <div>
              <div className="text-3xl font-bold">{todayTotalQty.toFixed(1)} 斤</div>
              <div className="text-xs opacity-80 mt-1">
                损失 ¥{todayTotalLoss.toFixed(2)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{todayLosses.length}</div>
              <div className="text-xs opacity-80">笔记录</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <Trash2 className="text-red-500" size={20} />
            <span className="font-semibold text-gray-800">录入损耗</span>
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
                    onClick={() => !isOutOfStock && setSelectedFruit(fruit.id)}
                    className={`flex flex-col items-center p-3 rounded-xl min-w-16 transition-all ${
                      isOutOfStock
                        ? 'bg-gray-100 opacity-50 cursor-not-allowed'
                        : selectedFruit === fruit.id
                        ? 'bg-red-100 border-2 border-red-500 scale-105'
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

          <div className="mb-3 text-sm text-gray-500">
            当前库存：
            <span className="font-medium text-gray-700">
              {currentStock.toFixed(1)} 斤
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">
                损耗数量（斤）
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
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-center text-lg"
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
              <label className="text-sm text-gray-600 mb-1 block">损耗原因</label>
              <div className="flex gap-2">
                {reasons.map((r) => (
                  <button
                    key={r}
                    onClick={() => setReason(r)}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm transition-colors ${
                      reason === r
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {estimatedLossCost > 0 && (
            <div className="mt-4 p-3 bg-red-50 rounded-xl flex justify-between items-center">
              <span className="text-sm text-red-700">预估损失</span>
              <span className="text-xl font-bold text-red-600">
                ¥{estimatedLossCost.toFixed(2)}
              </span>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!quantity || currentStock <= 0}
            className="w-full mt-4 py-3 bg-gradient-to-r from-red-500 to-rose-500 text-white font-semibold rounded-xl hover:from-red-600 hover:to-rose-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            确认损耗
          </button>
        </div>
      </div>

      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-800">今日损耗记录</h2>
          <span className="text-sm text-gray-500">
            共 {todayLosses.length} 笔
          </span>
        </div>
        <RecordList
          records={todayLosses}
          type="loss"
          onDelete={(id) => {
            if (confirm('确定要删除这条损耗记录吗？库存将恢复。')) {
              useStore.getState().deleteLoss(id);
            }
          }}
        />
      </div>
    </div>
  );
}
