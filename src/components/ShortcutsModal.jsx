import React from 'react';
import { X, Keyboard } from 'lucide-react';

const SHORTCUTS = [
  { keys: ['←', '→'], desc: 'Cycle to previous / next bag on the model' },
  { keys: ['Space'], desc: 'Play or pause automatic runway rotation' },
  { keys: ['S'], desc: 'Toggle 0.2× Slow-Motion WebGL cloth ripple' },
  { keys: ['C'], desc: 'Toggle Split-Screen Compare curtain' },
  { keys: ['R'], desc: 'Replay WebGL cloth-ripple transition' },
  { keys: ['B'], desc: 'Open Private Client Shopping Bag' },
  { keys: ['P'], desc: 'Inspect Digital NFC Provenance Passport' },
  { keys: ['A'], desc: 'Book Private Boutique Appointment' },
  { keys: ['?'], desc: 'Toggle this Keyboard Shortcuts guide' },
  { keys: ['Esc'], desc: 'Close any open modal or drawer' },
];

export default function ShortcutsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="atelier-modal shortcuts-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Keyboard Shortcuts"
      >
        <div className="stylist-head">
          <div>
            <span className="stylist-kicker">
              <Keyboard size={13} /> ATELIER CONTROLS
            </span>
            <h3>Keyboard Shortcuts</h3>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <ul className="shortcuts-list">
          {SHORTCUTS.map((s) => (
            <li key={s.desc}>
              <span>{s.desc}</span>
              <div className="key-group">
                {s.keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
