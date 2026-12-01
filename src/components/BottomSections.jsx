import React, { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  Columns2,
  Film,
  Layers,
  MapPin,
  PackageCheck,
  RotateCw,
  Ruler,
  Scale,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  X as XIcon,
} from 'lucide-react';
import { formatPrice } from '../data/bags';

export default function BottomSections({
  bags,
  activeBagIndex,
  currency,
  hasVideo,
  onTryOnHero,
  onCompareOnHero,
  onAddToCart,
  onOpenStylist,
  onOpenAppointment,
  onOpenPassportForBag,
  onOpen360ForBag,
  monogramText,
  onChangeMonogram,
  monogramFoil,
  onChangeMonogramFoil,
}) {
  const [capacityIdx, setCapacityIdx] = useState(activeBagIndex);
  const [collectionOccasion, setCollectionOccasion] = useState('All');
  const [hoveredCardId, setHoveredCardId] = useState(null);

  const capacityBag = bags[capacityIdx] || bags[0];

  const filteredBags =
    collectionOccasion === 'All'
      ? bags
      : bags.filter((b) => b.occasions.includes(collectionOccasion));

  return (
    <div className="editorial-below">
      {/* SECTION 1: GOOGLE FLOW ATELIER FILM & CRAFTSMANSHIP PROVENANCE */}
      <section id="atelier-film" className="editorial-section atelier-section">
        <div className="section-container">
          <div className="section-eyebrow">
            <span>01 / THE ATELIER FILM</span>
            <span>GENERATED WITH GOOGLE FLOW</span>
          </div>

          <div className="atelier-grid">
            <div className="atelier-media-frame">
              {hasVideo ? (
                <video
                  src="/assets/atelier-film.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="atelier-video"
                />
              ) : (
                <div className="atelier-video-fallback">
                  <img
                    src={bags[activeBagIndex]?.modelImage || '/assets/model.webp'}
                    alt="Maison Véra Editorial Look"
                    className="atelier-fallback-img"
                  />
                  <div className="atelier-film-badge">
                    <Film size={14} /> GOOGLE FLOW STUDIO CAMPAIGN
                  </div>
                </div>
              )}
              <div className="atelier-caption">
                <span>CAMPAIGN NO. 09 — MILAN STUDIO</span>
                <span>ONE MODEL · SIX SILHOUETTES</span>
              </div>
            </div>

            <div className="atelier-copy">
              <h2>
                Proportion seen on the body, <em>never guessed on a shelf.</em>
              </h2>
              <p className="atelier-lead">
                Every Maison Véra silhouette is draped, balanced, and photographed on one consistent
                editorial form so you feel the exact strap drop, weight distribution, and scale before
                it ever arrives at your door.
              </p>

              <div className="provenance-list">
                <div className="prov-item">
                  <Layers size={18} strokeWidth={1.5} />
                  <div>
                    <strong>Full-Grain Tuscan &amp; French Hides</strong>
                    <p>Aniline-dyed skins selected from LWG Gold-rated family tanneries in Tuscany.</p>
                  </div>
                </div>
                <div className="prov-item">
                  <Shield size={18} strokeWidth={1.5} />
                  <div>
                    <strong>Solid Cast Brass &amp; Palladium Hardware</strong>
                    <p>Custom-milled clasps and chain links finished by hand with zero hollow plating.</p>
                  </div>
                </div>
                <div className="prov-item">
                  <MapPin size={18} strokeWidth={1.5} />
                  <div>
                    <strong>Digital NFC Provenance Passport</strong>
                    <p>Tap your phone to the interior leather tab to verify craftsman, date, and leather lot.</p>
                  </div>
                </div>
              </div>

              <div className="atelier-cta-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onOpenAppointment}
                >
                  <Calendar size={14} /> Book Private Salon
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onOpenPassportForBag(activeBagIndex)}
                >
                  <ShieldCheck size={14} /> Inspect NFC Passport
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: INTERACTIVE "WHAT FITS INSIDE?" X-RAY CAPACITY VISUALIZER */}
      <section id="capacity" className="editorial-section capacity-section">
        <div className="section-container">
          <div className="section-eyebrow">
            <span>02 / INTERIOR ARCHITECTURE</span>
            <span>X-RAY CAPACITY BLUEPRINT</span>
          </div>

          <div className="capacity-header">
            <h2>
              What fits <em>inside?</em>
            </h2>
            <div className="capacity-tabs">
              {bags.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  className={`cap-tab ${capacityIdx === i ? 'active' : ''}`}
                  onClick={() => setCapacityIdx(i)}
                >
                  <span className="swatch-dot" style={{ backgroundColor: b.colorHex }} />
                  {b.name}
                </button>
              ))}
            </div>
          </div>

          <div className="capacity-grid">
            <div className="blueprint-stage">
              <div className="blueprint-grid-bg" />
              <div className="blueprint-badge">ARCHITECTURAL SCALE 1:1</div>
              <img
                src={capacityBag.productImage}
                alt={capacityBag.name}
                className="blueprint-bag-img"
              />
              <div className="blueprint-specs">
                <div>
                  <Ruler size={14} />
                  <span>{capacityBag.dimensions}</span>
                </div>
                <div>
                  <Scale size={14} />
                  <span>{capacityBag.weight}</span>
                </div>
                <div>
                  <PackageCheck size={14} />
                  <span>{capacityBag.leather}</span>
                </div>
              </div>
            </div>

            <div className="capacity-checklist">
              <div className="cap-bag-summary">
                <h3>{capacityBag.name}</h3>
                <p>{capacityBag.description}</p>
              </div>

              <ul className="fits-list">
                {capacityBag.fitsInside.map((entry) => (
                  <li key={entry.item} className={entry.fits ? 'fits-yes' : 'fits-no'}>
                    <span className="fits-icon">
                      {entry.fits ? <Check size={13} /> : <XIcon size={13} />}
                    </span>
                    <span className="fits-name">{entry.item}</span>
                    <span className="fits-size">{entry.size}</span>
                    <span className="fits-status">{entry.fits ? 'Fits cleanly' : 'Too large'}</span>
                  </li>
                ))}
              </ul>

              <div className="cap-actions">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => onTryOnHero(capacityIdx)}
                >
                  Try {capacityBag.name} on Model <ArrowUpRight size={14} />
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onAddToCart(capacityBag)}
                >
                  Add to Bag · {formatPrice(capacityBag.priceInr, currency)}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CURATED COLLECTION & HOVER-TO-MOTION LOOKBOOK GRID */}
      <section id="collection" className="editorial-section collection-section">
        <div className="section-container">
          <div className="section-eyebrow">
            <span>03 / THE COLLECTION</span>
            <span>HOVER FOR RUNWAY MOTION PREVIEW</span>
          </div>

          <div className="collection-head">
            <h2>
              Six icons, <em>endless silhouettes.</em>
            </h2>
            <div className="occasion-filters">
              {['All', 'Evening', 'Workday', 'Weekend', 'Travel'].map((occ) => (
                <button
                  key={occ}
                  type="button"
                  className={`filter-chip ${collectionOccasion === occ ? 'active' : ''}`}
                  onClick={() => setCollectionOccasion(occ)}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          <div className="collection-grid">
            {filteredBags.map((bag) => {
              const realIdx = bags.findIndex((b) => b.id === bag.id);
              const isHovered = hoveredCardId === bag.id;
              const playVeoOnHover = isHovered && hasVideo && bag.id === 'noir-chain';
              return (
                <article
                  key={bag.id}
                  className="lookbook-card"
                  onMouseEnter={() => setHoveredCardId(bag.id)}
                  onMouseLeave={() => setHoveredCardId(null)}
                >
                  <div className="lookbook-media">
                    <img
                      src={bag.productImage}
                      alt={bag.name}
                      className={`lb-img-product ${isHovered ? 'hidden' : 'visible'}`}
                    />
                    {playVeoOnHover ? (
                      <video
                        src="/assets/atelier-film.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="lb-video-model"
                      />
                    ) : (
                      <img
                        src={bag.modelImage}
                        alt={`${bag.name} worn on model`}
                        className={`lb-img-model ${isHovered ? 'visible motion-pan' : 'hidden'}`}
                      />
                    )}
                    <span className="lb-tag">{bag.carryStyle}</span>
                    <button
                      type="button"
                      className="lb-spin-btn"
                      onClick={() => onOpen360ForBag(realIdx)}
                      title="360° Studio Turntable"
                      aria-label={`Inspect ${bag.name} in 360 degrees`}
                    >
                      <RotateCw size={12} /> 360°
                    </button>
                    <div className="lb-quick-bar">
                      <button
                        type="button"
                        className="lb-btn primary"
                        onClick={() => onTryOnHero(realIdx)}
                      >
                        Try on Model <ArrowUpRight size={13} />
                      </button>
                      <button
                        type="button"
                        className="lb-btn"
                        onClick={() => onCompareOnHero(realIdx)}
                        title="Compare against current look"
                      >
                        <Columns2 size={13} /> Compare
                      </button>
                    </div>
                  </div>

                  <div className="lookbook-meta">
                    <div>
                      <h3>{bag.name}</h3>
                      <p>{bag.subtitle}</p>
                    </div>
                    <div className="lookbook-price-col">
                      <strong>{formatPrice(bag.priceInr, currency)}</strong>
                      <span>{bag.color}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: LIVE MONOGRAM ATELIER & PERSONAL STYLIST BANNER */}
      <section id="monogram" className="editorial-section monogram-section">
        <div className="section-container">
          <div className="monogram-grid">
            <div className="monogram-card">
              <span className="mono-kicker">COMPLIMENTARY BESPOKE SERVICE</span>
              <h2>
                Hot-Foil <em>Monogram Atelier</em>
              </h2>
              <p>
                Every Maison Véra piece includes hand-pressed brass-die monogramming on the interior
                leather clochette or luggage tag. Preview your initials live below.
              </p>

              <div className="mono-controls">
                <input
                  type="text"
                  maxLength={3}
                  value={monogramText}
                  onChange={(e) => onChangeMonogram(e.target.value.toUpperCase())}
                  placeholder="A.V"
                  aria-label="Monogram initials"
                />
                <div className="foil-pills">
                  {['Gold', 'Silver', 'Blind'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={monogramFoil === f ? 'active' : ''}
                      onClick={() => onChangeMonogramFoil(f)}
                    >
                      {f} Foil
                    </button>
                  ))}
                </div>
              </div>

              <div className="leather-tag-preview-stage">
                <div className={`leather-tag-large foil-${monogramFoil.toLowerCase()}`}>
                  <div className="tag-stitching" />
                  <div className="tag-rivet" />
                  <span className="tag-letters">{monogramText || 'M.V'}</span>
                  <span className="tag-sub">MAISON VÉRA · MILANO</span>
                </div>
              </div>
            </div>

            <div className="stylist-banner-card">
              <span className="mono-kicker">ATELIER CURATION</span>
              <h2>
                Not sure which silhouette <em>fits your wardrobe?</em>
              </h2>
              <p>
                Launch the Atelier Stylist. Select your outfit palette and occasion, and we will
                score all six silhouettes and throw your top match directly onto the live model.
              </p>
              <ul className="stylist-perks">
                <li>Color-contrast harmony scoring against your outfit</li>
                <li>Carry-style &amp; capacity matching for workday or evening</li>
                <li>One-click launch directly into the WebGL try-on stage</li>
              </ul>
              <div className="atelier-cta-row">
                <button type="button" className="btn-primary lg" onClick={onOpenStylist}>
                  <SlidersHorizontal size={15} /> Open Personal Stylist
                </button>
                <button type="button" className="btn-secondary lg" onClick={onOpenAppointment}>
                  <Calendar size={15} /> Book Salon
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: EDITORIAL PRESS & MANIFESTO STRIP */}
      <section className="press-strip">
        <div className="section-container press-inner">
          <div className="press-quote">
            “The first digital leather-goods flagship that replaces static product grids with tactile
            runway immediacy.”
          </div>
          <div className="press-logos" aria-label="Featured Press">
            <span>VOGUE</span>
            <span>WALLPAPER*</span>
            <span>HARPER&apos;S BAZAAR</span>
            <span>MONOCLE</span>
            <span>FINANCIAL TIMES</span>
          </div>
        </div>
      </section>
    </div>
  );
}
