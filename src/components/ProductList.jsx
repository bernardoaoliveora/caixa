import React, { useState } from 'react';
import {
  Trash2,
  ScanBarcode,
  Plus,
  Minus,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CATALOG_PRODUCTS, formatCurrency, formatWeight } from '../data/products';
import { UI_STRINGS } from '../data/i18n';

export default function ProductList({
  items,
  language,
  scannerActive,
  lastScannedId,
  onScanProduct,
  onIncrementItem,
  onRequestCancelItem,
}) {
  const [scanMultiplier, setScanMultiplier] = useState(1);
  const [scannerExpanded, setScannerExpanded] = useState(true);

  const t = UI_STRINGS[language] || UI_STRINGS['pt-BR'];
  const totalUnits = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <section className="clean-card bag-card" aria-labelledby="bag-heading">
      {/* Cabeçalho limpo da sacola */}
      <div className="bag-card__header">
        <div className="bag-card__title-group">
          <h2 id="bag-heading" className="clean-section-title">
            {t.bagTitle}
          </h2>
          {totalUnits > 0 && (
            <span className="clean-count-badge">
              {totalUnits} {totalUnits === 1 ? 'item' : 'itens'}
            </span>
          )}
        </div>

        <button
          type="button"
          className="btn-scanner-toggle"
          onClick={() => setScannerExpanded((v) => !v)}
          aria-expanded={scannerExpanded}
        >
          <ScanBarcode size={17} strokeWidth={1.8} />
          <span>{t.scannerLabel}</span>
          {scannerExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {/* Estado Vazio Amigável e Limpo */}
      {items.length === 0 ? (
        <div className="clean-empty-state">
          <div
            className={`clean-empty-state__icon ${scannerActive ? 'is-scanning' : ''}`}
            aria-hidden="true"
          >
            <ScanBarcode size={36} strokeWidth={1.5} />
          </div>
          <h3 className="clean-empty-state__title">{t.emptyTitle}</h3>
          <p className="clean-empty-state__desc">{t.emptySubtitle}</p>
        </div>
      ) : (
        /* Lista de Itens Espaçada (sem caixas dentro de caixas) */
        <div className="clean-items-list" role="list">
          {items.map((item) => {
            const isJustScanned = lastScannedId === item.instanceId;
            const subtotal = item.price * item.quantity;
            const totalWeight = item.weightKg * item.quantity;

            return (
              <div
                key={item.instanceId}
                role="listitem"
                className={`clean-item-row ${isJustScanned ? 'is-just-scanned' : ''}`}
              >
                {/* Ícone / Foto minimalista do produto */}
                <div className="clean-item-row__thumb" aria-hidden="true">
                  <span>{item.emoji}</span>
                </div>

                {/* Nome em destaque + metadados secundários discretos */}
                <div className="clean-item-row__info">
                  <div className="clean-item-row__name-line">
                    <span className="clean-item-row__name">{item.name}</span>
                  </div>
                  <div className="clean-item-row__meta">
                    <span>Cód. {item.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatCurrency(item.price)} / un.</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatWeight(totalWeight)}</span>
                  </div>
                </div>

                {/* Controles suaves de quantidade (+/-) */}
                <div
                  className="clean-qty-stepper"
                  role="group"
                  aria-label={`Quantidade de ${item.shortName}`}
                >
                  <button
                    type="button"
                    className="clean-qty-stepper__btn btn-stepper--minus"
                    onClick={() => onRequestCancelItem(item, 'OptionA', 1)}
                    title="Remover 1 unidade (com confirmação)"
                    aria-label={`Remover 1 unidade de ${item.name}`}
                  >
                    <Minus size={16} strokeWidth={2} />
                  </button>
                  <span className="clean-qty-stepper__value">{item.quantity}</span>
                  <button
                    type="button"
                    className="clean-qty-stepper__btn btn-stepper--plus"
                    onClick={() => onIncrementItem(item)}
                    title="Adicionar mais 1 unidade"
                    aria-label={`Adicionar mais 1 unidade de ${item.name}`}
                  >
                    <Plus size={16} strokeWidth={2} />
                  </button>
                </div>

                {/* Preço total da linha */}
                <div className="clean-item-row__price">
                  {formatCurrency(subtotal)}
                </div>

                {/* Botão de lixeira discreto (Opção A de cancelamento) */}
                <button
                  type="button"
                  className="btn-trash-discreet"
                  onClick={() => onRequestCancelItem(item, 'OptionA', item.quantity)}
                  title="Remover produto ou escolher quantidade a cancelar"
                  aria-label={`Remover ${item.name}`}
                >
                  <Trash2 size={18} strokeWidth={1.8} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Barra Minimalista de Leitura / Adição de Produtos (integrada na base com respiro) */}
      {(scannerExpanded || items.length === 0) && (
        <div className={`clean-scanner-bar ${scannerActive ? 'is-flashing' : ''}`}>
          <div className="clean-scanner-bar__top">
            <div className="clean-scanner-bar__label">
              <span className="scanner-dot" aria-hidden="true" />
              <span>Toque em um produto para simular o leitor de código de barras</span>
            </div>

            <div
              className="clean-multiplier-group"
              role="group"
              aria-label="Unidades adicionadas por leitura"
            >
              {[1, 2, 3].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  className={`clean-multiplier-chip ${
                    scanMultiplier === qty ? 'is-selected' : ''
                  }`}
                  onClick={() => setScanMultiplier(qty)}
                >
                  +{qty} un.
                </button>
              ))}
            </div>
          </div>

          <div
            className="clean-catalog-strip"
            role="group"
            aria-label="Produtos de demonstração para passar no leitor"
          >
            {CATALOG_PRODUCTS.map((product) => (
              <button
                key={product.id}
                type="button"
                className="clean-catalog-pill"
                onClick={() => onScanProduct(product, scanMultiplier)}
              >
                <span className="clean-catalog-pill__emoji" aria-hidden="true">
                  {product.emoji}
                </span>
                <span className="clean-catalog-pill__text">
                  <span className="clean-catalog-pill__name">{product.shortName}</span>
                  <span className="clean-catalog-pill__meta">
                    {formatCurrency(product.price)} · {formatWeight(product.weightKg)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
