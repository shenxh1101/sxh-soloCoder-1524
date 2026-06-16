import { useStore } from '@/store/useStore';
import { FRUITS, getFruitById } from '@/constants/fruits';
import { AlertTriangle, Clock, DollarSign } from 'lucide-react';

export default function InventoryPage() {
  const { inventory, settings, getAvgDailySales, getEstimatedDaysLeft } =
    useStore();

  const lowStockFruits = FRUITS.filter((fruit) => {
    const item = inventory[fruit.id];
    return item && item.quantity < settings.lowStockThreshold && item.quantity > 0;
  });

  const outOfStockFruits = FRUITS.filter((fruit) => {
    const item = inventory[fruit.id];
    return !item || item.quantity <= 0;
  });

  return (
    <div className="pb-20">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-2xl font-bold text-gray-800">库存看板</h1>
        <p className="text-sm text-gray-500 mt-1">实时查看各水果库存情况</p>
      </div>

      {(lowStockFruits.length > 0 || outOfStockFruits.length > 0) && (
        <div className="mx-4 mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle size={18} />
            <span className="font-medium text-sm">库存预警</span>
          </div>
          <div className="mt-2 text-sm text-red-700">
            {lowStockFruits.length > 0 && (
              <div>
                库存不足（低于{settings.lowStockThreshold}斤）：
                {lowStockFruits.map((f) => f.emoji + f.name).join('、')}
              </div>
            )}
            {outOfStockFruits.length > 0 && (
              <div className="mt-1">
                已售罄：{outOfStockFruits.map((f) => f.emoji + f.name).join('、')}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="px-4">
        <div className="grid grid-cols-2 gap-3">
          {FRUITS.map((fruit) => {
            const item = inventory[fruit.id];
            const quantity = item?.quantity || 0;
            const avgCost = item?.avgCostPrice || 0;
            const estimatedDays = getEstimatedDaysLeft(fruit.id);
            const avgDaily = getAvgDailySales(fruit.id, 7);
            const isLowStock = quantity > 0 && quantity < settings.lowStockThreshold;
            const isOutOfStock = quantity <= 0;

            return (
              <div
                key={fruit.id}
                className={`relative bg-white rounded-2xl p-4 shadow-sm border transition-all duration-300 ${
                  isOutOfStock
                    ? 'border-gray-200 opacity-60'
                    : isLowStock
                    ? 'border-red-300 bg-red-50/50'
                    : 'border-gray-100 hover:shadow-md'
                }`}
              >
                {isLowStock && (
                  <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-medium animate-pulse">
                    库存低
                  </div>
                )}

                <div className="text-4xl mb-2">{fruit.emoji}</div>
                <div className="font-semibold text-gray-800 text-lg">
                  {fruit.name}
                </div>

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <DollarSign size={12} />
                      库存
                    </span>
                    <span
                      className={`font-bold text-lg ${
                        isOutOfStock
                          ? 'text-gray-400'
                          : isLowStock
                          ? 'text-red-600'
                          : 'text-gray-800'
                      }`}
                    >
                      {quantity.toFixed(1)}
                      <span className="text-xs font-normal text-gray-500 ml-1">
                        斤
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <DollarSign size={12} />
                      进价
                    </span>
                    <span className="text-sm font-medium text-gray-700">
                      ¥{avgCost.toFixed(2)}/斤
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock size={12} />
                      可售
                    </span>
                    <span className={`text-sm font-medium ${
                      isOutOfStock ? 'text-gray-400' : 'text-gray-700'
                    }`}>
                      {isOutOfStock
                        ? '已售罄'
                        : estimatedDays === null
                        ? '暂无数据'
                        : estimatedDays < 1
                        ? '不足1天'
                        : `${estimatedDays.toFixed(1)}天`}
                    </span>
                  </div>
                </div>

                {avgDaily > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <div className="text-xs text-gray-400">
                      近7天日均销售 {avgDaily.toFixed(1)} 斤
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-4 mt-6">
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-4 text-white">
          <div className="text-sm opacity-90">今日概览</div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-2xl font-bold">
                {FRUITS.reduce(
                  (sum, f) => sum + (inventory[f.id]?.quantity || 0),
                  0
                ).toFixed(0)}
              </div>
              <div className="text-xs opacity-80">总库存（斤）</div>
            </div>
            <div>
              <div className="text-2xl font-bold">
                ¥
                {FRUITS.reduce(
                  (sum, f) =>
                    sum +
                    (inventory[f.id]?.quantity || 0) *
                      (inventory[f.id]?.avgCostPrice || 0),
                  0
                ).toFixed(0)}
              </div>
              <div className="text-xs opacity-80">库存价值</div>
            </div>
            <div>
              <div className="text-2xl font-bold">
                {lowStockFruits.length + outOfStockFruits.length}
              </div>
              <div className="text-xs opacity-80">需补货</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
