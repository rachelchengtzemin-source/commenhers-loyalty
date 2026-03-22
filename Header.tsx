import type { PartnerState } from "../types";

interface HeaderProps {
  partner: PartnerState | null;
  onExport: () => void;
  onReset: () => void;
  onLogout: () => void;
}

function getTier(points: number): string {
  if (points >= 350) return "Gold";
  if (points >= 180) return "Silver";
  if (points >= 100) return "Bronze";
  return "Starter";
}

export function Header({ partner, onExport, onReset, onLogout }: HeaderProps) {
  return (
    <header className="header">
      <div className="container header__inner">
        <a href="/" className="brand" aria-label="Commenhers home">
          <span className="brand__mark">C</span>
          <div className="brand__text">
            <span className="brand__name">Commenhers</span>
            <span className="brand__sub">Partner Loyalty · Workshops & Talks</span>
          </div>
        </a>
        {partner && (
          <div className="header__actions">
            <span className="pill" aria-live="polite">
              {partner.displayName ?? partner.email} · {getTier(partner.points)}
            </span>
            <button type="button" className="btn btn--ghost" onClick={onExport}>
              Export
            </button>
            <button type="button" className="btn btn--ghost" onClick={onReset}>
              Reset
            </button>
            <button type="button" className="btn btn--primary" onClick={onLogout}>
              Log out
            </button>
          </div>
        )}
      </div>
      <style>{`
        .header {
          position: sticky;
          top: 0;
          z-index: 10;
          background: rgba(255,255,255,0.92);
          border-bottom: 1px solid var(--cream-dark);
          backdrop-filter: blur(8px);
        }
        .header__inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.875rem 0;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: inherit;
          text-decoration: none;
        }
        .brand:hover { text-decoration: none; }
        .brand__mark {
          width: 44px;
          height: 44px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.25rem;
          color: white;
          background: linear-gradient(135deg, var(--green), var(--green-dark));
          box-shadow: 0 4px 16px rgba(61,124,71,0.35);
        }
        .brand__name {
          display: block;
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.125rem;
          color: var(--text);
        }
        .brand__sub {
          display: block;
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .header__actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .pill {
          padding: 0.4rem 0.75rem;
          border-radius: 999px;
          background: var(--cream);
          border: 1px solid var(--cream-dark);
          font-size: 0.8125rem;
          font-weight: 500;
        }
      `}</style>
    </header>
  );
}
