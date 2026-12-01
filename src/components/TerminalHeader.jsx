import React, { useState, useRef, useEffect } from 'react';
import {
  Store,
  Accessibility,
  Globe,
  HelpCircle,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  RotateCcw,
  PlayCircle,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  Check,
} from 'lucide-react';
import { UI_STRINGS } from '../data/i18n';

export default function TerminalHeader({
  terminalStatus,
  language,
  onChangeLanguage,
  largeFont,
  onToggleLargeFont,
  highContrast,
  onToggleHighContrast,
  soundEnabled,
  onToggleSound,
  onRequestAssistance,
  onResetDemo,
  onStartEmpty,
  onTriggerWeightAlert,
  onTriggerSecurityBlock,
  onOpenGuide,
}) {
  const [openMenu, setOpenMenu] = useState(null); // 'a11y' | 'lang' | 'sim' | null
  const menuRef = useRef(null);

  const t = UI_STRINGS[language] || UI_STRINGS['pt-BR'];

  useEffect(() => {
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  return (
    <header className="clean-header">
      <div className="clean-header__inner">
        {/* Logotipo Discreto à Esquerda */}
        <div className="clean-brand">
          <div className="clean-brand__mark" aria-hidden="true">
            <Store size={18} strokeWidth={2} />
          </div>
          <div className="clean-brand__text">
            <span className="clean-brand__name">Supermercado Horizonte</span>
            <span className="clean-brand__divider" aria-hidden="true">
              •
            </span>
            <span className="clean-brand__lane">{t.terminalLabel}</span>
          </div>

          {terminalStatus !== 'normal' && (
            <span
              className={`clean-status-pill ${
                terminalStatus === 'assistance_needed'
                  ? 'clean-status-pill--alert'
                  : 'clean-status-pill--pending'
              }`}
              role="status"
            >
              <span className="clean-status-pill__dot" />
              {terminalStatus === 'assistance_needed'
                ? 'Aguardando atendente'
                : 'Devolução na bandeja pendente'}
            </span>
          )}
        </div>

        {/* Ações Minimalistas à Direita: Simulador IHC discreto, Acessibilidade, Idioma e Ajuda */}
        <div className="clean-header__actions" ref={menuRef}>
          {/* Menu Discreto de Cenários IHC (para demonstração acadêmica sem poluir o PDV) */}
          <div className="clean-popover-anchor">
            <button
              type="button"
              className={`btn-header-icon ${openMenu === 'sim' ? 'is-active' : ''}`}
              onClick={() => toggleMenu('sim')}
              aria-expanded={openMenu === 'sim'}
              aria-label="Cenários de simulação IHC"
              title="Cenários de simulação IHC"
            >
              <SlidersHorizontal size={19} strokeWidth={1.8} />
            </button>

            {openMenu === 'sim' && (
              <div className="clean-popover" role="menu">
                <div className="clean-popover__label">Demonstração & IHC</div>
                <button
                  type="button"
                  className="clean-popover__item"
                  onClick={() => {
                    onOpenGuide();
                    setOpenMenu(null);
                  }}
                >
                  <Sparkles size={16} />
                  <span>Roteiro de avaliação IHC</span>
                </button>
                <button
                  type="button"
                  className="clean-popover__item"
                  onClick={() => {
                    onResetDemo();
                    setOpenMenu(null);
                  }}
                >
                  <RotateCcw size={16} />
                  <span>Restaurar compra exemplo</span>
                </button>
                <button
                  type="button"
                  className="clean-popover__item"
                  onClick={() => {
                    onStartEmpty();
                    setOpenMenu(null);
                  }}
                >
                  <PlayCircle size={16} />
                  <span>Iniciar sacola vazia</span>
                </button>
                <div className="clean-popover__sep" />
                <button
                  type="button"
                  className="clean-popover__item"
                  onClick={() => {
                    onTriggerWeightAlert();
                    setOpenMenu(null);
                  }}
                >
                  <AlertTriangle size={16} />
                  <span>Simular divergência de peso</span>
                </button>
                <button
                  type="button"
                  className="clean-popover__item"
                  onClick={() => {
                    onTriggerSecurityBlock();
                    setOpenMenu(null);
                  }}
                >
                  <ShieldAlert size={16} />
                  <span>Simular bloqueio de segurança</span>
                </button>
              </div>
            )}
          </div>

          {/* Acessibilidade (Contraste / Fonte / Som) */}
          <div className="clean-popover-anchor">
            <button
              type="button"
              className={`btn-header-icon ${
                openMenu === 'a11y' || largeFont || highContrast ? 'is-active' : ''
              }`}
              onClick={() => toggleMenu('a11y')}
              aria-expanded={openMenu === 'a11y'}
              aria-label="Acessibilidade: contraste, tamanho da fonte e áudio"
              title="Acessibilidade"
            >
              <Accessibility size={20} strokeWidth={1.8} />
            </button>

            {openMenu === 'a11y' && (
              <div className="clean-popover" role="menu">
                <div className="clean-popover__label">Acessibilidade</div>
                <button
                  type="button"
                  className="clean-popover__item clean-popover__item--check"
                  onClick={onToggleLargeFont}
                >
                  <span>Fonte ampliada (A+)</span>
                  {largeFont && <Check size={16} />}
                </button>
                <button
                  type="button"
                  className="clean-popover__item clean-popover__item--check"
                  onClick={onToggleHighContrast}
                >
                  <span>Alto contraste</span>
                  {highContrast && <Check size={16} />}
                </button>
                <button
                  type="button"
                  className="clean-popover__item clean-popover__item--check"
                  onClick={onToggleSound}
                >
                  <span className="inline-icon-label">
                    {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                    Sons do leitor óptico
                  </span>
                  {soundEnabled && <Check size={16} />}
                </button>
              </div>
            )}
          </div>

          {/* Idioma */}
          <div className="clean-popover-anchor">
            <button
              type="button"
              className={`btn-header-ghost ${openMenu === 'lang' ? 'is-active' : ''}`}
              onClick={() => toggleMenu('lang')}
              aria-expanded={openMenu === 'lang'}
              aria-label="Selecionar idioma"
              title="Idioma"
            >
              <Globe size={18} strokeWidth={1.8} />
              <span>{t.langCode}</span>
            </button>

            {openMenu === 'lang' && (
              <div className="clean-popover clean-popover--narrow" role="menu">
                <div className="clean-popover__label">Idioma</div>
                {Object.entries(UI_STRINGS).map(([key, val]) => (
                  <button
                    key={key}
                    type="button"
                    className="clean-popover__item clean-popover__item--check"
                    onClick={() => {
                      onChangeLanguage(key);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{val.langName}</span>
                    {language === key && <Check size={16} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Ajuda / Chamar Atendente */}
          <button
            type="button"
            className="btn-header-ghost btn-header-ghost--assist"
            onClick={onRequestAssistance}
          >
            <HelpCircle size={18} strokeWidth={1.8} />
            <span>{t.helpBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
