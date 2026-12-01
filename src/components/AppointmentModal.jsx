import React, { useState } from 'react';
import { X, Calendar, MapPin, CheckCircle2, Clock } from 'lucide-react';

const SALONS = [
  { city: 'Milan', address: 'Via Monte Napoleone 18' },
  { city: 'Paris', address: '24 Rue Saint-Honoré' },
  { city: 'Tokyo', address: 'Minami-Aoyama 5-Chome' },
  { city: 'Mumbai', address: 'Kala Ghoda Heritage Precinct' },
  { city: 'New York', address: '112 Mercer Street, SoHo' },
];

const SLOTS = ['11:00', '13:30', '15:00', '17:30', '19:00'];

export default function AppointmentModal({ isOpen, onClose, bags, activeBagIndex }) {
  const [salon, setSalon] = useState('Milan');
  const [date, setDate] = useState(() => {
    const d = new Date(Date.now() + 86400000 * 2);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('15:00');
  const [selectedIds, setSelectedIds] = useState(() => [bags[activeBagIndex]?.id || bags[0]?.id]);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  if (!isOpen) return null;

  const toggleBag = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim()) return;
    setConfirmed(true);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="atelier-modal appointment-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Book Private Boutique Appointment"
      >
        <div className="stylist-head">
          <div>
            <span className="stylist-kicker">PRIVATE SALON CLIENTELING</span>
            <h3>Book a Boutique Appointment</h3>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {confirmed ? (
          <div className="modal-confirmed">
            <CheckCircle2 size={46} strokeWidth={1.5} />
            <h4>Private Salon Reserved</h4>
            <p>
              We look forward to welcoming <strong>{clientName}</strong> to our{' '}
              <strong>{salon}</strong> flagship on <strong>{date}</strong> at{' '}
              <strong>{timeSlot}</strong>. Your {selectedIds.length} selected silhouette
              {selectedIds.length === 1 ? '' : 's'} will be staged with champagne service.
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setConfirmed(false);
                onClose();
              }}
            >
              Return to Maison Véra
            </button>
          </div>
        ) : (
          <form className="appointment-form" onSubmit={handleSubmit}>
            <div className="appt-section">
              <label>
                <MapPin size={13} /> Select Flagship Salon
              </label>
              <div className="stylist-chips">
                {SALONS.map((s) => (
                  <button
                    key={s.city}
                    type="button"
                    className={salon === s.city ? 'active' : ''}
                    onClick={() => setSalon(s.city)}
                  >
                    {s.city}
                  </button>
                ))}
              </div>
              <span className="appt-address">
                {SALONS.find((s) => s.city === salon)?.address}
              </span>
            </div>

            <div className="appt-row">
              <div className="appt-section">
                <label>
                  <Calendar size={13} /> Preferred Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="appt-input"
                />
              </div>

              <div className="appt-section">
                <label>
                  <Clock size={13} /> Private Salon Time
                </label>
                <div className="stylist-chips">
                  {SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={timeSlot === slot ? 'active' : ''}
                      onClick={() => setTimeSlot(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="appt-section">
              <label>Pre-Select Up to 3 Pieces to Stage in Salon ({selectedIds.length}/3)</label>
              <div className="appt-bag-grid">
                {bags.map((b) => {
                  const active = selectedIds.includes(b.id);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className={`appt-bag-pill ${active ? 'active' : ''}`}
                      onClick={() => toggleBag(b.id)}
                    >
                      <img src={b.productImage} alt={b.name} />
                      <span>{b.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="appt-row">
              <input
                type="text"
                required
                placeholder="Your full name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="appt-input"
              />
              <input
                type="email"
                required
                placeholder="Private email address"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="appt-input"
              />
            </div>

            <button type="submit" className="btn-primary full-width">
              Confirm Private Salon Appointment
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
