import React from 'react';
import {
  ArrowRight,
  UserCheck,
  ShoppingBag,
  Trash2,
  FileText,
  Plus,
  Minus,
  X,
} from 'lucide-react';
import { formatCurrency, formatWeight } from '../data/products';
import { UI_STRINGS } from '../data/i18n';

export const BAG_UNIT_PRICE = 0.50;

export default function CheckoutSummary({
  items,
  canceledItems,
  bagCount,
  onChangeBagCount,
  cpf,
  onOpenCpfModal,
  onClearCpf,
  language,
  onOpenFixedCancelModal,
  onOpenPaymentModal,
  onRequestAssistance,
  emptyCancelFeedback,
}) {
  const t = UI_STRINGS[language] || UI_STRINGS['pt-BR'];

  const itemsSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const canceledTotal = canceledItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const grossRegistered = itemsSubtotal + canceledTotal;
  const bagsCost = bagCount * BAG_UNIT_PRICE;
  const finalTotal = itemsSubtotal + bagsCost;
  const totalWeight = items.reduce((sum, item) => sum + item.weightKg * item.quantity, 0);
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <aside className="summary-column" aria-label="Resumo financeiro e pagamento">
      <div className="clean-card summary-card">
        <div className="summary-card__header">
          <h2 className="clean-section-title">{t.summaryTitle}</h2>
          <span className="summary-card__meta">
            {totalUnits} {totalUnits === 1 ? 'un.' : 'un.'} · {formatWeight(totalWeight)}
          </span>
        </div>

        {/* Linhas Financeiras Limpas */}
        <div className="summary-lines">
          <div className="summary-line">
            <span className="summary-line__label">
              {canceledTotal > 0 ? 'Subtotal registrado' : t.subtotalLabel}
            </span>
            <span className="summary-line__value">
              {formatCurrency(canceledTotal > 0 ? grossRegistered : itemsSubtotal)}
            </span>
          </div>

          <div className="summary-line">
            <span className="summary-line__label">{t.discountsLabel}</span>
            <span
              className={`summary-line__value ${
                canceledTotal > 0 ? 'summary-line__value--discount' : 'is-muted'
              }`}
            >
              {canceledTotal > 0 ? `- ${formatCurrency(canceledTotal)}` : formatCurrency(0)}
            </span>
          </div>

          {/* Controle discreto de Sacolas Retornáveis */}
          <div className="summary-line summary-line--interactive">
            <div className="summary-line__bag-info">
              <ShoppingBag size={16} strokeWidth={1.8} className="icon-muted" />
              <span className="summary-line__label">
                {t.bagsLabel}{' '}
                <small className="summary-line__unit-hint">
                  ({formatCurrency(BAG_UNIT_PRICE)})
                </small>
              </span>
            </div>

            <div className="summary-bag-stepper" role="group" aria-label="Quantidade de sacolas">
              <button
                type="button"
                className="summary-bag-stepper__btn btn-stepper--minus"
                onClick={() => onChangeBagCount(Math.max(0, bagCount - 1))}
                disabled={bagCount === 0}
                aria-label="Remover sacola"
              >
                <Minus size={14} />
              </button>
              <span className="summary-bag-stepper__count">{bagCount}</span>
              <button
                type="button"
                className="summary-bag-stepper__btn btn-stepper--plus"
                onClick={() => onChangeBagCount(bagCount + 1)}
                aria-label="Adicionar sacola"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Opção rápida "Adicionar CPF na nota" (Outline discreto) */}
        <div className="summary-cpf-block">
          {cpf ? (
            <div className="cpf-applied-bar">
              <div className="cpf-applied-bar__info">
                <FileText size={17} strokeWidth={1.8} className="icon-muted" />
                <div>
                  <span className="cpf-applied-bar__label">{t.cpfAdded}</span>
                  <strong className="cpf-applied-bar__number">{cpf}</strong>
                </div>
              </div>
              <div className="cpf-applied-bar__actions">
                <button
                  type="button"
                  className="btn-text-subtle btn-text-subtle--cpf"
                  onClick={onOpenCpfModal}
                >
                  Alterar
                </button>
                <button
                  type="button"
                  className="btn-icon-subtle btn-icon-subtle--remove"
                  onClick={onClearCpf}
                  aria-label="Remover CPF da nota"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="btn-outline-secondary btn-outline-secondary--full btn-action--cpf"
              onClick={onOpenCpfModal}
            >
              <FileText size={18} strokeWidth={1.8} />
              <span>{t.cpfAdd}</span>
            </button>
          )}
        </div>

        {/* Botões Secundários Discretos: Cancelar produto (Opção B) e Chamar Fiscal */}
        <div className="summary-secondary-grid">
          <button
            type="button"
            className="btn-outline-secondary btn-action--cancel"
            onClick={onOpenFixedCancelModal}
          >
            <Trash2 size={17} strokeWidth={1.8} />
            <span>{t.cancelProductBtn}</span>
          </button>

          <button
            type="button"
            className="btn-outline-secondary btn-action--assist"
            onClick={onRequestAssistance}
          >
            <UserCheck size={17} strokeWidth={1.8} />
            <span>{t.callSupervisorBtn}</span>
          </button>
        </div>

        {emptyCancelFeedback && (
          <p className="clean-inline-notice" role="alert">
            Sua sacola está vazia. Passe um produto no leitor antes de cancelar.
          </p>
        )}

        <div className="summary-divider" />

        {/* TOTAL GERAL em fonte grande e legível */}
        <div className="summary-grand-total">
          <span className="summary-grand-total__label">{t.totalLabel}</span>
          <strong className="summary-grand-total__amount" aria-live="polite">
            {formatCurrency(finalTotal)}
          </strong>
        </div>

        {/* Único Botão de Destaque Primário Vibrante na Base */}
        <button
          type="button"
          className="btn-primary-checkout"
          disabled={items.length === 0}
          onClick={onOpenPaymentModal}
        >
          <span>{t.payBtn}</span>
          <ArrowRight size={20} strokeWidth={2.2} />
        </button>
      </div>
    </aside>
  );
}
