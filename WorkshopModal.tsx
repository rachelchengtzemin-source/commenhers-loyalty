import { useState, FormEvent } from "react";
import type { Workshop } from "../types";

interface WorkshopModalProps {
  workshop: Workshop | null;
  onClose: () => void;
  onMarkAttended: (workshopId: string, date: string) => Promise<void>;
}

function normalizeType(type: string): string {
  if (type === "workshop") return "Workshop";
  if (type === "talk") return "Talk";
  if (type === "custom") return "Custom";
  return type;
}

function todayISO(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function WorkshopModal({ workshop, onClose, onMarkAttended }: WorkshopModalProps) {
  const [date, setDate] = useState(todayISO());
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  if (!workshop) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!workshop) return;
    if (!date.trim()) {
      setMessage({ text: "Please select a date.", error: true });
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      await onMarkAttended(workshop.id, date);
      setMessage({ text: `Recorded attendance. +${workshop.points} points.`, error: false });
      setTimeout(onClose, 600);
    } catch (err) {
      setMessage({ text: err instanceof Error ? err.message : "Failed to record.", error: true });
    } finally {
      setLoading(false);
    }
  }

  const chips = [...(workshop.tags ?? []), ...(workshop.includes ?? [])];

  return (
    <dialog open className="modal" onCancel={onClose}>
      <div className="modal__backdrop" onClick={onClose} aria-hidden />
      <div className="modal__box" role="dialog" aria-labelledby="modal-title">
        <div className="modal__header">
          <div>
            <span className="badge">{normalizeType(workshop.type)}</span>
            <h2 id="modal-title" className="section-title" style={{ margin: "0.5rem 0 0" }}>
              {workshop.title}
            </h2>
          </div>
          <button type="button" className="btn btn--ghost" onClick={onClose} aria-label="Close">
            Close
          </button>
        </div>
        <div className="modal__body">
          <p className="modal__desc">{workshop.description}</p>
          {chips.length > 0 && (
            <div className="modal__chips">
              {chips.map((t) => (
                <span key={t} className="chip">{t}</span>
              ))}
            </div>
          )}
          <div className="modal__points">
            <span className="modal__points-label">Points for attendance</span>
            <span className="modal__points-value">{workshop.points}</span>
          </div>
          <form onSubmit={handleSubmit}>
            <label className="field-block">
              <span className="field-label">Attendance date</span>
              <input
                type="date"
                className="input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
              <span className="field-hint">One attendance per workshop per date.</span>
            </label>
            {message && (
              <div className={message.error ? "callout callout--danger" : "callout"} style={{ marginTop: "1rem" }}>
                {message.text}
              </div>
            )}
            <div className="modal__footer">
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary" disabled={loading}>
                {loading ? "Saving…" : "Mark attended"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <style>{`
        .modal {
          position: fixed;
          inset: 0;
          border: none;
          padding: 0;
          background: transparent;
          z-index: 20;
        }
        .modal__backdrop {
          position: absolute;
          inset: 0;
          background: rgba(44,40,37,0.5);
        }
        .modal__box {
          position: relative;
          width: min(90vw, 560px);
          max-height: 90vh;
          overflow-y: auto;
          margin: 2rem auto;
          background: var(--white);
          border-radius: var(--radius);
          box-shadow: var(--shadow-lg);
          border: 1px solid var(--cream-dark);
        }
        .modal__header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--cream-dark);
        }
        .modal__body {
          padding: 1.5rem;
        }
        .modal__desc {
          color: var(--text-muted);
          margin: 0 0 1rem;
          font-size: 0.9375rem;
        }
        .modal__chips {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }
        .modal__points {
          display: flex;
          align-items: baseline;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }
        .modal__points-label {
          font-size: 0.875rem;
          color: var(--text-muted);
        }
        .modal__points-value {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--green-dark);
        }
        .modal__footer {
          display: flex;
          justify-content: flex-end;
          gap: 0.5rem;
          margin-top: 1.25rem;
        }
      `}</style>
    </dialog>
  );
}
