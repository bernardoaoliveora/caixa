import React, { useState } from 'react';
import TerminalHeader from './components/TerminalHeader';
import ProductList from './components/ProductList';
import CheckoutSummary, { BAG_UNIT_PRICE } from './components/CheckoutSummary';
import PhysicalZones from './components/PhysicalZones';
import {
  CancelSelectionModal,
  CancelConfirmationModal,
  CancelSuccessModal,
} from './components/CancelModals';
import {
  CpfModal,
  AssistanceModal,
  PaymentModal,
  DemoGuideModal,
} from './components/ExceptionAndPaymentModals';
import { INITIAL_CART_ITEMS } from './data/products';
import { soundFX } from './utils/sound';

function getCurrentTimeStr() {
  const now = new Date();
  return now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function App() {
  // Produtos ativos na sacola
  const [cartItems, setCartItems] = useState(INITIAL_CART_ITEMS);
  // Histórico de produtos cancelados (sem cobrança)
  const [canceledHistory, setCanceledHistory] = useState([]);
  // Itens depositados fisicamente na bandeja de cancelados
  const [canceledTrayItems, setCanceledTrayItems] = useState([]);
  // Item aguardando devolução física na bandeja de cancelados
  const [pendingTrayItem, setPendingTrayItem] = useState(null);

  // Opções complementares de PDV: Sacolas retornáveis e CPF na nota
  const [bagCount, setBagCount] = useState(0);
  const [cpf, setCpf] = useState('');
  const [isCpfModalOpen, setIsCpfModalOpen] = useState(false);

  // Acessibilidade, Idioma e Som
  const [language, setLanguage] = useState('pt-BR');
  const [largeFont, setLargeFont] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Modais de cancelamento (apenas um ativo por vez para transição limpa)
  const [isFixedCancelModalOpen, setIsFixedCancelModalOpen] = useState(false);
  const [confirmationTarget, setConfirmationTarget] = useState(null);
  const [justCanceledItem, setJustCanceledItem] = useState(null);

  // Avisos sutis e estado do leitor óptico
  const [emptyCancelFeedback, setEmptyCancelFeedback] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);
  const [lastScannedId, setLastScannedId] = useState(null);

  // Exceções, pagamento e guia IHC
  const [activeException, setActiveException] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);

  const itemsTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalAmount = itemsTotal + bagCount * BAG_UNIT_PRICE;

  const isAnyModalOpen = Boolean(
    isFixedCancelModalOpen ||
      confirmationTarget ||
      justCanceledItem ||
      activeException ||
      isPaymentModalOpen ||
      isGuideModalOpen ||
      isCpfModalOpen
  );

  const terminalStatus = activeException
    ? 'assistance_needed'
    : pendingTrayItem
    ? 'awaiting_tray'
    : 'normal';

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundFX.enabled = next;
  };

  // Leitura / adição de produto pelo scanner simulado
  const handleScanProduct = (catalogProduct, quantityToAdd = 1) => {
    soundFX.playScanBeep();
    setScannerActive(true);
    setEmptyCancelFeedback(false);

    setTimeout(() => {
      setScannerActive(false);
    }, 360);

    setCartItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.productId === catalogProduct.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        const existing = updated[existingIndex];
        updated[existingIndex] = {
          ...existing,
          quantity: existing.quantity + quantityToAdd,
        };
        setLastScannedId(existing.instanceId);
        return updated;
      }

      const newInstanceId = `item-${Date.now()}`;
      setLastScannedId(newInstanceId);
      return [
        ...prev,
        {
          instanceId: newInstanceId,
          productId: catalogProduct.id,
          code: catalogProduct.code,
          name: catalogProduct.name,
          shortName: catalogProduct.shortName,
          category: catalogProduct.category,
          price: catalogProduct.price,
          quantity: quantityToAdd,
          weightKg: catalogProduct.weightKg,
          emoji: catalogProduct.emoji,
          registeredAt: getCurrentTimeStr(),
        },
      ];
    });
  };

  // Botão '+' suave na linha do item
  const handleIncrementItem = (cartItem) => {
    soundFX.playScanBeep();
    setCartItems((prev) =>
      prev.map((i) =>
        i.instanceId === cartItem.instanceId ? { ...i, quantity: i.quantity + 1 } : i
      )
    );
  };

  // Opção B: Botão "Cancelar produto" no painel direito
  const handleOpenFixedCancelModal = () => {
    if (cartItems.length === 0) {
      soundFX.playAlert();
      setEmptyCancelFeedback(true);
      return;
    }
    setEmptyCancelFeedback(false);
    setIsFixedCancelModalOpen(true);
  };

  // Iniciar etapa de confirmação (Opção A ou Opção B)
  const handleRequestCancelItem = (item, method, initialCancelQty = null) => {
    setIsFixedCancelModalOpen(false);
    setConfirmationTarget({
      item,
      method,
      initialCancelQty: initialCancelQty || item.quantity,
    });
  };

  // Voltar antes da confirmação
  const handleBackFromConfirmation = () => {
    if (!confirmationTarget) return;
    const previousMethod = confirmationTarget.method;
    setConfirmationTarget(null);
    if (previousMethod === 'OptionB' && cartItems.length > 0) {
      setIsFixedCancelModalOpen(true);
    }
  };

  // Confirmar cancelamento parcial ou total
  const handleConfirmCancel = (itemToCancel, method, quantityToCancel = itemToCancel.quantity) => {
    soundFX.playCancelSuccess();

    const safeQtyToCancel = Math.max(
      1,
      Math.min(itemToCancel.quantity, Number(quantityToCancel) || itemToCancel.quantity)
    );
    const isFullRemoval = safeQtyToCancel >= itemToCancel.quantity;

    setCartItems((prev) => {
      if (isFullRemoval) {
        return prev.filter((i) => i.instanceId !== itemToCancel.instanceId);
      }
      return prev.map((i) =>
        i.instanceId === itemToCancel.instanceId
          ? { ...i, quantity: i.quantity - safeQtyToCancel }
          : i
      );
    });

    const canceledRecord = {
      ...itemToCancel,
      quantity: safeQtyToCancel,
      cancelId: `cancel-${Date.now()}`,
      canceledAt: getCurrentTimeStr(),
      methodLabel: method === 'OptionA' ? 'Via sacola' : 'Via botão cancelar',
    };

    setCanceledHistory((prev) => [canceledRecord, ...prev]);
    setPendingTrayItem(canceledRecord);
    setConfirmationTarget(null);
    setJustCanceledItem(canceledRecord);
  };

  // Simular depósito físico na Bandeja de Produtos Cancelados
  const handlePlaceInTrayAndContinue = (canceledRecord) => {
    const target = canceledRecord || pendingTrayItem;
    if (target) {
      setCanceledTrayItems((prev) => {
        if (prev.some((i) => i.cancelId === target.cancelId)) return prev;
        return [target, ...prev];
      });
    }
    setPendingTrayItem(null);
    setJustCanceledItem(null);
  };

  // Exceções assistidas por funcionário
  const handleSimulateForgotTray = (canceledRecord) => {
    soundFX.playAlert();
    setJustCanceledItem(null);
    setActiveException({
      type: 'weight_discrepancy',
      title: 'Divergência de peso na balança',
      reason: `${
        canceledRecord ? `${canceledRecord.quantity}x ${canceledRecord.shortName}` : 'Item removido'
      } ainda consta na sacola`,
      description:
        'Para prosseguir, retire o produto cancelado da sacola e coloque-o na Bandeja de Cancelados, ou aguarde o atendente.',
    });
  };

  const handleTriggerWeightAlert = () => {
    soundFX.playAlert();
    setActiveException({
      type: 'weight_discrepancy',
      title: 'Conferência de peso necessária',
      reason: 'Peso na área de ensacamento diferente do esperado',
      description:
        'Verifique se todos os itens lidos estão na área de ensacamento e se itens cancelados foram movidos para a bandeja ao lado.',
    });
  };

  const handleTriggerSecurityBlock = () => {
    soundFX.playAlert();
    setActiveException({
      type: 'security_block',
      title: 'Validação rápida do atendente',
      reason: 'Limite preventivo de cancelamentos autônomos atingido',
      description:
        'Um atendente já foi chamado para validar os itens da Bandeja de Cancelados e liberar o terminal.',
    });
  };

  const handleRequestAssistance = () => {
    soundFX.playAlert();
    setActiveException({
      type: 'attendant_requested',
      title: 'Atendente solicitado',
      reason: 'Chamado iniciado pelo cliente no Caixa 04',
      description:
        'A luz de auxílio deste terminal foi acesa. Um colaborador chegará em instantes.',
    });
  };

  const handleResolveException = () => {
    if (pendingTrayItem) {
      setCanceledTrayItems((prev) => {
        if (prev.some((i) => i.cancelId === pendingTrayItem.cancelId)) return prev;
        return [pendingTrayItem, ...prev];
      });
      setPendingTrayItem(null);
    }
    setActiveException(null);
  };

  const handleResetDemo = () => {
    setCartItems(INITIAL_CART_ITEMS);
    setCanceledHistory([]);
    setCanceledTrayItems([]);
    setPendingTrayItem(null);
    setBagCount(0);
    setCpf('');
    setConfirmationTarget(null);
    setJustCanceledItem(null);
    setActiveException(null);
    setEmptyCancelFeedback(false);
    setIsPaymentModalOpen(false);
  };

  const handleStartEmpty = () => {
    setCartItems([]);
    setCanceledHistory([]);
    setCanceledTrayItems([]);
    setPendingTrayItem(null);
    setBagCount(0);
    setCpf('');
    setConfirmationTarget(null);
    setJustCanceledItem(null);
    setActiveException(null);
    setEmptyCancelFeedback(false);
    setIsPaymentModalOpen(false);
  };

  const shellClasses = [
    'pos-app',
    largeFont ? 'pos-app--large-font' : '',
    highContrast ? 'pos-app--high-contrast' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={shellClasses}>
      {/* Cabeçalho Minimalista (altura máxima 64px) */}
      <TerminalHeader
        terminalStatus={terminalStatus}
        language={language}
        onChangeLanguage={setLanguage}
        largeFont={largeFont}
        onToggleLargeFont={() => setLargeFont((v) => !v)}
        highContrast={highContrast}
        onToggleHighContrast={() => setHighContrast((v) => !v)}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onRequestAssistance={handleRequestAssistance}
        onResetDemo={handleResetDemo}
        onStartEmpty={handleStartEmpty}
        onTriggerWeightAlert={handleTriggerWeightAlert}
        onTriggerSecurityBlock={handleTriggerSecurityBlock}
        onOpenGuide={() => setIsGuideModalOpen(true)}
      />

      {/* Grid Assimétrico de 2 Colunas (65% Esquerda / 35% Direita) com bastante respiro */}
      <main className="pos-workspace">
        <div className="pos-workspace__left">
          <ProductList
            items={cartItems}
            language={language}
            scannerActive={scannerActive}
            lastScannedId={lastScannedId}
            onScanProduct={handleScanProduct}
            onIncrementItem={handleIncrementItem}
            onRequestCancelItem={handleRequestCancelItem}
          />

          <PhysicalZones
            cartItems={cartItems}
            canceledTrayItems={canceledTrayItems}
            canceledHistory={canceledHistory}
            pendingTrayItem={pendingTrayItem}
            isModalOpen={isAnyModalOpen}
            language={language}
            onConfirmPlaceInTray={handlePlaceInTrayAndContinue}
          />
        </div>

        <CheckoutSummary
          items={cartItems}
          canceledItems={canceledHistory}
          bagCount={bagCount}
          onChangeBagCount={setBagCount}
          cpf={cpf}
          onOpenCpfModal={() => setIsCpfModalOpen(true)}
          onClearCpf={() => setCpf('')}
          language={language}
          onOpenFixedCancelModal={handleOpenFixedCancelModal}
          onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
          onRequestAssistance={handleRequestAssistance}
          emptyCancelFeedback={emptyCancelFeedback}
        />
      </main>

      {/* Modais Minimalistas */}
      <CancelSelectionModal
        isOpen={isFixedCancelModalOpen}
        items={cartItems}
        onClose={() => setIsFixedCancelModalOpen(false)}
        onSelectProductToCancel={handleRequestCancelItem}
      />

      <CancelConfirmationModal
        item={confirmationTarget?.item || null}
        method={confirmationTarget?.method || 'OptionA'}
        currentTotal={totalAmount}
        initialCancelQty={confirmationTarget?.initialCancelQty}
        onBack={handleBackFromConfirmation}
        onConfirmCancel={handleConfirmCancel}
      />

      <CancelSuccessModal
        canceledItem={justCanceledItem}
        newTotal={totalAmount}
        onPlaceInTrayAndContinue={handlePlaceInTrayAndContinue}
        onSimulateForgotTray={handleSimulateForgotTray}
      />

      <CpfModal
        isOpen={isCpfModalOpen}
        initialCpf={cpf}
        onClose={() => setIsCpfModalOpen(false)}
        onSaveCpf={setCpf}
      />

      <AssistanceModal
        exception={activeException}
        onResolveByEmployee={handleResolveException}
      />

      <PaymentModal
        isOpen={isPaymentModalOpen}
        items={cartItems}
        canceledItems={canceledHistory}
        bagCount={bagCount}
        cpf={cpf}
        onClose={() => setIsPaymentModalOpen(false)}
        onFinishAndReset={handleResetDemo}
      />

      <DemoGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
        onStartEmpty={handleStartEmpty}
        onRestoreDemo={handleResetDemo}
      />
    </div>
  );
}
