import type { PartnerState } from "../types";

interface ActivityTableProps {
  partner: PartnerState;
}

export function ActivityTable({ partner }: ActivityTableProps) {
  const attendance = [...partner.attendance].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const redemptions = [...partner.redemptions].sort(
    (a, b) => new Date(b.redeemedAt).getTime() - new Date(a.redeemedAt).getTime()
  );

  return (
    <section className="activity-section" aria-labelledby="activity-title">
      <h2 id="activity-title" className="section-title">
        Activity
      </h2>
      <p className="section-subtitle">
        Attendance and reward history for this partner.
      </p>
      <div className="activity-grid">
        <div className="card">
          <h3 className="activity-subtitle">Attendance</h3>
          {attendance.length === 0 ? (
            <p className="activity-empty">No records yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Workshop</th>
                    <th>Points</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((a) => (
                    <tr key={a.id}>
                      <td>{a.date}</td>
                      <td>{a.workshopTitle}</td>
                      <td>{a.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="card">
          <h3 className="activity-subtitle">Redemptions</h3>
          {redemptions.length === 0 ? (
            <p className="activity-empty">No redemptions yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Reward</th>
                    <th>Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {redemptions.map((r) => (
                    <tr key={r.id}>
                      <td>{new Date(r.redeemedAt).toLocaleString()}</td>
                      <td>{r.rewardName}</td>
                      <td>{r.cost} pts</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <style>{`
        .activity-section {
          padding: 2rem 0 3rem;
        }
        .activity-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }
        .activity-subtitle {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-muted);
          margin: 0 0 0.75rem;
          padding: 0 0 0.5rem;
          border-bottom: 1px solid var(--cream-dark);
        }
        .activity-empty {
          color: var(--text-muted);
          font-size: 0.9375rem;
          padding: 1rem 0;
          margin: 0;
        }
        .table-wrap {
          overflow-x: auto;
        }
        .activity-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.875rem;
        }
        .activity-table th,
        .activity-table td {
          padding: 0.5rem 0.75rem;
          text-align: left;
          border-bottom: 1px solid var(--cream-dark);
        }
        .activity-table th {
          font-weight: 600;
          color: var(--text-muted);
        }
        .activity-table tr:last-child td {
          border-bottom: none;
        }
        .card { padding: 1.25rem; }
      `}</style>
    </section>
  );
}
