import { formatTime } from '@/constants/fruits';
import { getFruitById } from '@/constants/fruits';
import { PurchaseRecord, SaleRecord, LossRecord } from '@/types';
import { Trash2 } from 'lucide-react';

type RecordType = PurchaseRecord | SaleRecord | LossRecord;

interface RecordListProps {
  records: RecordType[];
  type: 'purchase' | 'sale' | 'loss';
  onDelete: (id: string) => void;
}

export default function RecordList({
  records,
  type,
  onDelete,
}: RecordListProps) {
  if (records.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <div className="text-4xl mb-2">📝</div>
        <div className="text-sm">暂无记录</div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {records.map((record) => {
        const fruit = getFruitById(record.fruitId);
        if (!fruit) return null;

        let amountText = '';
        let subtitleText = '';

        if (type === 'purchase') {
          const r = record as unknown as { unitPrice: number; totalPrice: number };
          amountText = `¥${r.totalPrice.toFixed(2)}`;
          subtitleText = `进价 ¥${r.unitPrice.toFixed(2)}/斤`;
        } else if (type === 'sale') {
          const r = record as unknown as { unitPrice: number; totalPrice: number; profit: number };
          amountText = `¥${r.totalPrice.toFixed(2)}`;
          subtitleText = `毛利 ¥${r.profit.toFixed(2)}`;
        } else if (type === 'loss') {
          const r = record as unknown as { costPrice: number; reason: string };
          amountText = `损失 ¥${r.costPrice.toFixed(2)}`;
          subtitleText = r.reason || '腐烂';
        }

        return (
          <div
            key={record.id}
            className="bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm border border-gray-100"
          >
            <div className="text-3xl">{fruit.emoji}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-800">{fruit.name}</span>
                <span
                  className={`font-semibold ${
                    type === 'loss' ? 'text-red-500' : 'text-green-600'
                  }`}
                >
                  {amountText}
                </span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-sm text-gray-500">
                  {record.quantity.toFixed(1)} 斤 · {subtitleText}
                </span>
                <span className="text-xs text-gray-400">
                  {formatTime(record.timestamp)}
                </span>
              </div>
            </div>
            <button
              onClick={() => onDelete(record.id)}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
