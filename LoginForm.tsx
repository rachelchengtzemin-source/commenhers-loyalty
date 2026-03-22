import { useState, FormEvent } from "react";

interface LoginFormProps {
  onLogin: (email: string, pin: string) => Promise<void>;
  error: string | null;
  onClearError: () => void;
}

export function LoginForm({ onLogin, error, onClearError }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !pin.trim()) return;
    setLoading(true);
    onClearError();
    try {
      await onLogin(email.trim(), pin.trim());
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="login-section" aria-labelledby="login-title">
      <div className="login-hero">
        <h1 id="login-title" className="login-title">Workshop</h1>
        <p className="login-lead">
          Commenhers facilitates workshops designed to educate participants on fabric waste reduction and upcycling, 
          concurrently imparting fundamental sewing techniques. Log in to view workshop options, track attendance, 
          earn points, and redeem rewards.
        </p>
      </div>
      <div className="card login-card">
        <h2 className="section-title">Partner access</h2>
        <p className="section-subtitle">
          Use your partner email and PIN. Demo accounts are in <code>artifacts/sample-partner-accounts.txt</code>.
        </p>
        <form onSubmit={handleSubmit} className="login-form">
          <label className="field-block">
            <span className="field-label">Partner email</span>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="partner@company.com"
              autoComplete="email"
              required
            />
          </label>
          <label className="field-block">
            <span className="field-label">PIN</span>
            <input
              type="password"
              className="input"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="4-digit PIN"
              autoComplete="one-time-code"
              minLength={4}
              maxLength={8}
              required
            />
            <span className="field-hint">Data is stored in the server database.</span>
          </label>
          {error && (
            <div className="callout callout--danger" role="alert">
              {error}
            </div>
          )}
          <div className="login-actions">
            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? "Signing in…" : "Continue"}
            </button>
          </div>
        </form>
      </div>
      <style>{`
        .login-section {
          padding: 2rem 0 3rem;
        }
        .login-hero {
          text-align: center;
          margin-bottom: 2rem;
          padding: 1.5rem 1rem;
          background: linear-gradient(180deg, rgba(197,224,180,0.4) 0%, transparent 70%);
          border-radius: var(--radius);
        }
        .login-title {
          font-family: var(--font-display);
          font-size: clamp(2rem, 4vw, 2.75rem);
          color: var(--green-dark);
          margin: 0 0 0.75rem;
        }
        .login-lead {
          font-size: 1rem;
          color: var(--text-muted);
          max-width: 52ch;
          margin: 0 auto;
          line-height: 1.6;
        }
        .login-card {
          max-width: 480px;
          margin: 0 auto;
          padding: 1.75rem;
        }
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .field-block {
          display: block;
        }
        .login-actions {
          display: flex;
          justify-content: flex-end;
          margin-top: 0.5rem;
        }
        .callout {
          padding: 0.75rem 1rem;
          border-radius: var(--radius-sm);
          background: rgba(201,154,39,0.15);
          border: 1px solid rgba(201,154,39,0.35);
          font-size: 0.9375rem;
        }
        .callout--danger {
          background: rgba(180,60,50,0.1);
          border-color: rgba(180,60,50,0.3);
          color: #8b2e26;
        }
      `}</style>
    </section>
  );
}
