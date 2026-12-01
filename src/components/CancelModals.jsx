import React, { useState, useEffect } from 'react';
import {
  Trash2,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  PackageX,
  X,
  Plus,
  Minus,
} from 'lucide-react';
import { formatCurrency, formatWeight } from '../data/products';

/**
 * Modal da Opção B (Botão "Cancelar produto"):
 * Lista limpa dos produtos registrados para o consumidor escolher qual deseja remover.
 */
export function CancelSelectionModal({ isOpen, items, onClose, onSelectProductToCancel }) {
  if (!isOpen) return null;

  return (
    <div
      className="clean-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="select-cancel-title"
    >
      <div className="clean-modal clean-modal--md">
        <div className="clean-modal__header">
          <div>
            <h2 id="select-cancel-title" className="clean-modal__title">
              Selecione o produto para cancelar
            </h2>
            <p className="clean-modal__subtitle">
              Toque em um item da sua sacola para escolher a quantidade e revisar antes de remover.
            </p>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            aria-label="Fechar janela"
          >
            <X size={20} />
          </button>
        </div>

        <div className="clean-modal__body">
          <div className="clean-select-list" role="list">
            {items.map((item) => (
              <button
                key={item.instanceId}
                type="button"
                role="listitem"
                className="clean-select-row"
                onClick={() => onSelectProductToCancel(item, 'OptionB')}
              >
                <span className="clean-select-row__emoji" aria-hidden="true">
                  {item.emoji}
                </span>
                <div className="clean-select-row__info">
                  <span className="clean-select-row__name">{item.name}</span>
                  <span className="clean-select-row__meta">
                    {item.quantity} {item.quantity === 1 ? 'unidade' : 'unidades'} ·{' '}
                    {formatCurrency(item.price)} / un. · {formatWeight(item.weightKg * item.quantity)}
                  </span>
                </div>
                <span className="clean-select-row__price">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="clean-modal__footer">
          <button type="button" className="btn-outline-secondary" onClick={onClose}>
            <ArrowLeft size={18} />
            <span>Voltar</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Etapa de Confirmação de Cancelamento (Unificada para Opção A e Opção B):
 * Visual limpo, ajuste suave de quantidade (ex.: 2 de 3 un.), valor a descontar e novo total.
 */
export function CancelConfirmationModal({
  item,
  method,
  currentTotal,
  initialCancelQty,
  onBack,
  onConfirmCancel,
}) {
  const [cancelQty, setCancelQty] = useState(1);

  useEffect(() => {
    if (item) {
      const startQty =
        initialCancelQty && initialCancelQty >= 1 && initialCancelQty <= item.quantity
          ? initialCancelQty
          : item.quantity;
      setCancelQty(startQty);
    }
  }, [item, initialCancelQty]);

  if (!item) return null;

  const maxQty = item.quantity;
  const discountAmount = item.price * cancelQty;
  const previewNewTotal = Math.max(0, (currentTotal || 0) - discountAmount);
  const remainingQty = maxQty - cancelQty;

  return (
    <div
      className="clean-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-cancel-title"
    >
      <div className="clean-modal clean-modal--sm">
        <div className="clean-modal__header">
          <div className="clean-modal__title-with-badge">
            <span className="clean-icon-circle clean-icon-circle--danger" aria-hidden="true">
              <Trash2 size={20} strokeWidth={1.9} />
            </span>
            <div>
              <h2 id="confirm-cancel-title" className="clean-modal__title">
                Remover produto da compra?
              </h2>
              <p className="clean-modal__subtitle">
                Deseja realmente remover este produto da sua compra?
              </p>
            </div>
          </div>
        </div>

        <div className="clean-modal__body">
          {/* Identificação limpa do produto */}
          <div className="clean-confirm-item">
            <span className="clean-confirm-item__emoji" aria-hidden="true">
              {item.emoji}
            </span>
            <div className="clean-confirm-item__text">
              <strong className="clean-confirm-item__name">{item.name}</strong>
              <span className="clean-confirm-item__meta">
                {formatCurrency(item.price)} / un. · Registrado: {maxQty}{' '}
                {maxQty === 1 ? 'unidade' : 'unidades'}
              </span>
            </div>
          </div>

          {/* Seletor suave de quantidade a remover */}
          <div className="clean-confirm-qty-section">
            <div className="clean-confirm-qty-section__top">
              <span className="clean-field-label">Quantidade a remover</span>
              {maxQty > 1 && (
                <div className="clean-qty-chips">
                  {Array.from({ length: maxQty }, (_, idx) => idx + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`clean-qty-chip ${cancelQty === num ? 'is-active' : ''}`}
                      onClick={() => setCancelQty(num)}
                    >
                      {num === maxQty ? `Todas (${num})` : `${num} un.`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="clean-confirm-stepper">
              <button
                type="button"
                className="clean-confirm-stepper__btn btn-stepper--minus"
                onClick={() => setCancelQty((prev) => Math.max(1, prev - 1))}
                disabled={cancelQty <= 1}
                aria-label="Diminuir quantidade a remover"
              >
                <Minus size={18} />
              </button>

              <div className="clean-confirm-stepper__center" aria-live="polite">
                <strong className="clean-confirm-stepper__value">
                  {cancelQty} de {maxQty} {maxQty === 1 ? 'unidade' : 'unidades'}
                </strong>
                <span className="clean-confirm-stepper__hint">
                  {remainingQty > 0
                    ? `Permanecerão ${remainingQty} un. na sua sacola`
                    : 'O item será removido por completo da lista'}
                </span>
              </div>

              <button
                type="button"
                className="clean-confirm-stepper__btn btn-stepper--cancel-more"
                onClick={() => setCancelQty((prev) => Math.min(maxQty, prev + 1))}
                disabled={cancelQty >= maxQty}
                aria-label="Aumentar quantidade a remover"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* Resumo transparente antes de confirmar */}
          <div className="clean-preview-summary">
            <div className="clean-preview-row">
              <span>Valor a descontar</span>
              <strong className="text-discount">- {formatCurrency(discountAmount)}</strong>
            </div>
            <div className="clean-preview-row clean-preview-row--total">
              <span>Novo total da compra</span>
              <strong>{formatCurrency(previewNewTotal)}</strong>
            </div>
          </div>
        </div>

        <div className="clean-modal__footer clean-modal__footer--split">
          <button type="button" className="btn-outline-secondary" onClick={onBack}>
            <ArrowLeft size={18} />
            <span>Voltar</span>
          </button>

          <button
            type="button"
            className="btn-danger-clean"
            onClick={() => onConfirmCancel(item, method, cancelQty)}
          >
            <Trash2 size={18} />
            <span>Confirmar cancelamento</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Etapa de Orientação Física Limpa:
 * Foco único no próximo passo do utilizador: colocar o item na Bandeja de Produtos Cancelados.
 */
export function CancelSuccessModal({
  canceledItem,
  newTotal,
  onPlaceInTrayAndContinue,
  onSimulateForgotTray,
}) {
  if (!canceledItem) return null;

  return (
    <div
      className="clean-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-success-title"
    >
      <div className="clean-modal clean-modal--sm">
        <div className="clean-modal__header">
          <div className="clean-modal__title-with-badge">
            <span className="clean-icon-circle clean-icon-circle--success" aria-hidden="true">
              <CheckCircle2 size={22} strokeWidth={2} />
            </span>
            <div>
              <h2 id="cancel-success-title" className="clean-modal__title">
                Produto cancelado com sucesso!
              </h2>
              <p className="clean-modal__subtitle">
                Desconto de {formatCurrency(canceledItem.price * canceledItem.quantity)} aplicado ·
                Novo total: <strong>{formatCurrency(newTotal)}</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="clean-modal__body">
          <div className="clean-tray-instruction">
            <div className="clean-tray-instruction__icon" aria-hidden="true">
              <PackageX size={26} strokeWidth={1.8} />
            </div>
            <div className="clean-tray-instruction__content">
              <h3 className="clean-tray-instruction__title">
                Coloque o produto na área identificada para itens cancelados.
              </h3>
              <p className="clean-tray-instruction__desc">
                Retire{' '}
                <strong>
                  {canceledItem.quantity}x {canceledItem.shortName}
                </strong>{' '}
                da área de ensacamento e deposite na <strong>Bandeja de Cancelados</strong>.
              </p>
            </div>
          </div>
        </div>

        <div className="clean-modal__footer clean-modal__footer--stack">
          <button
            type="button"
            className="btn-primary-checkout"
            onClick={() => onPlaceInTrayAndContinue(canceledItem)}
          >
            <CheckCircle2 size={19} strokeWidth={2} />
            <span>Colocar na bandeja de cancelados e continuar</span>
          </button>

          <button
            type="button"
            className="btn-ghost-subtle"
            onClick={() => onSimulateForgotTray(canceledItem)}
          >
            <AlertTriangle size={15} />
            <span>Simular exceção: não colocar na bandeja (divergência de peso)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
