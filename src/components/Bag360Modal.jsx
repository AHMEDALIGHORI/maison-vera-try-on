import React, { useRef, useState } from 'react';
import { X, RotateCw, ZoomIn } from 'lucide-react';
import { formatPrice } from '../data/bags';

const ANGLES = [
  { label: 'Front', deg: 0, zoom: 1, shiftX: 0, shiftY: 0 },
  { label: '3/4 Profile', deg: 32, zoom: 1.08, shiftX: -8, shiftY: 0 },
  { label: 'Hardware Clasp', deg: -14, zoom: 1.85, shiftX: 0, shiftY: 18 },
  { label: 'Side Gusset', deg: -38, zoom: 1.12, shiftX: 12, shiftY: 0 },
];

export default function Bag360Modal({ isOpen, onClose, bag, currency, hardwareFinish }) {
  const [rotY, setRotY] = useState(0);
  const [rotX, setRotX] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseY: 0, baseX: 0 });

  if (!isOpen || !bag) return null;

  const onPointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseY: rotY,
      baseX: rotX,
    };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setRotY(dragRef.current.baseY + dx * 0.45);
    setRotX(Math.max(-18, Math.min(18, dragRef.current.baseX - dy * 0.18)));
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  const normalizedAngle = ((Math.round(rotY) % 360) + 360) % 360;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="atelier-modal spin-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="360 Studio Bag Inspector"
      >
        <div className="stylist-head">
          <div>
            <span className="stylist-kicker">360° STUDIO TURNTABLE</span>
            <h3>{bag.name}</h3>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div
          className="spin-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        >
          <div className="spin-hud">
            <span>
              <RotateCw size={12} /> DRAG TO INSPECT
            </span>
            <span>{normalizedAngle}°</span>
          </div>

          <div
            className="spin-object"
            style={{
              transform: `perspective(950px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${zoom}) translate(${shift.x}px, ${shift.y}px)`,
            }}
          >
            <img src={bag.productImage} alt={bag.name} draggable={false} />
            <div
              className="spin-specular"
              style={{
                background: `linear-gradient(${115 + rotY * 0.8}deg, transparent 35%, rgba(255,255,255,0.42) 50%, transparent 65%)`,
              }}
            />
          </div>

          <div className="spin-shadow" style={{ transform: `scale(${1 / Math.sqrt(zoom)})` }} />
        </div>

        <div className="spin-controls">
          <div className="stylist-chips">
            {ANGLES.map((a) => (
              <button
                key={a.label}
                type="button"
                className={Math.abs(rotY - a.deg) < 6 && Math.abs(zoom - a.zoom) < 0.1 ? 'active' : ''}
                onClick={() => {
                  setRotY(a.deg);
                  setRotX(0);
                  setZoom(a.zoom);
                  setShift({ x: a.shiftX, y: a.shiftY });
                }}
              >
                {a.label}
              </button>
            ))}
          </div>

          <div className="spin-meta">
            <span>
              <ZoomIn size={13} /> {hardwareFinish} · {bag.dimensions}
            </span>
            <strong>{formatPrice(bag.priceInr, currency)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
