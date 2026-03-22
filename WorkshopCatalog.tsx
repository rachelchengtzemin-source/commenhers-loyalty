import { useState, useMemo } from "react";
import type { Workshop } from "../types";
import type { PartnerState } from "../types";
import { WorkshopCard } from "./WorkshopCard";
import { WorkshopModal } from "./WorkshopModal";
import { recordAttendance } from "../api";

interface WorkshopCatalogProps {
  workshops: Workshop[];
  partner: PartnerState;
  onPartnerUpdate: () => void;
}

export function WorkshopCatalog({ workshops, partner, onPartnerUpdate }: WorkshopCatalogProps) {
  const [filterType, setFilterType] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [modalWorkshop, setModalWorkshop] = useState<Workshop | null>(null);

  const filtered = useMemo(() => {
    let list = workshops;
    if (filterType !== "all") list = list.filter((w) => w.type === filterType);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (w) =>
          w.title.toLowerCase().includes(q) ||
          w.description.toLowerCase().includes(q) ||
          (w.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    }
    return list;
  }, [workshops, filterType, search]);

  async function handleMarkAttended(workshopId: string, date: string) {
    await recordAttendance(partner.email, workshopId, date);
    onPartnerUpdate();
  }

  return (
    <>
      <section className="catalog-section" aria-labelledby="catalog-title">
        <div className="catalog-header">
          <div>
            <h2 id="catalog-title" className="section-title">
              Workshops and Talks
            </h2>
            <p className="section-subtitle">
              Based on Commenhers workshop options. Mark attendance to earn points.
            </p>
          </div>
          <div className="catalog-filters">
            <label className="filter-label">
              <span>Type</span>
              <select
                className="input"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={{ width: "auto", minWidth: "120px" }}
              >
                <option value="all">All</option>
                <option value="workshop">Workshop</option>
                <option value="talk">Talk</option>
                <option value="custom">Custom</option>
              </select>
            </label>
            <label className="filter-label">
              <span>Search</span>
              <input
                type="search"
                className="input"
                placeholder="e.g. tote, sewing, sustainability"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ minWidth: "180px" }}
              />
            </label>
          </div>
        </div>
        <div className="catalog-grid">
          {filtered.length === 0 ? (
            <p className="catalog-empty">No workshops match your filters.</p>
          ) : (
            filtered.map((w) => (
              <WorkshopCard
                key={w.id}
                workshop={w}
                attendedCount={partner.attendance.filter((a) => a.workshopId === w.id).length}
                onOpen={() => setModalWorkshop(w)}
              />
            ))
          )}
        </div>
      </section>
      <WorkshopModal
        workshop={modalWorkshop}
        onClose={() => setModalWorkshop(null)}
        onMarkAttended={handleMarkAttended}
      />
      <style>{`
        .catalog-section {
          padding: 2rem 0;
        }
        .catalog-header {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .catalog-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          align-items: flex-end;
        }
        .filter-label {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          font-size: 0.875rem;
          font-weight: 600;
        }
        .catalog-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.25rem;
        }
        .catalog-empty {
          grid-column: 1 / -1;
          color: var(--text-muted);
          padding: 2rem;
          text-align: center;
        }
      `}</style>
    </>
  );
}
