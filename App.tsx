import { useState, useEffect, useCallback } from "react";
import { Header } from "./components/Header";
import { LoginForm } from "./components/LoginForm";
import { Dashboard } from "./components/Dashboard";
import type { PartnerState } from "./types";
import type { Workshop, Reward } from "./types";
import {
  fetchWorkshops,
  fetchRewards,
  login as apiLogin,
  fetchPartnerState,
  resetPartner,
  exportPartner,
} from "./api";

export default function App() {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [partner, setPartner] = useState<PartnerState | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadWorkshops = useCallback(async () => {
    try {
      const list = await fetchWorkshops();
      setWorkshops(Array.isArray(list) ? list : []);
    } catch {
      setWorkshops([]);
    }
  }, []);

  const loadRewards = useCallback(async () => {
    try {
      const list = await fetchRewards();
      setRewards(Array.isArray(list) ? list : []);
    } catch {
      setRewards([]);
    }
  }, []);

  const refreshPartner = useCallback(async () => {
    if (!partner) return;
    try {
      const next = await fetchPartnerState(partner.email);
      setPartner(next);
    } catch {
      // keep current state
    }
  }, [partner?.email]);

  useEffect(() => {
    (async () => {
      await Promise.all([loadWorkshops(), loadRewards()]);
      setLoading(false);
    })();
  }, [loadWorkshops, loadRewards]);

  async function handleLogin(email: string, pin: string) {
    setLoginError(null);
    try {
      await apiLogin(email, pin);
      const state = await fetchPartnerState(email.toLowerCase());
      setPartner(state);
    } catch (err) {
      setPartner(null);
      setLoginError(err instanceof Error ? err.message : "Invalid email or PIN.");
    }
  }

  function handleLogout() {
    setPartner(null);
    setLoginError(null);
  }

  async function handleReset() {
    if (!partner) return;
    if (!confirm("Reset this partner's points and history? This cannot be undone.")) return;
    try {
      await resetPartner(partner.email);
      const next = await fetchPartnerState(partner.email);
      setPartner(next);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Reset failed");
    }
  }

  async function handleExport() {
    if (!partner) return;
    try {
      const data = await exportPartner(partner.email);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `commenhers-loyalty-export_${partner.email.replaceAll("@", "_")}_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Export failed");
    }
  }

  if (loading) {
    return (
      <div className="app-loading">
        <p>Loading…</p>
        <style>{`
          .app-loading {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            font-size: 1.125rem;
            color: var(--text-muted);
          }
        `}</style>
      </div>
    );
  }

  return (
    <>
      <Header
        partner={partner}
        onExport={handleExport}
        onReset={handleReset}
        onLogout={handleLogout}
      />
      <div className="container">
        {partner ? (
          <Dashboard
            partner={partner}
            workshops={workshops}
            rewards={rewards}
            onPartnerUpdate={refreshPartner}
            onExport={handleExport}
          />
        ) : (
          <LoginForm
            onLogin={handleLogin}
            error={loginError}
            onClearError={() => setLoginError(null)}
          />
        )}
      </div>
    </>
  );
}
