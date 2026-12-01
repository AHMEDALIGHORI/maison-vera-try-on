import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  Gauge,
  PackageOpen,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Ruler,
  ShieldCheck,
  Check,
  Search,
} from 'lucide-react';
import RippleCanvas from './RippleCanvas';
import { formatPrice, SCAN_THEMES } from '../data/bags';
import { soundEngine } from '../utils/sound';

const CARRY_FILTERS = ['All', 'Shoulder', 'Top-Handle', 'Under-Arm', 'Crossbody', 'Elbow'];
const HARDWARE_OPTIONS = [
  { id: '18k Gold', deltaInr: 0, dot: '#DFC07A' },
  { id: 'Brushed Palladium', deltaInr: 4500, dot: '#D1D6DE' },
  { id: 'Smoked Ruthenium', deltaInr: 7000, dot: '#5B6068' },
];
const STRAP_DROPS = [
  { key: 'Short', short: 'S' },
  { key: 'Standard', short: 'M' },
  { key: 'Long', short: 'L' },
];

function formatFeetInches(cm) {
  const totalIn = Math.round(cm / 2.54);
  const ft = Math.floor(totalIn / 12);
  const inch = totalIn % 12;
  return `${ft}'${inch}"`;
}

export default function TryOnHero({
  bags,
  activeBagIndex,
  onSelectBagIndex,
  currency,
  studioTheme,
  studioThemeObj,
  onAddToCart,
  onJumpToCapacity,
  onOpen360,
  onOpenPassport,
  onExportLookCard,
  hardwareFinish,
  onChangeHardwareFinish,
  loadedImages,
  loadProgress,
  isReady,
  reducedMotion,
  compareMode,
  onToggleCompareMode,
  compareBagIndex,
  onSetCompareBagIndex,
  slowMotion,
  onToggleSlowMotion,
  autoPlay,
  onSetAutoPlay,
  replaySignal,
}) {
  const [prevModelUrl, setPrevModelUrl] = useState('/assets/model.webp');
  const [currModelUrl, setCurrModelUrl] = useState(bags[0]?.modelImage || '/assets/model.webp');
  const [activeHotspot, setActiveHotspot] = useState(bags[0]?.hotspot || { x: 0.5, y: 0.6 });
  const [transitionId, setTransitionId] = useState(1);
  const [scanThemeKey, setScanThemeKey] = useState('cobalt');

  // Split-Screen Compare Curtain X (0.08..0.92)
  const [splitX, setSplitX] = useState(0.5);
  const draggingSplitRef = useRef(false);

  // Cursor-tracked Editorial Spotlight (0..1)
  const [lightPos, setLightPos] = useState({ x: 0.5, y: 0.36 });

  // Model Height / Scale Calibration (157cm / 5'2" to 183cm / 6'0", default 173cm / 5'8")
  const [heightCm, setHeightCm] = useState(173);

  // Strap Drop preference
  const [strapDrop, setStrapDrop] = useState('Standard');

  // Scroll-Linked Editorial Reveal (0..1 scroll progress through hero)
  const [scrollProgress, setScrollProgress] = useState(0);

  // Optical Detail Loupe on "Now Wearing" card
  const [loupe, setLoupe] = useState({ active: false, x: 50, y: 50 });

  // Smart Carry-Style Filter
  const [carryFilter, setCarryFilter] = useState('All');

  const [addedFeedback, setAddedFeedback] = useState(false);
  const [exportingPoster, setExportingPoster] = useState(false);
  const idleTimerRef = useRef(null);
  const autoPlayTimerRef = useRef(null);
  const stageRef = useRef(null);
  const modelWrapRef = useRef(null);
  const cardRefs = useRef(new Map());
  const lastActiveRef = useRef(activeBagIndex);

  // Touch / Pointer swipe gesture state for diagonal belt
  const swipeRef = useRef({ active: false, startX: 0 });

  const activeBag = bags[activeBagIndex] || bags[0];
  const compareBag = bags[compareBagIndex] || bags[(activeBagIndex + 1) % bags.length];
  const scanTheme = SCAN_THEMES[scanThemeKey] || SCAN_THEMES.cobalt;
  const hwObj = HARDWARE_OPTIONS.find((h) => h.id === hardwareFinish) || HARDWARE_OPTIONS[0];
  const effectivePriceInr = activeBag.priceInr + hwObj.deltaInr;
  const nightMode = studioTheme === 'noir' ? 1.0 : studioTheme === 'twilight' ? 0.42 : 0.0;

  // Height calibration scale factor (taller user = bag looks relatively more compact, shorter user = more prominent)
  const heightScale = 1 + (173 - heightCm) * 0.0045;

  const beltSlots = useMemo(() => {
    const matching =
      carryFilter === 'All'
        ? bags
        : bags.filter((b) => b.carryStyle === carryFilter);
    const pool = matching.length > 0 ? matching : bags;
    const slots = [];
    for (let i = 0; i < 16; i++) {
      const bag = pool[i % pool.length];
      slots.push({
        slotKey: `${bag.id}-${i}`,
        bag,
        bagIndex: bags.findIndex((b) => b.id === bag.id),
      });
    }
    return slots;
  }, [bags, carryFilter]);

  const [beltCenterSlot, setBeltCenterSlot] = useState(8);

  // Scroll-Linked Editorial Reveal listener
  useEffect(() => {
    if (reducedMotion) return;
    let raf = null;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        const p = Math.max(0, Math.min(1, window.scrollY / (window.innerHeight * 0.85)));
        setScrollProgress(p);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  const registerUserInteraction = useCallback(() => {
    onSetAutoPlay(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      onSetAutoPlay(true);
    }, 9000);
  }, [onSetAutoPlay]);

  const triggerThrowAndRipple = useCallback(
    (targetBag, sourceCardEl) => {
      const startShader = () => {
        setCurrModelUrl((curr) => {
          setPrevModelUrl(curr);
          return targetBag.modelImage;
        });
        setActiveHotspot(targetBag.hotspot);
        setTransitionId((id) => id + 1);
        soundEngine.playRippleShimmer(slowMotion);
      };

      if (reducedMotion || !modelWrapRef.current || !stageRef.current) {
        startShader();
        return;
      }

      const stageRect = stageRef.current.getBoundingClientRect();
      const modelRect = modelWrapRef.current.getBoundingClientRect();
      const targetX = modelRect.left + targetBag.hotspot.x * modelRect.width;
      const targetY = modelRect.top + targetBag.hotspot.y * modelRect.height;

      const startRect = sourceCardEl
        ? sourceCardEl.getBoundingClientRect()
        : {
            left: stageRect.left + stageRect.width * 0.5 - 55,
            top: stageRect.top + stageRect.height * 0.62 - 55,
            width: 110,
            height: 110,
          };

      const startX = startRect.left + startRect.width / 2;
      const startY = startRect.top + startRect.height / 2;
      const dx = targetX - startX;
      const dy = targetY - startY;

      const flyer = document.createElement('img');
      flyer.src = targetBag.productImage;
      flyer.alt = '';
      flyer.className = 'bag-flyer';
      flyer.style.left = `${startX - 58}px`;
      flyer.style.top = `${startY - 58}px`;
      document.body.appendChild(flyer);

      const dur = slowMotion ? 2200 : 460;
      const anim = flyer.animate(
        [
          {
            transform: 'translate(0px, 0px) scale(1) rotate(0deg)',
            opacity: 0.98,
            filter: 'blur(0px)',
          },
          {
            transform: `translate(${dx * 0.48}px, ${dy * 0.48 - 115}px) scale(0.92) rotate(${dx >= 0 ? 11 : -11}deg)`,
            opacity: 1,
            filter: 'blur(0.5px)',
            offset: 0.48,
          },
          {
            transform: `translate(${dx}px, ${dy}px) scale(0.42) rotate(${dx >= 0 ? -6 : 6}deg)`,
            opacity: 0.08,
            filter: 'blur(7px)',
          },
        ],
        {
          duration: dur,
          easing: 'cubic-bezier(0.22, 0.85, 0.36, 1)',
          fill: 'forwards',
        }
      );

      anim.onfinish = () => {
        flyer.remove();
        startShader();
      };
    },
    [reducedMotion, slowMotion]
  );

  // React to bag selection changes
  useEffect(() => {
    if (!isReady) return;
    if (lastActiveRef.current === activeBagIndex) return;
    lastActiveRef.current = activeBagIndex;

    const targetBag = bags[activeBagIndex];
    if (!targetBag) return;

    let bestSlot = beltCenterSlot;
    let bestDist = Infinity;
    beltSlots.forEach((s, idx) => {
      if (s.bagIndex === activeBagIndex) {
        const d = Math.abs(idx - beltCenterSlot);
        if (d < bestDist) {
          bestDist = d;
          bestSlot = idx;
        }
      }
    });
    setBeltCenterSlot(bestSlot);
    const cardEl = cardRefs.current.get(beltSlots[bestSlot]?.slotKey);
    triggerThrowAndRipple(targetBag, cardEl);
  }, [activeBagIndex, bags, beltSlots, beltCenterSlot, isReady, triggerThrowAndRipple]);

  // Initial reveal
  const didInitialRevealRef = useRef(false);
  useEffect(() => {
    if (isReady && !didInitialRevealRef.current && bags[0]) {
      didInitialRevealRef.current = true;
      setPrevModelUrl('/assets/model.webp');
      setCurrModelUrl(bags[0].modelImage);
      setActiveHotspot(bags[0].hotspot);
      setTransitionId((id) => id + 1);
    }
  }, [isReady, bags]);

  // Replay ripple when triggered by keyboard shortcut 'R'
  useEffect(() => {
    if (replaySignal > 0 && activeBag) {
      setPrevModelUrl('/assets/model.webp');
      setCurrModelUrl(activeBag.modelImage);
      setActiveHotspot(activeBag.hotspot);
      setTransitionId((id) => id + 1);
      soundEngine.playRippleShimmer(slowMotion);
    }
  }, [replaySignal]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-play loop
  useEffect(() => {
    if (!isReady || !autoPlay || compareMode) return;
    autoPlayTimerRef.current = setInterval(() => {
      onSelectBagIndex((prev) => (prev + 1) % bags.length);
    }, slowMotion ? 11000 : 5200);
    return () => clearInterval(autoPlayTimerRef.current);
  }, [isReady, autoPlay, compareMode, bags.length, onSelectBagIndex, slowMotion]);

  const handleStagePointerMove = (e) => {
    if (draggingSplitRef.current && modelWrapRef.current) {
      const rect = modelWrapRef.current.getBoundingClientRect();
      const x = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));
      setSplitX(x);
    }
    if (modelWrapRef.current && !reducedMotion) {
      const rect = modelWrapRef.current.getBoundingClientRect();
      const lx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ly = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      setLightPos({ x: lx, y: ly });
    }
  };

  // Touch/Pointer swipe handlers on the diagonal belt
  const handleBeltPointerDown = (e) => {
    swipeRef.current = { active: true, startX: e.clientX };
  };

  const handleBeltPointerUp = (e) => {
    if (!swipeRef.current.active) return;
    swipeRef.current.active = false;
    const dx = e.clientX - swipeRef.current.startX;
    if (Math.abs(dx) > 48) {
      registerUserInteraction();
      soundEngine.playClick();
      if (dx < 0) {
        onSelectBagIndex((prev) => (prev + 1) % bags.length);
      } else {
        onSelectBagIndex((prev) => (prev - 1 + bags.length) % bags.length);
      }
    }
  };

  const handleCardClick = (slotIdx, bagIdx) => {
    registerUserInteraction();
    soundEngine.playClick();
    setBeltCenterSlot(slotIdx);
    if (bagIdx === activeBagIndex) {
      const cardEl = cardRefs.current.get(beltSlots[slotIdx]?.slotKey);
      triggerThrowAndRipple(bags[bagIdx], cardEl);
    } else {
      onSelectBagIndex(bagIdx);
    }
  };

  const handleReplayRipple = () => {
    registerUserInteraction();
    setPrevModelUrl('/assets/model.webp');
    setCurrModelUrl(activeBag.modelImage);
    setActiveHotspot(activeBag.hotspot);
    setTransitionId((id) => id + 1);
    soundEngine.playRippleShimmer(slowMotion);
  };

  const handleAdd = () => {
    onAddToCart({ ...activeBag, priceInr: effectivePriceInr, hardware: hardwareFinish });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleExportPoster = async () => {
    setExportingPoster(true);
    try {
      await onExportLookCard(activeBag);
    } finally {
      setTimeout(() => setExportingPoster(false), 800);
    }
  };

  const handleLoupeMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLoupe({ active: true, x, y });
  };

  return (
    <section
      id="try-on"
      ref={stageRef}
      className={`hero-stage ${isReady ? 'stage-ready' : 'stage-loading'}`}
      style={{ background: studioThemeObj.ambient }}
      onPointerMove={handleStagePointerMove}
      onPointerUp={() => {
        draggingSplitRef.current = false;
      }}
      onPointerLeave={() => {
        draggingSplitRef.current = false;
      }}
    >
      {/* Preloader Overlay */}
      {!isReady && (
        <div className="loader-overlay" aria-live="polite">
          <div className="loader-brand">MAISON VÉRA.</div>
          <div className="loader-ring-wrap">
            <div className="loader-ring">
              {bags.slice(0, 6).map((b, i) => (
                <div
                  key={b.id}
                  className="loader-ring-card"
                  style={{ transform: `rotateY(${i * 60}deg) translateZ(170px)` }}
                >
                  <img src={b.productImage} alt="" />
                </div>
              ))}
            </div>
          </div>
          <div className="loader-progress">
            <span className="loader-pct">{String(Math.round(loadProgress)).padStart(2, '0')}%</span>
            <span className="loader-sub">PREPARING STUDIO LOOKS &amp; WEBGL SHADER</span>
          </div>
        </div>
      )}

      {/* Magazine-Cover Headline BEHIND her head with Scroll-Linked Parallax */}
      <div
        className="hero-headline-layer"
        aria-hidden="true"
        style={{
          transform: `translate3d(0, ${scrollProgress * 44}px, 0)`,
          opacity: 1 - scrollProgress * 0.65,
        }}
      >
        <p className="hero-kicker">AUTUMN / WINTER ATELIER — VIRTUAL TRY-ON</p>
        <h1 className="hero-title">
          <span>One model.</span>
          <span className="italic-line">Every bag.</span>
        </h1>
      </div>

      {/* Shallow Diagonal Belt with Touch/Trackpad Swipe Support */}
      <div
        className="belt-layer"
        onPointerDown={handleBeltPointerDown}
        onPointerUp={handleBeltPointerUp}
        onMouseEnter={() => onSetAutoPlay(false)}
        onMouseLeave={() => {
          if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
          idleTimerRef.current = setTimeout(() => onSetAutoPlay(true), 4500);
        }}
      >
        <div
          className="belt-track"
          style={{
            transform: `translate3d(${(8 - beltCenterSlot) * 138}px, 0, 0)`,
          }}
        >
          {beltSlots.map((slot, idx) => {
            const isSelected = slot.bagIndex === activeBagIndex;
            const distFromCenter = Math.abs(idx - beltCenterSlot);
            return (
              <button
                key={slot.slotKey}
                ref={(el) => {
                  if (el) cardRefs.current.set(slot.slotKey, el);
                }}
                type="button"
                className={`belt-card ${isSelected ? 'is-active' : ''}`}
                style={{
                  opacity: Math.max(0.32, 1 - distFromCenter * 0.14),
                  transform: `scale(${isSelected ? 1.07 : Math.max(0.86, 1 - distFromCenter * 0.03)})`,
                }}
                onClick={() => handleCardClick(idx, slot.bagIndex)}
                aria-label={`Try on ${slot.bag.name}`}
              >
                <div className="belt-card-img-wrap">
                  <img src={slot.bag.productImage} alt={slot.bag.name} loading="eager" draggable={false} />
                </div>
                <span className="belt-card-tag">{slot.bag.carryStyle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom-Anchored WebGL Model Canvas with Height Scale + Scroll Reveal */}
      <div
        className="model-canvas-wrap"
        ref={modelWrapRef}
        style={{
          transform: `translate3d(0, ${scrollProgress * 22}px, 0) scale(${heightScale * (1 - scrollProgress * 0.05)})`,
          transformOrigin: 'bottom center',
        }}
      >
        <RippleCanvas
          fromUrl={compareMode ? compareBag.modelImage : prevModelUrl}
          toUrl={activeBag.modelImage}
          hotspot={activeHotspot}
          transitionId={transitionId}
          slowMotion={slowMotion}
          scanTint={scanTheme.rgb}
          ambientTint={studioThemeObj.tint}
          nightMode={nightMode}
          lightPos={lightPos}
          compareMode={compareMode}
          splitX={splitX}
          reducedMotion={reducedMotion}
          loadedImages={loadedImages}
        />

        {/* Split-Screen Compare Curtain Handle */}
        {compareMode && (
          <div
            className="compare-curtain"
            style={{ left: `${splitX * 100}%` }}
            onPointerDown={(e) => {
              e.stopPropagation();
              draggingSplitRef.current = true;
            }}
            role="slider"
            aria-label="Compare two bags slider"
            aria-valuenow={Math.round(splitX * 100)}
          >
            <div className="compare-line" />
            <div className="compare-knob">
              <ChevronLeft size={12} />
              <ChevronRight size={12} />
            </div>
            <div className="compare-label left-label">{compareBag.name}</div>
            <div className="compare-label right-label">{activeBag.name}</div>
          </div>
        )}
      </div>

      {/* Top-Left Carry-Style Filter Pills */}
      <div className="hero-filter-bar">
        {CARRY_FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className={`filter-chip ${carryFilter === f ? 'active' : ''}`}
            onClick={() => {
              registerUserInteraction();
              soundEngine.playClick();
              setCarryFilter(f);
              if (f !== 'All') {
                const matchIdx = bags.findIndex((b) => b.carryStyle === f);
                if (matchIdx >= 0) onSelectBagIndex(matchIdx);
              }
            }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Bottom-Left Editorial Buy Box + Hardware/Strap + Height Calibration + Shader Lab */}
      <aside className="buy-box">
        <div className="buy-box-meta">
          <span className="swatch-dot" style={{ backgroundColor: activeBag.colorHex }} />
          <span>{activeBag.color}</span>
          <span className="meta-sep">·</span>
          <span>{activeBag.carryStyle}</span>
        </div>

        <h2 className="buy-box-title">{activeBag.name}</h2>
        <p className="buy-box-sub">{activeBag.subtitle}</p>

        <div className="buy-box-price-row">
          <span className="buy-box-price">{formatPrice(effectivePriceInr, currency)}</span>
          <span className="buy-box-tax">
            {hwObj.deltaInr > 0 ? 'Bespoke Hardware · 5 Days' : 'In Stock · Express Courier'}
          </span>
        </div>

        {/* Real-Time Hardware Finish & Strap Drop Customizer */}
        <div className="bespoke-row">
          <div className="hw-swatches" role="group" aria-label="Hardware finish">
            {HARDWARE_OPTIONS.map((hw) => (
              <button
                key={hw.id}
                type="button"
                className={`hw-chip ${hardwareFinish === hw.id ? 'active' : ''}`}
                onClick={() => {
                  soundEngine.playClick();
                  onChangeHardwareFinish(hw.id);
                }}
                title={`Hardware: ${hw.id}`}
              >
                <span className="hw-dot" style={{ backgroundColor: hw.dot }} />
                <span>{hw.id.split(' ')[0]}</span>
              </button>
            ))}
          </div>

          <div className="strap-pills" role="group" aria-label="Strap drop">
            {STRAP_DROPS.map((d) => (
              <button
                key={d.key}
                type="button"
                className={strapDrop === d.key ? 'active' : ''}
                onClick={() => setStrapDrop(d.key)}
                title={`Strap Drop: ${d.key}`}
              >
                {d.short}
              </button>
            ))}
          </div>
        </div>

        {/* Model Height / Scale Calibration Slider */}
        <div className="height-cal-row">
          <span className="height-label">
            <Ruler size={12} /> Height Scale
          </span>
          <input
            type="range"
            min={157}
            max={183}
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value))}
            aria-label="Calibrate model height scale"
          />
          <span className="height-val">
            {formatFeetInches(heightCm)} ({heightCm}cm)
          </span>
        </div>

        <div className="buy-box-actions">
          <button type="button" className="btn-primary" onClick={handleAdd}>
            {addedFeedback ? (
              <>
                <Check size={15} /> Added to Bag
              </>
            ) : (
              <>Add to Bag</>
            )}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              registerUserInteraction();
              soundEngine.playClick();
              onSelectBagIndex((prev) => (prev + 1) % bags.length);
            }}
          >
            Next <ArrowRight size={14} />
          </button>
        </div>

        {/* WebGL Shader Lab & Compare Controls */}
        <div className="shader-lab-bar">
          <button
            type="button"
            className={`lab-btn ${slowMotion ? 'active' : ''}`}
            onClick={() => {
              onToggleSlowMotion();
              soundEngine.playClick();
            }}
            title="Toggle 0.2x Slow-Motion WebGL Ripple (S)"
          >
            <Gauge size={13} />
            <span>{slowMotion ? '0.2× Slow' : '1× Speed'}</span>
          </button>

          <button
            type="button"
            className="lab-btn"
            onClick={handleReplayRipple}
            title="Replay WebGL Cloth Ripple (R)"
          >
            <RotateCcw size={13} />
            <span>Ripple</span>
          </button>

          <button
            type="button"
            className={`lab-btn ${compareMode ? 'active' : ''}`}
            onClick={() => {
              onToggleCompareMode();
              soundEngine.playClick();
            }}
            title="Compare two bags side-by-side (C)"
          >
            <Columns2 size={13} />
            <span>Compare</span>
          </button>

          <button
            type="button"
            className={`lab-btn ${autoPlay ? 'active' : ''}`}
            onClick={() => onSetAutoPlay((a) => !a)}
            title={autoPlay ? 'Pause auto-play (Space)' : 'Resume auto-play (Space)'}
          >
            {autoPlay ? <Pause size={13} /> : <Play size={13} />}
          </button>
        </div>

        <div className="scan-theme-row">
          <span className="scan-label">Scanline:</span>
          {Object.entries(SCAN_THEMES).map(([k, st]) => (
            <button
              key={k}
              type="button"
              className={`scan-dot ${scanThemeKey === k ? 'active' : ''}`}
              style={{ backgroundColor: st.hex }}
              onClick={() => {
                setScanThemeKey(k);
                handleReplayRipple();
              }}
              title={`Shader scanline: ${st.name}`}
              aria-label={`Set scanline color to ${st.name}`}
            />
          ))}

          {compareMode && (
            <select
              className="compare-select"
              value={compareBagIndex}
              onChange={(e) => onSetCompareBagIndex(Number(e.target.value))}
              aria-label="Choose comparison bag"
            >
              {bags.map((b, i) => (
                <option key={b.id} value={i}>
                  vs {b.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </aside>

      {/* Right-Side "Now Wearing" Card with Optical Loupe + 360° Spin + NFC Passport + Look Card Export */}
      <aside className="now-wearing-card">
        <div className="nw-header">
          <span className="nw-pulse" />
          <span>NOW WEARING</span>
          <span className="nw-index">
            0{activeBagIndex + 1} / 0{bags.length}
          </span>
        </div>

        <div
          className="nw-image-box"
          onMouseMove={handleLoupeMove}
          onMouseLeave={() => setLoupe((l) => ({ ...l, active: false }))}
        >
          <img src={activeBag.productImage} alt={activeBag.name} />
          <div className="nw-loupe-hint">
            <Search size={11} /> Hover to Loupe
          </div>
          {loupe.active && (
            <div
              className="optical-loupe"
              style={{
                left: `${loupe.x}%`,
                top: `${loupe.y}%`,
                backgroundImage: `url(${activeBag.productImage})`,
                backgroundPosition: `${loupe.x}% ${loupe.y}%`,
              }}
            />
          )}
        </div>

        <div className="nw-info">
          <div className="nw-name">{activeBag.name}</div>
          <div className="nw-price">{formatPrice(effectivePriceInr, currency)}</div>
          <p className="nw-carry">
            {activeBag.carryNote} · Drop: {strapDrop}
          </p>
        </div>

        {/* Quick Atelier Utility Pills: 360° Spin, NFC Passport, Export Poster */}
        <div className="nw-utility-grid">
          <button type="button" onClick={onOpen360} title="360° Studio Turntable">
            <RotateCw size={12} /> 360° Spin
          </button>
          <button type="button" onClick={onOpenPassport} title="NFC Provenance Passport (P)">
            <ShieldCheck size={12} /> NFC ID
          </button>
          <button
            type="button"
            onClick={handleExportPoster}
            title="Download Editorial Look Card PNG"
          >
            <Download size={12} /> {exportingPoster ? 'Saved' : 'Poster'}
          </button>
        </div>

        <div className="nw-footer-actions">
          <button type="button" className="nw-link-btn" onClick={onJumpToCapacity}>
            <PackageOpen size={13} /> What Fits?
          </button>
          <div className="nw-arrows">
            <button
              type="button"
              onClick={() => {
                registerUserInteraction();
                soundEngine.playClick();
                onSelectBagIndex((prev) => (prev - 1 + bags.length) % bags.length);
              }}
              aria-label="Previous bag"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => {
                registerUserInteraction();
                soundEngine.playClick();
                onSelectBagIndex((prev) => (prev + 1) % bags.length);
              }}
              aria-label="Next bag"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Top-Right Non-Overlapping Scroll Cue */}
      <a href="#atelier-film" className="scroll-cue">
        <span>EXPLORE ATELIER &amp; COLLECTION</span>
        <span className="scroll-line" />
      </a>
    </section>
  );
}
