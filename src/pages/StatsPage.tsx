import { useState, useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { FRUITS, getFruitById } from '@/constants/fruits';
import { TrendingUp, Trash2, DollarSign, BarChart3 } from 'lucide-react';

type PeriodType = 'today' | 'week' | 'month';

export default function StatsPage() {
  const { sales, losses, purchases } = useStore();
  const [period, setPeriod] = useState<PeriodType>('week');

  const getTimeRange = () => {
    const now = new Date();
    const start = new Date();

    switch (period) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        break;
      case 'week':
        start.setDate(now.getDate() - 7);
        start.setHours(0, 0, 0, 0);
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        start.setHours(0, 0, 0, 0);
        break;
    }

    return start.getTime();
  };

  const startTime = getTimeRange();

  const periodSales = useMemo(
    () => sales.filter((s) => s.timestamp >= startTime),
    [sales, startTime]
  );

  const periodLosses = useMemo(
    () => losses.filter((l) => l.timestamp >= startTime),
    [losses, startTime]
  );

  const periodPurchases = useMemo(
    () => purchases.filter((p) => p.timestamp >= startTime),
    [purchases, startTime]
  );

  const salesByFruit = useMemo(() => {
    const result: Record<string, { quantity: number; revenue: number; profit: number }> = {};
    FRUITS.forEach((f) => {
      result[f.id] = { quantity: 0, revenue: 0, profit: 0 };
    });
    periodSales.forEach((s) => {
      if (result[s.fruitId]) {
        result[s.fruitId].quantity += s.quantity;
        result[s.fruitId].revenue += s.totalPrice;
        result[s.fruitId].profit += s.profit;
      }
    });
    return result;
  }, [periodSales]);

  const lossesByFruit = useMemo(() => {
    const result: Record<string, { quantity: number; cost: number }> = {};
    FRUITS.forEach((f) => {
      result[f.id] = { quantity: 0, cost: 0 };
    });
    periodLosses.forEach((l) => {
      if (result[l.fruitId]) {
        result[l.fruitId].quantity += l.quantity;
        result[l.fruitId].cost += l.costPrice;
      }
    });
    return result;
  }, [periodLosses]);

  const lossRateByFruit = useMemo(() => {
    const result: Record<string, number> = {};
    FRUITS.forEach((f) => {
      const purchaseQty = periodPurchases
        .filter((p) => p.fruitId === f.id)
        .reduce((sum, p) => sum + p.quantity, 0);
      const lossQty = lossesByFruit[f.id]?.quantity || 0;
      const totalAvailable = purchaseQty;
      result[f.id] = totalAvailable > 0 ? (lossQty / totalAvailable) * 100 : 0;
    });
    return result;
  }, [periodPurchases, lossesByFruit]);

  const totalRevenue = periodSales.reduce((sum, s) => sum + s.totalPrice, 0);
  const totalProfit = periodSales.reduce((sum, s) => sum + s.profit, 0);
  const totalLossCost = periodLosses.reduce((sum, l) => sum + l.costPrice, 0);
  const totalLossQty = periodLosses.reduce((sum, l) => sum + l.quantity, 0);

  const salesRanking = [...FRUITS]
    .map((f) => ({
      fruit: f,
      ...salesByFruit[f.id],
    }))
    .sort((a, b) => b.quantity - a.quantity);

  const lossRanking = [...FRUITS]
    .map((f) => ({
      fruit: f,
      ...lossesByFruit[f.id],
      rate: lossRateByFruit[f.id],
    }))
    .sort((a, b) => b.quantity - a.quantity);

  const profitRanking = [...FRUITS]
    .map((f) => ({
      fruit: f,
      profit: salesByFruit[f.id]?.profit || 0,
    }))
    .sort((a, b) => b.profit - a.profit);

  const maxSalesQty = Math.max(...salesRanking.map((s) => s.quantity), 1);
  const maxLossQty = Math.max(...lossRanking.map((l) => l.quantity), 1);

  const periodLabels = {
    today: '今日',
    week: '近7天',
    month: '近30天',
  };

  return (
    <div className="pb-20">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-2xl font-bold text-gray-800">统计分析</h1>
        <p className="text-sm text-gray-500 mt-1">查看销售和损耗数据统计</p>
      </div>

      <div className="px-4 mt-4">
        <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
          {(['today', 'week', 'month'] as PeriodType[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
                period === p
                  ? 'bg-white text-green-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 mt-4 grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-orange-400 to-amber-500 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 opacity-90">
            <DollarSign size={16} />
            <span className="text-sm">总销售额</span>
          </div>
          <div className="text-2xl font-bold mt-2">¥{totalRevenue.toFixed(2)}</div>
          <div className="text-xs opacity-80 mt-1">
            {periodSales.length} 笔交易
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 opacity-90">
            <TrendingUp size={16} />
            <span className="text-sm">总毛利</span>
          </div>
          <div className="text-2xl font-bold mt-2">¥{totalProfit.toFixed(2)}</div>
          <div className="text-xs opacity-80 mt-1">
            毛利率 {totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0}%
          </div>
        </div>
        <div className="bg-gradient-to-br from-red-400 to-rose-500 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 opacity-90">
            <Trash2 size={16} />
            <span className="text-sm">损耗金额</span>
          </div>
          <div className="text-2xl font-bold mt-2">¥{totalLossCost.toFixed(2)}</div>
          <div className="text-xs opacity-80 mt-1">{totalLossQty.toFixed(1)} 斤</div>
        </div>
        <div className="bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 opacity-90">
            <BarChart3 size={16} />
            <span className="text-sm">净利润</span>
          </div>
          <div className="text-2xl font-bold mt-2">
            ¥{(totalProfit - totalLossCost).toFixed(2)}
          </div>
          <div className="text-xs opacity-80 mt-1">毛利减损耗</div>
        </div>
      </div>

      <div className="px-4 mt-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="text-orange-500" size={18} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">销售排行</h2>
              <p className="text-xs text-gray-500">按销售量排序</p>
            </div>
          </div>

          <div className="space-y-3">
            {salesRanking.map((item, index) => {
              const percentage = (item.quantity / maxSalesQty) * 100;
              return (
                <div key={item.fruit.id} className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0
                        ? 'bg-yellow-400 text-white'
                        : index === 1
                        ? 'bg-gray-300 text-white'
                        : index === 2
                        ? 'bg-amber-600 text-white'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="text-2xl">{item.fruit.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {item.fruit.name}
                      </span>
                      <span className="text-sm font-semibold text-gray-800">
                        {item.quantity.toFixed(1)} 斤
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: item.fruit.color,
                        }}
                      />
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      销售额 ¥{item.revenue.toFixed(2)} · 毛利 ¥{item.profit.toFixed(2)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-4 mt-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <Trash2 className="text-red-500" size={18} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">损耗排行</h2>
              <p className="text-xs text-gray-500">哪些水果烂得多，下次少进点</p>
            </div>
          </div>

          <div className="space-y-3">
            {lossRanking.map((item, index) => {
              const percentage = (item.quantity / maxLossQty) * 100;
              return (
                <div key={item.fruit.id} className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0
                        ? 'bg-red-500 text-white'
                        : index === 1
                        ? 'bg-red-300 text-white'
                        : index === 2
                        ? 'bg-red-200 text-white'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="text-2xl">{item.fruit.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {item.fruit.name}
                      </span>
                      <span className="text-sm font-semibold text-red-600">
                        {item.quantity.toFixed(1)} 斤
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-400 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      损失 ¥{item.cost.toFixed(2)} · 损耗率 {item.rate.toFixed(1)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="text-green-500" size={18} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">毛利排行</h2>
              <p className="text-xs text-gray-500">哪种水果最赚钱</p>
            </div>
          </div>

          <div className="space-y-2">
            {profitRanking.map((item, index) => (
              <div
                key={item.fruit.id}
                className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-400 w-5">{index + 1}</span>
                  <span className="text-xl">{item.fruit.emoji}</span>
                  <span className="text-sm font-medium text-gray-700">
                    {item.fruit.name}
                  </span>
                </div>
                <span className="font-semibold text-green-600">
                  ¥{item.profit.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
