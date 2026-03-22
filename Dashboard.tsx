import type { PartnerState } from "../types";
import type { Reward } from "../types";
import { PointsCard } from "./PointsCard";
import { RewardsCard } from "./RewardsCard";
import { WorkshopCatalog } from "./WorkshopCatalog";
import { ActivityTable } from "./ActivityTable";
import { TestimonialsStrip } from "./TestimonialsStrip";
import type { Workshop } from "../types";

interface DashboardProps {
  partner: PartnerState;
  workshops: Workshop[];
  rewards: Reward[];
  onPartnerUpdate: () => void;
  onExport: () => void;
}

export function Dashboard({
  partner,
  workshops,
  rewards,
  onPartnerUpdate,
}: DashboardProps) {
  const rewardCosts = rewards.map((r) => r.cost);

  return (
    <main className="dashboard-main">
      <div className="container">
        {/* Stats row – Commenhers-style cards */}
        <section className="stats-row" aria-label="Summary">
          <PointsCard partner={partner} rewardCosts={rewardCosts} />
          <div className="card summary-card">
            <h2 className="section-title" style={{ margin: "0 0 1rem" }}>
              Summary
            </h2>
            <dl className="summary-stats">
              <div className="summary-row">
                <dt>Attended (total)</dt>
                <dd>{partner.attendance.length}</dd>
              </div>
              <div className="summary-row">
                <dt>Lifetime points</dt>
                <dd>{partner.lifetimePoints}</dd>
              </div>
              <div className="summary-row">
                <dt>Rewards redeemed</dt>
                <dd>{partner.redemptions.length}</dd>
              </div>
            </dl>
            <p className="summary-hint">
              Use Export in the header to download your activity as JSON.
            </p>
          </div>
          <RewardsCard
            rewards={rewards}
            partner={partner}
            onPartnerUpdate={onPartnerUpdate}
          />
        </section>

        <WorkshopCatalog
          workshops={workshops}
          partner={partner}
          onPartnerUpdate={onPartnerUpdate}
        />

        <TestimonialsStrip />

        <ActivityTable partner={partner} />
      </div>
      <style>{`
        .dashboard-main {
          padding: 1.5rem 0 3rem;
        }
        .stats-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1.25rem;
          margin-bottom: 0.5rem;
        }
        .summary-card {
          padding: 1.5rem;
        }
        .summary-stats {
          margin: 0 0 1rem;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.4rem 0;
          border-bottom: 1px solid var(--cream-dark);
        }
        .summary-row dt {
          margin: 0;
          font-size: 0.875rem;
          color: var(--text-muted);
        }
        .summary-row dd {
          margin: 0;
          font-weight: 800;
          color: var(--green-dark);
        }
        .summary-hint {
          font-size: 0.8125rem;
          color: var(--text-muted);
          margin: 0;
        }
      `}</style>
    </main>
  );
}
