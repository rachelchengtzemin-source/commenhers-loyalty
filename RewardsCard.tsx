import type { Reward } from "../types";
import type { PartnerState } from "../types";
import { redeemReward } from "../api";

interface RewardsCardProps {
  rewards: Reward[];
  partner: PartnerState;
  onPartnerUpdate: () => void;
}

export function RewardsCard({ rewards, partner, onPartnerUpdate }: RewardsCardProps) {
  async function handleRedeem(reward: Reward) {
    if (partner.points < reward.cost) return;
    if (!confirm(`Redeem "${reward.name}" for ${reward.cost} points?`)) return;
    try {
      await redeemReward(partner.email, reward.id);
      onPartnerUpdate();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Redeem failed");
    }
  }

  return (
    <div className="card rewards-card">
      <h2 className="section-title" style={{ margin: "0 0 1rem" }}>
        Rewards
      </h2>
      <div className="rewards-list">
        {rewards.map((r) => {
          const can = partner.points >= r.cost;
          return (
            <div key={r.id} className="reward-item">
              <div className="reward-item__main">
                <span className="reward-item__name">{r.name}</span>
                <span className="reward-item__cost">{r.cost} pts</span>
              </div>
              {r.description && (
                <p className="reward-item__desc">{r.description}</p>
              )}
              <button
                type="button"
                className="btn btn--primary"
                disabled={!can}
                onClick={() => handleRedeem(r)}
              >
                {can ? "Redeem" : `Need ${r.cost - partner.points} more`}
              </button>
            </div>
          );
        })}
      </div>
      <style>{`
        .rewards-card {
          padding: 1.5rem;
        }
        .rewards-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .reward-item {
          padding: 1rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--cream-dark);
          background: var(--cream);
        }
        .reward-item__main {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 0.5rem;
        }
        .reward-item__name {
          font-weight: 700;
          color: var(--text);
        }
        .reward-item__cost {
          font-weight: 800;
          color: var(--green-dark);
        }
        .reward-item__desc {
          font-size: 0.8125rem;
          color: var(--text-muted);
          margin: 0.35rem 0 0.75rem;
        }
      `}</style>
    </div>
  );
}
