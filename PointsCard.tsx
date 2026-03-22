import type { PartnerState } from "../types";

function getTier(points: number): string {
  if (points >= 350) return "Gold";
  if (points >= 180) return "Silver";
  if (points >= 100) return "Bronze";
  return "Starter";
}

function nextRewardCost(points: number, costs: number[]): number | null {
  const sorted = [...costs].sort((a, b) => a - b);
  for (const c of sorted) {
    if (points < c) return c;
  }
  return null;
}

interface PointsCardProps {
  partner: PartnerState;
  rewardCosts: number[];
}

export function PointsCard({ partner, rewardCosts }: PointsCardProps) {
  const tier = getTier(partner.points);
  const nextCost = nextRewardCost(partner.points, rewardCosts);
  const pct = nextCost ? Math.min(100, Math.round((partner.points / nextCost) * 100)) : 100;

  return (
    <div className="card card--highlight points-card">
      <div className="points-card__header">
        <h2 className="section-title" style={{ margin: 0 }}>Points</h2>
        <span className="badge">{tier}</span>
      </div>
      <div className="points-card__value">{partner.points}</div>
      <p className="points-card__meta">
        Earn points when you mark workshops attended. Redeem for rewards below.
      </p>
      <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress__bar" style={{ width: `${pct}%` }} />
      </div>
      <div className="progress__labels">
        <span>{partner.points} pts</span>
        <span>{nextCost ? `Next reward: ${nextCost} pts` : "Top tier"}</span>
      </div>
      <style>{`
        .points-card {
          padding: 1.5rem;
        }
        .points-card__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }
        .points-card__value {
          font-family: var(--font-display);
          font-size: 3rem;
          font-weight: 700;
          line-height: 1;
          color: var(--green-dark);
          margin-bottom: 0.25rem;
        }
        .points-card__meta {
          font-size: 0.875rem;
          color: var(--text-muted);
          margin: 0 0 1rem;
        }
        .progress {
          height: 10px;
          border-radius: 999px;
          background: var(--cream-dark);
          overflow: hidden;
        }
        .progress__bar {
          height: 100%;
          background: linear-gradient(90deg, var(--green), var(--sage));
          border-radius: 999px;
          transition: width 0.3s ease;
        }
        .progress__labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 0.5rem;
        }
      `}</style>
    </div>
  );
}
