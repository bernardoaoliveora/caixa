import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import { formatCurrency } from '../data/products';

export default function CanceledHistory({ canceledItems, pendingTrayItem }) {
  if (!canceledItems || canceledItems.length === 0) return null;

  return (
    <div className="clean-history-list" role="list">
      {canceledItems.map((item) => {
        const isPending =
          pendingTrayItem && pendingTrayItem.cancelId === item.cancelId;
        return (
          <div key={item.cancelId} role="listitem" className="clean-history-row">
            <div className="clean-history-row__left">
              <span aria-hidden="true">{item.emoji}</span>
              <div>
                <span className="clean-history-row__name">
                  {item.quantity}x {item.name}
                </span>
                <span className="clean-history-row__meta">
                  Cancelado às {item.canceledAt} · {item.methodLabel}
                </span>
              </div>
            </div>
            <div className="clean-history-row__right">
              <span className="clean-history-row__amount">
                - {formatCurrency(item.price * item.quantity)}
              </span>
              <span className="clean-history-row__status">
                {isPending ? (
                  <>
                    <Clock size={12} /> Pendente na bandeja
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={12} /> Na bandeja · R$ 0,00
                  </>
                )}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
