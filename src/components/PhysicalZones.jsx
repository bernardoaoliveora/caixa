import React, { useState } from 'react';
import {
  ShoppingBag,
  PackageX,
  Scale,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
} from 'lucide-react';
import { formatCurrency, formatWeight } from '../data/products';
import { UI_STRINGS } from '../data/i18n';

export default function PhysicalZones({
  cartItems,
  canceledTrayItems,
  canceledHistory,
  pendingTrayItem,
  isModalOpen,
  language,
  onConfirmPlaceInTray,
}) {
  const [showHistory, setShowHistory] = useState(false);

  const t = UI_STRINGS[language] || UI_STRINGS['pt-BR'];

  const baggedWeight = cartItems.reduce(
    (acc, item) => acc + item.weightKg * item.quantity,
    0
  );
  const baggedUnits = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const canceledWeight = canceledTrayItems.reduce(
    (acc, item) => acc + item.weightKg * item.quantity,
    0
  );
  const canceledUnits = canceledHistory.reduce((acc, item) => acc + item.quantity, 0);
  const totalAbated = canceledHistory.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  return (
    <section
      className="clean-environment-section"
      aria-label="Ambiente físico do terminal e histórico de itens cancelados"
    >
      <div className="clean-zones-grid">
        {/* Zona 1: Área de Ensacamento (Compra Ativa / Peso) */}
        <div className="clean-card clean-zone-card">
          <div className="clean-zone-card__top">
            <div className="clean-zone-card__heading">
              <ShoppingBag size={18} strokeWidth={1.8} className="icon-muted" />
              <h3 className="clean-zone-card__title">{t.baggingZone}</h3>
            </div>
            <span className="clean-weight-pill">
              <Scale size={14} strokeWidth={1.8} />
              <span>{formatWeight(baggedWeight)}</span>
            </span>
          </div>

          <p className="clean-zone-card__status">
            {baggedUnits === 0
              ? 'Balança livre aguardando produtos'
              : `${baggedUnits} ${
                  baggedUnits === 1 ? 'item conferido' : 'itens conferidos'
                } na sacola ativa`}
          </p>

          {cartItems.length > 0 && (
            <div className="clean-mini-tokens" aria-label="Itens na área de ensacamento">
              {cartItems.map((item) => (
                <span key={item.instanceId} className="clean-mini-token">
                  <span aria-hidden="true">{item.emoji}</span>
                  <span>
                    {item.quantity}x {item.shortName}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Zona 2: Bandeja de Produtos Cancelados (Separada da Compra Ativa) */}
        <div
          className={`clean-card clean-zone-card ${
            pendingTrayItem ? 'clean-zone-card--pending' : ''
          }`}
        >
          <div className="clean-zone-card__top">
            <div className="clean-zone-card__heading">
              <PackageX size={18} strokeWidth={1.8} className="icon-muted" />
              <h3 className="clean-zone-card__title">{t.canceledTrayZone}</h3>
            </div>
            <span className="clean-weight-pill">
              <Scale size={14} strokeWidth={1.8} />
              <span>{formatWeight(canceledWeight)}</span>
            </span>
          </div>

          {pendingTrayItem && !isModalOpen ? (
            <div className="clean-tray-prompt" role="region" aria-live="polite">
              <p className="clean-tray-prompt__text">
                Coloque{' '}
                <strong>
                  {pendingTrayItem.quantity}x {pendingTrayItem.shortName}
                </strong>{' '}
                nesta bandeja separada:
              </p>
              <button
                type="button"
                className="btn-outline-secondary btn-outline-secondary--compact btn-action--confirm-tray"
                onClick={() => onConfirmPlaceInTray(pendingTrayItem)}
              >
                <CheckCircle2 size={16} strokeWidth={1.8} />
                <span>Confirmar devolução na bandeja</span>
              </button>
            </div>
          ) : (
            <p className="clean-zone-card__status">
              {canceledTrayItems.length === 0
                ? 'Separada da sacola para depositar itens removidos'
                : `${canceledTrayItems.reduce((a, b) => a + b.quantity, 0)} un. devolvidas fora da sacola`}
            </p>
          )}

          {canceledTrayItems.length > 0 && (
            <div className="clean-mini-tokens" aria-label="Itens na bandeja de cancelados">
              {canceledTrayItems.map((item) => (
                <span
                  key={item.cancelId}
                  className="clean-mini-token clean-mini-token--canceled"
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  <span>
                    {item.quantity}x {item.shortName}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Histórico Discreto de Itens Cancelados (exibido quando há cancelamentos) */}
      {canceledHistory.length > 0 && (
        <div className="clean-card clean-history-bar">
          <button
            type="button"
            className="clean-history-bar__toggle"
            onClick={() => setShowHistory((v) => !v)}
            aria-expanded={showHistory}
          >
            <div className="clean-history-bar__summary">
              <span className="clean-history-bar__title">
                Histórico de itens cancelados ({canceledUnits} un.)
              </span>
              <span className="clean-history-bar__sub">
                Sem cobrança · Total abatido: - {formatCurrency(totalAbated)}
              </span>
            </div>
            <span className="clean-history-bar__chevron">
              {showHistory ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </span>
          </button>

          {showHistory && (
            <div className="clean-history-list" role="list">
              {canceledHistory.map((item) => {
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
          )}
        </div>
      )}
    </section>
  );
}
