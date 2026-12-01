import React from 'react';
import {
  ShoppingBag,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Calendar,
  Keyboard,
} from 'lucide-react';
import { CURRENCIES, STUDIO_THEMES } from '../data/bags';

export default function Header({
  currency,
  onCurrencyChange,
  studioTheme,
  onStudioThemeChange,
  soundEnabled,
  onToggleSound,
  cartCount,
  cartBump,
  onOpenCart,
  onOpenStylist,
  onOpenAppointment,
  onOpenShortcuts,
  isReady,
}) {
  const themeKeys = Object.keys(STUDIO_THEMES);

  return (
    <header className={`site-header ${isReady ? 'ready' : 'loading'}`}>
      <div className="header-left">
        <a href="#top" className="brand-mark" aria-label="Maison Véra Home">
          MAISON VÉRA<span className="brand-dot">.</span>
        </a>
        <nav className="header-nav" aria-label="Primary Navigation">
          <a href="#try-on">Try-On</a>
          <a href="#atelier-film">Atelier</a>
          <a href="#capacity">What Fits</a>
          <a href="#collection">Collection</a>
          <a href="#monogram">Monogram</a>
        </nav>
      </div>

      <div className="header-right">
        {/* Studio Lighting & Day-to-Night Backdrop Switcher */}
        <div className="studio-pills" role="group" aria-label="Studio backdrop lighting">
          {themeKeys.map((key) => {
            const t = STUDIO_THEMES[key];
            return (
              <button
                key={key}
                type="button"
                className={`studio-dot ${studioTheme === key ? 'active' : ''}`}
                onClick={() => onStudioThemeChange(key)}
                title={`Studio: ${t.name}`}
                aria-label={`Switch studio lighting to ${t.name}`}
                style={{ backgroundColor: t.bg }}
              />
            );
          })}
        </div>

        {/* Multi-Currency Switcher */}
        <select
          className="currency-select"
          value={currency}
          onChange={(e) => onCurrencyChange(e.target.value)}
          aria-label="Select currency"
        >
          {Object.entries(CURRENCIES).map(([code, cfg]) => (
            <option key={code} value={code}>
              {cfg.label}
            </option>
          ))}
        </select>

        {/* Private Boutique Appointment trigger */}
        <button
          type="button"
          className="icon-pill salon-pill"
          onClick={onOpenAppointment}
          title="Book Private Boutique Appointment (A)"
        >
          <Calendar size={13} />
          <span>Salon</span>
        </button>

        {/* Personal Stylist trigger */}
        <button
          type="button"
          className="icon-pill stylist-pill"
          onClick={onOpenStylist}
          title="Personal Stylist"
        >
          <SlidersHorizontal size={13} />
          <span>Stylist</span>
        </button>

        {/* Keyboard Shortcuts Cheat Sheet (?) */}
        <button
          type="button"
          className="icon-btn shortcut-btn"
          onClick={onOpenShortcuts}
          title="Keyboard Shortcuts (?)"
          aria-label="Open keyboard shortcuts"
        >
          <Keyboard size={14} />
        </button>

        {/* Tactile Soundscape toggle */}
        <button
          type="button"
          className={`icon-btn ${soundEnabled ? 'active' : ''}`}
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute studio audio' : 'Enable studio soundscape'}
          aria-label={soundEnabled ? 'Mute studio audio' : 'Enable studio soundscape'}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>

        {/* Shopping Bag trigger */}
        <button
          type="button"
          className={`cart-trigger ${cartBump ? 'bump' : ''}`}
          onClick={onOpenCart}
          aria-label={`Shopping bag with ${cartCount} items`}
        >
          <ShoppingBag size={15} />
          <span>Bag</span>
          <span className="cart-badge">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}
