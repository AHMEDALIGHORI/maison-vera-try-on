import React, { useState } from 'react';
import { X, Plus, Minus, Gift, Feather, CheckCircle2, ShieldCheck } from 'lucide-react';
import { formatPrice } from '../data/bags';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  currency,
  onUpdateQty,
  onRemove,
  monogramText,
  onChangeMonogram,
  monogramFoil,
  onChangeMonogramFoil,
  onClearCart,
}) {
  const [giftWrap, setGiftWrap] = useState(true);
  const [checkedOut, setCheckedOut] = useState(false);

  if (!isOpen) return null;

  const subtotalInr = items.reduce((acc, it) => acc + it.bag.priceInr * it.qty, 0);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      onClearCart();
    }, 2400);
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()} aria-label="Shopping Bag">
        <div className="drawer-header">
          <div>
            <h3>Private Client Bag</h3>
            <p className="drawer-sub">Complimentary insured white-glove delivery</p>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close bag">
            <X size={18} />
          </button>
        </div>

        {checkedOut ? (
          <div className="checkout-success">
            <CheckCircle2 size={44} strokeWidth={1.5} />
            <h4>Reservation Confirmed</h4>
            <p>
              Your Maison Véra pieces have been reserved at our Milan atelier.
              {monogramText && ` Hot-foil monogram "${monogramText}" (${monogramFoil}) scheduled.`}
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setCheckedOut(false);
                onClose();
              }}
            >
              Continue Exploring
            </button>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              {items.length === 0 ? (
                <div className="empty-bag">
                  <p>Your atelier bag is currently empty.</p>
                  <span>Select any piece on the model to reserve it.</span>
                </div>
              ) : (
                <ul className="cart-list">
                  {items.map(({ bag, qty }) => (
                    <li key={bag.id} className="cart-item">
                      <img src={bag.productImage} alt={bag.name} className="cart-thumb" />
                      <div className="cart-item-info">
                        <div className="cart-item-top">
                          <strong>{bag.name}</strong>
                          <button
                            type="button"
                            className="remove-link"
                            onClick={() => onRemove(bag.id)}
                          >
                            Remove
                          </button>
                        </div>
                        <span className="cart-item-meta">
                          {bag.color} · {bag.carryStyle}
                        </span>
                        <div className="cart-item-bottom">
                          <div className="qty-stepper">
                            <button type="button" onClick={() => onUpdateQty(bag.id, qty - 1)}>
                              <Minus size={12} />
                            </button>
                            <span>{qty}</span>
                            <button type="button" onClick={() => onUpdateQty(bag.id, qty + 1)}>
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="cart-item-price">
                            {formatPrice(bag.priceInr * qty, currency)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Complimentary Monogramming in Drawer */}
              <div className="drawer-monogram-box">
                <div className="dm-header">
                  <Feather size={14} />
                  <span>Complimentary Hot-Foil Monogram</span>
                </div>
                <div className="dm-row">
                  <input
                    type="text"
                    maxLength={3}
                    placeholder="A.V"
                    value={monogramText}
                    onChange={(e) => onChangeMonogram(e.target.value.toUpperCase())}
                    aria-label="3-letter monogram initials"
                  />
                  <div className="foil-pills">
                    {['Gold', 'Silver', 'Blind'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        className={monogramFoil === f ? 'active' : ''}
                        onClick={() => onChangeMonogramFoil(f)}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={`mini-leather-tag foil-${monogramFoil.toLowerCase()}`}>
                  <span>{monogramText || 'M.V'}</span>
                </div>
              </div>

              <label className="gift-toggle">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                />
                <Gift size={15} />
                <span>Signature linen gift box & handwritten card (Complimentary)</span>
              </label>
            </div>

            <div className="drawer-footer">
              <div className="subtotal-row">
                <span>Total (Duties & Taxes Included)</span>
                <strong>{formatPrice(subtotalInr, currency)}</strong>
              </div>
              <button
                type="button"
                className="btn-primary full-width"
                disabled={items.length === 0}
                onClick={handleCheckout}
              >
                Reserve with Private Concierge
              </button>
              <div className="drawer-trust">
                <ShieldCheck size={13} /> Authenticity NFC chip & lifetime leather spa included
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
