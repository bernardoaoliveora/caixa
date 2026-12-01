import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  UserCheck,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  RotateCcw,
  CreditCard,
  Smartphone,
  QrCode,
  Delete,
  X,
} from 'lucide-react';
import { formatCurrency } from '../data/products';
import { BAG_UNIT_PRICE } from './CheckoutSummary';

function formatCpfMask(digits) {
  const clean = digits.replace(/\D/g, '').slice(0, 11);
  if (clean.length <= 3) return clean;
  if (clean.length <= 6) return `${clean.slice(0, 3)}.${clean.slice(3)}`;
  if (clean.length <= 9) {
    return `${clean.slice(0, 3)}.${clean.slice(3, 6)}.${clean.slice(6)}`;
  }
  return `${clean.slice(0, 3)}.${clean.slice(3, 6)}.${clean.slice(6, 9)}-${clean.slice(9, 11)}`;
}

/**
 * Modal Minimalista de Teclado Numérico Touch para "Adicionar CPF na nota"
 */
export function CpfModal({ isOpen, initialCpf, onClose, onSaveCpf }) {
  const [digits, setDigits] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDigits((initialCpf || '').replace(/\D/g, ''));
    }
  }, [isOpen, initialCpf]);

  if (!isOpen) return null;

  const handleDigit = (d) => {
    setDigits((prev) => (prev.length < 11 ? prev + d : prev));
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (digits.length === 11) {
      onSaveCpf(formatCpfMask(digits));
      onClose();
    }
  };

  return (
    <div
      className="clean-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cpf-modal-title"
    >
      <div className="clean-modal clean-modal--xs">
        <div className="clean-modal__header">
          <div>
            <h2 id="cpf-modal-title" className="clean-modal__title">
              CPF na nota fiscal
            </h2>
            <p className="clean-modal__subtitle">
              Digite os 11 números do seu CPF no teclado abaixo.
            </p>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="clean-modal__body">
          <div className="cpf-display-box" aria-live="polite">
            <span className={digits.length === 0 ? 'is-placeholder' : ''}>
              {digits.length > 0 ? formatCpfMask(digits) : '000.000.000-00'}
            </span>
          </div>

          <div className="clean-keypad" role="group" aria-label="Teclado numérico">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
              <button
                key={n}
                type="button"
                className="clean-keypad__key"
                onClick={() => handleDigit(n)}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              className="clean-keypad__key clean-keypad__key--muted"
              onClick={() => setDigits('')}
            >
              Limpar
            </button>
            <button
              type="button"
              className="clean-keypad__key"
              onClick={() => handleDigit('0')}
            >
              0
            </button>
            <button
              type="button"
              className="clean-keypad__key clean-keypad__key--muted"
              onClick={handleBackspace}
              aria-label="Apagar último dígito"
            >
              <Delete size={20} />
            </button>
          </div>

          <div className="clean-modal__footer clean-modal__footer--split clean-modal__footer--flush">
            <button type="button" className="btn-outline-secondary" onClick={onClose}>
              <span>Cancelar</span>
            </button>
            <button
              type="submit"
              className="btn-primary-checkout"
              disabled={digits.length !== 11}
            >
              <span>Confirmar CPF</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/**
 * Modal de Situações Excepcionais (Assistência de Funcionário)
 */
export function AssistanceModal({ exception, onResolveByEmployee }) {
  if (!exception) return null;

  const isWeight = exception.type === 'weight_discrepancy';

  return (
    <div
      className="clean-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exception-modal-title"
    >
      <div className="clean-modal clean-modal--sm">
        <div className="clean-modal__header">
          <div className="clean-modal__title-with-badge">
            <span className="clean-icon-circle clean-icon-circle--warn" aria-hidden="true">
              {isWeight ? <AlertTriangle size={22} /> : <ShieldAlert size={22} />}
            </span>
            <div>
              <h2 id="exception-modal-title" className="clean-modal__title">
                {exception.title}
              </h2>
              <p className="clean-modal__subtitle">
                Sua compra está preservada · Um atendente foi notificado
              </p>
            </div>
          </div>
        </div>

        <div className="clean-modal__body">
          <p className="clean-exception-desc">{exception.description}</p>

          <div className="clean-preview-summary">
            <div className="clean-preview-row">
              <span>Motivo identificado</span>
              <strong>{exception.reason}</strong>
            </div>
          </div>
        </div>

        <div className="clean-modal__footer">
          <button
            type="button"
            className="btn-primary-checkout"
            onClick={onResolveByEmployee}
          >
            <UserCheck size={19} />
            <span>Simular liberação do atendente e continuar</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Modal de Pagamento e Resumo Final Transparente
 */
export function PaymentModal({
  isOpen,
  items,
  canceledItems,
  bagCount,
  cpf,
  onClose,
  onFinishAndReset,
}) {
  const [selectedMethod, setSelectedMethod] = useState('pix');
  const [paid, setPaid] = useState(false);

  if (!isOpen) return null;

  const itemsTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCanceled = canceledItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const bagsTotal = (bagCount || 0) * BAG_UNIT_PRICE;
  const totalCharged = itemsTotal + bagsTotal;
  const grossTotal = itemsTotal + totalCanceled + bagsTotal;

  const handleClose = () => {
    setPaid(false);
    onClose();
  };

  const handleReset = () => {
    setPaid(false);
    onFinishAndReset();
  };

  return (
    <div
      className="clean-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="clean-modal clean-modal--md">
        <div className="clean-modal__header">
          <div className="clean-modal__title-with-badge">
            <span className="clean-icon-circle clean-icon-circle--success" aria-hidden="true">
              <CheckCircle2 size={22} />
            </span>
            <div>
              <h2 id="payment-modal-title" className="clean-modal__title">
                {paid ? 'Pagamento concluído!' : 'Revisão e Pagamento'}
              </h2>
              <p className="clean-modal__subtitle">
                {paid
                  ? 'Obrigado por comprar no Supermercado Horizonte.'
                  : 'Confira o demonstrativo transparente e escolha como pagar.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            onClick={handleClose}
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="clean-modal__body">
          {/* Demonstrativo Transparente */}
          <div className="clean-stats-row">
            <div className="clean-stat-box">
              <span>Subtotal bruto</span>
              <strong>{formatCurrency(grossTotal)}</strong>
            </div>
            <div className="clean-stat-box">
              <span>Total abatido</span>
              <strong className="text-discount">- {formatCurrency(totalCanceled)}</strong>
            </div>
            <div className="clean-stat-box clean-stat-box--highlight">
              <span>Total cobrado</span>
              <strong>{formatCurrency(totalCharged)}</strong>
            </div>
          </div>

          {!paid && (
            <div className="clean-payment-methods" role="radiogroup" aria-label="Forma de pagamento">
              {[
                { id: 'pix', label: 'PIX Instantâneo', icon: QrCode },
                { id: 'nfc', label: 'Aproximação (NFC)', icon: Smartphone },
                { id: 'card', label: 'Cartão Débito / Crédito', icon: CreditCard },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={selectedMethod === m.id}
                    className={`clean-method-card ${
                      selectedMethod === m.id ? 'is-selected' : ''
                    }`}
                    onClick={() => setSelectedMethod(m.id)}
                  >
                    <Icon size={20} strokeWidth={1.8} />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Cupom Minimalista */}
          <div className="clean-receipt">
            {cpf && (
              <div className="clean-receipt__cpf">
                <span>CPF na nota:</span>
                <strong>{cpf}</strong>
              </div>
            )}

            <div className="clean-receipt__group">
              <span className="clean-receipt__heading">Itens cobrados</span>
              {items.map((item) => (
                <div key={item.instanceId} className="clean-receipt__line">
                  <span>
                    {item.quantity}x {item.name}
                  </span>
                  <strong>{formatCurrency(item.price * item.quantity)}</strong>
                </div>
              ))}
              {bagCount > 0 && (
                <div className="clean-receipt__line">
                  <span>{bagCount}x Sacola retornável</span>
                  <strong>{formatCurrency(bagsTotal)}</strong>
                </div>
              )}
            </div>

            {canceledItems.length > 0 && (
              <div className="clean-receipt__group clean-receipt__group--canceled">
                <span className="clean-receipt__heading">
                  Itens cancelados (R$ 0,00 cobrado)
                </span>
                {canceledItems.map((c) => (
                  <div key={c.cancelId} className="clean-receipt__line is-canceled">
                    <span>
                      {c.quantity}x {c.name}
                    </span>
                    <span>Abatido (- {formatCurrency(c.price * c.quantity)})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="clean-modal__footer clean-modal__footer--split">
          {!paid ? (
            <>
              <button type="button" className="btn-outline-secondary" onClick={handleClose}>
                <span>Voltar à sacola</span>
              </button>
              <button
                type="button"
                className="btn-primary-checkout"
                onClick={() => setPaid(true)}
              >
                <span>Confirmar Pagamento · {formatCurrency(totalCharged)}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn-primary-checkout"
              onClick={handleReset}
            >
              <RotateCcw size={18} />
              <span>Finalizar e iniciar próximo cliente</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Modal com o Roteiro de Demonstração Acadêmica de IHC
 */
export function DemoGuideModal({ isOpen, onClose, onStartEmpty, onRestoreDemo }) {
  if (!isOpen) return null;

  const steps = [
    'Passe ou adicione produtos na barra de leitura rápida (com opção de +1, +2 ou +3 unidades por toque).',
    'Na lista da sacola (65% à esquerda), use os controles suaves (+/-) ou o ícone discreto de lixeira para remover itens.',
    'Como alternativa, utilize o botão secundário "Cancelar produto" no resumo financeiro à direita.',
    'Ajuste a quantidade a remover (ex.: 2 de 3 unidades) e confira o valor descontado e o novo total antes de confirmar.',
    'Siga a orientação limpa para depositar o item removido na Bandeja de Cancelados (separada da Área de Ensacamento).',
    'Adicione opcionalmente CPF na nota ou sacolas retornáveis e toque em "Ir para o Pagamento" para ver o resumo transparente.',
  ];

  return (
    <div
      className="clean-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="clean-modal clean-modal--md">
        <div className="clean-modal__header">
          <div className="clean-modal__title-with-badge">
            <span className="clean-icon-circle clean-icon-circle--neutral" aria-hidden="true">
              <Sparkles size={20} />
            </span>
            <div>
              <h2 id="guide-modal-title" className="clean-modal__title">
                Roteiro de Demonstração — PDV & IHC
              </h2>
              <p className="clean-modal__subtitle">
                Fluxo de avaliação do cancelamento autônomo minimalista
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            aria-label="Fechar roteiro"
          >
            <X size={20} />
          </button>
        </div>

        <div className="clean-modal__body">
          <ol className="clean-guide-list">
            {steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="clean-modal__footer clean-modal__footer--split">
          <button
            type="button"
            className="btn-outline-secondary"
            onClick={() => {
              onStartEmpty();
              onClose();
            }}
          >
            <ShoppingBag size={17} />
            <span>Testar sacola vazia</span>
          </button>

          <button
            type="button"
            className="btn-primary-checkout"
            onClick={() => {
              onRestoreDemo();
              onClose();
            }}
          >
            <RotateCcw size={17} />
            <span>Carregar compra exemplo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
