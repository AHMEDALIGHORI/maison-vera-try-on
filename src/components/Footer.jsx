import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowRight, Check, Globe, ShieldCheck } from 'lucide-react';
import { CURRENCIES } from '../data/bags';

const BOUTIQUES = [
  { city: 'Milan', address: 'Via Monte Napoleone 18', tz: 'Europe/Rome' },
  { city: 'Paris', address: '24 Rue Saint-Honoré', tz: 'Europe/Paris' },
  { city: 'Tokyo', address: 'Minami-Aoyama 5-Chome', tz: 'Asia/Tokyo' },
  { city: 'Mumbai', address: 'Kala Ghoda Heritage Precinct', tz: 'Asia/Kolkata' },
  { city: 'New York', address: '112 Mercer Street, SoHo', tz: 'America/New_York' },
];

export default function Footer({
  currency,
  onCurrencyChange,
  onOpenAppointment,
  onOpenPassport,
  onOpenShortcuts,
}) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [times, setTimes] = useState({});

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const next = {};
      BOUTIQUES.forEach((b) => {
        try {
          next[b.city] = new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: b.tz,
          }).format(now);
        } catch {
          next[b.city] = '--:--';
        }
      });
      setTimes(next);
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="section-container">
        <div className="footer-top">
          <div className="footer-newsletter">
            <span className="footer-kicker">PRIVATE CLIENT DISPATCH</span>
            <h3>Receive early access to numbered atelier drops &amp; trunk shows.</h3>
            {subscribed ? (
              <div className="newsletter-confirmed">
                <Check size={16} /> Welcome to the Maison Véra Private Client list.
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your private email address"
                  aria-label="Email address"
                />
                <button type="submit">
                  Join Atelier <ArrowRight size={14} />
                </button>
              </form>
            )}
          </div>

          <button type="button" className="back-to-top" onClick={scrollToTop}>
            <span>Return to Try-On Stage</span>
            <span className="btt-circle">
              <ArrowUp size={16} />
            </span>
          </button>
        </div>

        <div className="footer-grid">
          <div className="footer-boutiques">
            <h4>Global Flagships (Click to Book)</h4>
            <ul>
              {BOUTIQUES.map((b) => (
                <li key={b.city} className="boutique-clickable" onClick={onOpenAppointment}>
                  <div>
                    <strong>{b.city}</strong>
                    <span>{b.address}</span>
                  </div>
                  <time className="boutique-time">{times[b.city] || '12:00'}</time>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>The Maison</h4>
            <ul>
              <li><a href="#try-on">Interactive Try-On</a></li>
              <li><a href="#atelier-film">Google Flow Campaign</a></li>
              <li><a href="#capacity">Interior Architecture</a></li>
              <li><a href="#collection">All Silhouettes</a></li>
              <li><a href="#monogram">Hot-Foil Monogramming</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Client Services</h4>
            <ul>
              <li>
                <button type="button" className="footer-link-btn" onClick={onOpenAppointment}>
                  Book Private Salon
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={onOpenPassport}>
                  NFC Authenticity Passport
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={onOpenShortcuts}>
                  Keyboard Shortcuts (?)
                </button>
              </li>
              <li><a href="#try-on">Complimentary Leather Spa</a></li>
              <li><a href="#try-on">Insured Express Courier</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Provenance &amp; Settings</h4>
            <div className="footer-badge">
              <ShieldCheck size={16} />
              <span>LWG Gold-Rated Tannery Certified · 100% Traceable Calfskin</span>
            </div>

            <div className="footer-currency">
              <Globe size={14} />
              <span>Region &amp; Currency</span>
              <select
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value)}
                aria-label="Footer currency selector"
              >
                {Object.entries(CURRENCIES).map(([code, cfg]) => (
                  <option key={code} value={code}>
                    {cfg.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="footer-watermark" aria-hidden="true">
          MAISON VÉRA
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Maison Véra Milano S.r.l. All rights reserved.</span>
          <div className="footer-legal-links">
            <a href="#top">Privacy</a>
            <a href="#top">Terms</a>
            <a href="#top">Accessibility</a>
            <a href="#top">Sustainability Report</a>
          </div>
          <span>Press ? for shortcuts · WebGL Shader &amp; Google Flow</span>
        </div>
      </div>
    </footer>
  );
}
