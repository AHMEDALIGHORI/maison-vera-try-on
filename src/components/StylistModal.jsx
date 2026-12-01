import React, { useMemo, useState } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import { formatPrice } from '../data/bags';

const OUTFITS = ['Monochrome Noir', 'Ivory Tailoring', 'Evening Silk', 'Denim Casual'];
const OCCASIONS = ['Evening', 'Workday', 'Weekend', 'Travel'];

export default function StylistModal({ isOpen, onClose, bags, currency, onTryBag }) {
  const [outfit, setOutfit] = useState('Ivory Tailoring');
  const [occasion, setOccasion] = useState('Evening');

  const recommendations = useMemo(() => {
    return bags
      .map((bag, idx) => {
        let score = 74;
        if (bag.outfits.includes(outfit)) score += 14;
        if (bag.occasions.includes(occasion)) score += 11;
        return { bag, idx, score: Math.min(99, score) };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [bags, outfit, occasion]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="stylist-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="AI Personal Stylist">
        <div className="stylist-head">
          <div>
            <span className="stylist-kicker">ATELIER CURATOR</span>
            <h3>Personal Outfit Matcher</h3>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close stylist">
            <X size={18} />
          </button>
        </div>

        <div className="stylist-controls">
          <div>
            <label>Your Outfit Palette</label>
            <div className="stylist-chips">
              {OUTFITS.map((o) => (
                <button
                  key={o}
                  type="button"
                  className={outfit === o ? 'active' : ''}
                  onClick={() => setOutfit(o)}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label>Occasion</label>
            <div className="stylist-chips">
              {OCCASIONS.map((oc) => (
                <button
                  key={oc}
                  type="button"
                  className={occasion === oc ? 'active' : ''}
                  onClick={() => setOccasion(oc)}
                >
                  {oc}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="stylist-results">
          {recommendations.map(({ bag, idx, score }) => (
            <div key={bag.id} className="stylist-card">
              <div className="stylist-match">{score}% Match</div>
              <img src={bag.productImage} alt={bag.name} />
              <h4>{bag.name}</h4>
              <p>{bag.carryNote}</p>
              <div className="stylist-card-foot">
                <span>{formatPrice(bag.priceInr, currency)}</span>
                <button
                  type="button"
                  className="btn-primary sm"
                  onClick={() => {
                    onTryBag(idx);
                    onClose();
                  }}
                >
                  Try on Model <ArrowUpRight size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
