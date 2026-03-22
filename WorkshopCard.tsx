import type { Workshop } from "../types";

interface WorkshopCardProps {
  workshop: Workshop;
  attendedCount: number;
  onOpen: () => void;
}

function normalizeType(type: string): string {
  if (type === "workshop") return "Workshop";
  if (type === "talk") return "Talk";
  if (type === "custom") return "Custom";
  return type;
}

export function WorkshopCard({ workshop, attendedCount, onOpen }: WorkshopCardProps) {
  return (
    <button
      type="button"
      className="workshop-card"
      onClick={onOpen}
      aria-label={`Open ${workshop.title}`}
    >
      <div className="workshop-card__meta">
        <span className="badge">{normalizeType(workshop.type)}</span>
        <span className="chip chip--accent">{workshop.points} pts</span>
        {attendedCount > 0 && <span className="chip">{attendedCount} attended</span>}
      </div>
      <h3 className="workshop-card__title">{workshop.title}</h3>
      <p className="workshop-card__desc">{workshop.description}</p>
      <style>{`
        .workshop-card {
          display: block;
          width: 100%;
          text-align: left;
          padding: 1.25rem;
          border-radius: var(--radius);
          border: 2px solid var(--cream-dark);
          background: var(--white);
          cursor: pointer;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .workshop-card:hover {
          border-color: var(--green-light);
          box-shadow: var(--shadow-lg);
        }
        .workshop-card__meta {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }
        .workshop-card__title {
          font-family: var(--font-display);
          font-size: 1.125rem;
          font-weight: 700;
          margin: 0 0 0.5rem;
          color: var(--text);
        }
        .workshop-card__desc {
          font-size: 0.875rem;
          color: var(--text-muted);
          margin: 0;
          line-height: 1.5;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </button>
  );
}
