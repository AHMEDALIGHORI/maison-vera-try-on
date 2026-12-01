import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { BAGS as DEFAULT_BAGS, STUDIO_THEMES } from './data/bags';
import { soundEngine } from './utils/sound';
import { exportLookCard } from './utils/exportLookCard';
import Header from './components/Header';
import TryOnHero from './components/TryOnHero';
import BottomSections from './components/BottomSections';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import StylistModal from './components/StylistModal';
import AppointmentModal from './components/AppointmentModal';
import PassportModal from './components/PassportModal';
import Bag360Modal from './components/Bag360Modal';
import ShortcutsModal from './components/ShortcutsModal';

export default function App() {
  const [bags, setBags] = useState(DEFAULT_BAGS);
  const [hasVideo, setHasVideo] = useState(false);
  const [activeBagIndex, setActiveBagIndex] = useState(0);
  const [currency, setCurrency] = useState('INR');
  const [studioTheme, setStudioTheme] = useState('gallery');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [hardwareFinish, setHardwareFinish] = useState('18k Gold');

  // Shader / Playback controls lifted for global keyboard shortcuts
  const [slowMotion, setSlowMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('slow');
  });
  const [autoPlay, setAutoPlay] = useState(true);
  const [replaySignal, setReplaySignal] = useState(0);

  // Split-Screen Compare state
  const [compareMode, setCompareMode] = useState(false);
  const [compareBagIndex, setCompareBagIndex] = useState(1);

  // Cart & Monogram state
  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const [monogramText, setMonogramText] = useState('A.V');
  const [monogramFoil, setMonogramFoil] = useState('Gold');

  // Modals
  const [stylistOpen, setStylistOpen] = useState(false);
  const [appointmentOpen, setAppointmentOpen] = useState(false);
  const [passportBagIdx, setPassportBagIdx] = useState(null);
  const [spinBagIdx, setSpinBagIdx] = useState(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // Asset preloading state
  const [loadedImages] = useState(() => new Map());
  const [loadProgress, setLoadProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  useEffect(() => {
    fetch('/assets/manifest.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.hasVideo) setHasVideo(true);
        if (data.hotspots) {
          setBags((prev) =>
            prev.map((b) =>
              data.hotspots[b.id] ? { ...b, hotspot: data.hotspots[b.id] } : b
            )
          );
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const urls = [
      '/assets/model.webp',
      ...DEFAULT_BAGS.map((b) => b.modelImage),
      ...DEFAULT_BAGS.map((b) => b.productImage),
    ];

    let done = 0;
    let cancelled = false;

    const finishOne = () => {
      done += 1;
      if (cancelled) return;
      setLoadProgress((done / urls.length) * 100);
      if (done >= urls.length) {
        setTimeout(() => {
          if (!cancelled) setIsReady(true);
        }, 420);
      }
    };

    urls.forEach((url) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        loadedImages.set(url, img);
        finishOne();
      };
      img.onerror = () => finishOne();
      img.src = url;
    });

    const safety = setTimeout(() => {
      if (!cancelled) {
        setLoadProgress(100);
        setIsReady(true);
      }
    }, 3500);

    return () => {
      cancelled = true;
      clearTimeout(safety);
    };
  }, [loadedImages]);

  const studioThemeObj = useMemo(
    () => STUDIO_THEMES[studioTheme] || STUDIO_THEMES.gallery,
    [studioTheme]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg', studioThemeObj.bg);
    root.style.setProperty('--surface', studioThemeObj.surface);
    root.style.setProperty('--ink', studioThemeObj.ink);
    root.style.setProperty('--muted', studioThemeObj.muted);
    root.style.setProperty('--border', studioThemeObj.border);
    root.dataset.theme = studioTheme;
  }, [studioThemeObj, studioTheme]);

  // Global Keyboard Shortcuts (←, →, Space, S, C, R, B, P, A, ?, Esc)
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        setCartOpen(false);
        setStylistOpen(false);
        setAppointmentOpen(false);
        setPassportBagIdx(null);
        setSpinBagIdx(null);
        setShortcutsOpen(false);
        return;
      }
      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((o) => !o);
      } else if (e.key === 'ArrowRight') {
        setAutoPlay(false);
        soundEngine.playClick();
        setActiveBagIndex((prev) => (prev + 1) % bags.length);
      } else if (e.key === 'ArrowLeft') {
        setAutoPlay(false);
        soundEngine.playClick();
        setActiveBagIndex((prev) => (prev - 1 + bags.length) % bags.length);
      } else if (e.key === ' ') {
        e.preventDefault();
        setAutoPlay((a) => !a);
      } else if (e.key.toLowerCase() === 's') {
        setSlowMotion((s) => !s);
      } else if (e.key.toLowerCase() === 'c') {
        setCompareMode((m) => {
          const next = !m;
          if (next && compareBagIndex === activeBagIndex) {
            setCompareBagIndex((activeBagIndex + 1) % bags.length);
          }
          return next;
        });
      } else if (e.key.toLowerCase() === 'r') {
        setReplaySignal((n) => n + 1);
      } else if (e.key.toLowerCase() === 'b') {
        setCartOpen((o) => !o);
      } else if (e.key.toLowerCase() === 'p') {
        setPassportBagIdx((idx) => (idx === null ? activeBagIndex : null));
      } else if (e.key.toLowerCase() === 'a') {
        setAppointmentOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bags.length, activeBagIndex, compareBagIndex]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
  };

  const handleAddToCart = useCallback((bag) => {
    soundEngine.playCartChime();
    setCartItems((prev) => {
      const existing = prev.find((it) => it.bag.id === bag.id);
      if (existing) {
        return prev.map((it) => (it.bag.id === bag.id ? { ...it, qty: it.qty + 1 } : it));
      }
      return [...prev, { bag, qty: 1 }];
    });
    setCartBump(true);
    setTimeout(() => setCartBump(false), 450);
  }, []);

  const handleUpdateQty = (bagId, nextQty) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((it) => it.bag.id !== bagId));
    } else {
      setCartItems((prev) =>
        prev.map((it) => (it.bag.id === bagId ? { ...it, qty: nextQty } : it))
      );
    }
  };

  const handleRemoveCart = (bagId) => {
    setCartItems((prev) => prev.filter((it) => it.bag.id !== bagId));
  };

  const handleTryOnHero = (idx) => {
    setCompareMode(false);
    setActiveBagIndex(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompareOnHero = (idx) => {
    setCompareBagIndex(idx === activeBagIndex ? (idx + 1) % bags.length : idx);
    setCompareMode(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportLookCard = async (bag) => {
    await exportLookCard({
      bag,
      currency,
      monogramText,
      monogramFoil,
      hardwareFinish,
    });
  };

  const cartCount = cartItems.reduce((acc, it) => acc + it.qty, 0);

  return (
    <div id="top" className="app-shell">
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        studioTheme={studioTheme}
        onStudioThemeChange={(t) => {
          soundEngine.playClick();
          setStudioTheme(t);
        }}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        cartCount={cartCount}
        cartBump={cartBump}
        onOpenCart={() => setCartOpen(true)}
        onOpenStylist={() => setStylistOpen(true)}
        onOpenAppointment={() => setAppointmentOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        isReady={isReady}
      />

      <main>
        <TryOnHero
          bags={bags}
          activeBagIndex={activeBagIndex}
          onSelectBagIndex={setActiveBagIndex}
          currency={currency}
          studioTheme={studioTheme}
          studioThemeObj={studioThemeObj}
          onAddToCart={handleAddToCart}
          onJumpToCapacity={() =>
            document.getElementById('capacity')?.scrollIntoView({ behavior: 'smooth' })
          }
          onOpen360={() => setSpinBagIdx(activeBagIndex)}
          onOpenPassport={() => setPassportBagIdx(activeBagIndex)}
          onExportLookCard={handleExportLookCard}
          hardwareFinish={hardwareFinish}
          onChangeHardwareFinish={setHardwareFinish}
          loadedImages={loadedImages}
          loadProgress={loadProgress}
          isReady={isReady}
          reducedMotion={reducedMotion}
          compareMode={compareMode}
          onToggleCompareMode={() => {
            setCompareMode((m) => {
              const next = !m;
              if (next && compareBagIndex === activeBagIndex) {
                setCompareBagIndex((activeBagIndex + 1) % bags.length);
              }
              return next;
            });
          }}
          compareBagIndex={compareBagIndex}
          onSetCompareBagIndex={setCompareBagIndex}
          slowMotion={slowMotion}
          onToggleSlowMotion={() => setSlowMotion((s) => !s)}
          autoPlay={autoPlay}
          onSetAutoPlay={setAutoPlay}
          replaySignal={replaySignal}
        />

        <BottomSections
          bags={bags}
          activeBagIndex={activeBagIndex}
          currency={currency}
          hasVideo={hasVideo}
          onTryOnHero={handleTryOnHero}
          onCompareOnHero={handleCompareOnHero}
          onAddToCart={handleAddToCart}
          onOpenStylist={() => setStylistOpen(true)}
          onOpenAppointment={() => setAppointmentOpen(true)}
          onOpenPassportForBag={(idx) => setPassportBagIdx(idx)}
          onOpen360ForBag={(idx) => setSpinBagIdx(idx)}
          monogramText={monogramText}
          onChangeMonogram={setMonogramText}
          monogramFoil={monogramFoil}
          onChangeMonogramFoil={setMonogramFoil}
        />
      </main>

      <Footer
        currency={currency}
        onCurrencyChange={setCurrency}
        onOpenAppointment={() => setAppointmentOpen(true)}
        onOpenPassport={() => setPassportBagIdx(activeBagIndex)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        currency={currency}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCart}
        monogramText={monogramText}
        onChangeMonogram={setMonogramText}
        monogramFoil={monogramFoil}
        onChangeMonogramFoil={setMonogramFoil}
        onClearCart={() => setCartItems([])}
      />

      <StylistModal
        isOpen={stylistOpen}
        onClose={() => setStylistOpen(false)}
        bags={bags}
        currency={currency}
        onTryBag={handleTryOnHero}
      />

      <AppointmentModal
        isOpen={appointmentOpen}
        onClose={() => setAppointmentOpen(false)}
        bags={bags}
        activeBagIndex={activeBagIndex}
      />

      <PassportModal
        isOpen={passportBagIdx !== null}
        onClose={() => setPassportBagIdx(null)}
        bag={passportBagIdx !== null ? bags[passportBagIdx] : null}
        hardwareFinish={hardwareFinish}
      />

      <Bag360Modal
        isOpen={spinBagIdx !== null}
        onClose={() => setSpinBagIdx(null)}
        bag={spinBagIdx !== null ? bags[spinBagIdx] : null}
        currency={currency}
        hardwareFinish={hardwareFinish}
      />

      <ShortcutsModal isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
