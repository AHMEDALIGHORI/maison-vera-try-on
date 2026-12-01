import React, { useState } from 'react';
import { X, ShieldCheck, Radio, MapPin, Award, Calendar, Check } from 'lucide-react';

export default function PassportModal({ isOpen, onClose, bag, hardwareFinish }) {
  const [scanned, setScanned] = useState(false);

  if (!isOpen || !bag) return null;

  const serial = `MV-2026-${bag.id.slice(0, 3).toUpperCase()}-0482`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="atelier-modal passport-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Digital NFC Provenance Passport"
      >
        <div className="stylist-head">
          <div>
            <span className="stylist-kicker">DIGITAL NFC AUTHENTICITY</span>
            <h3>Atelier Provenance Passport</h3>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="passport-body">
          <div className="passport-card">
            <div className="passport-card-top">
              <span className="passport-brand">MAISON VÉRA · MILANO</span>
              <span className="passport-chip">
                <Radio size={13} /> NFC-256
              </span>
            </div>

            <div className="passport-hero-row">
              <img src={bag.productImage} alt={bag.name} />
              <div>
                <h4>{bag.name}</h4>
                <p>{bag.subtitle}</p>
                <div className="passport-serial">{serial}</div>
              </div>
            </div>

            <div className="passport-meta-grid">
              <div>
                <span>Leather Hide</span>
                <strong>{bag.leather}</strong>
              </div>
              <div>
                <span>Hardware Finish</span>
                <strong>{hardwareFinish}</strong>
              </div>
              <div>
                <span>Atelier Origin</span>
                <strong>{bag.origin}</strong>
              </div>
              <div>
                <span>Master Artisan</span>
                <strong>L. Bellini · Bench 04</strong>
              </div>
            </div>
          </div>

          <div className="passport-ledger">
            <div className="ledger-row">
              <Award size={15} />
              <div>
                <strong>LWG Gold-Rated Tannery Lot #IT-884</strong>
                <span>Traceable full-grain hide, vegetable &amp; aniline finished</span>
              </div>
            </div>
            <div className="ledger-row">
              <MapPin size={15} />
              <div>
                <strong>Hand-Stitched &amp; Edge-Painted (14.5 hrs)</strong>
                <span>Verified at Via Monte Napoleone Quality Vault</span>
              </div>
            </div>
            <div className="ledger-row">
              <Calendar size={15} />
              <div>
                <strong>Lifetime Complimentary Leather Spa</strong>
                <span>Annual conditioning, edge re-glazing &amp; hardware polishing</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn-primary full-width"
            onClick={() => setScanned(true)}
          >
            {scanned ? (
              <>
                <Check size={15} /> Cryptographic Signature Verified On-Chain
              </>
            ) : (
              <>
                <ShieldCheck size={15} /> Simulate NFC Chip Verification
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
