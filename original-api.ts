import type { PartnerState, Workshop, Reward } from "./types";
import * as store from "./store";

const API = "";

let useStandalone: boolean | null = null;

function isStandalone(): boolean {
  if (useStandalone !== null) return useStandalone;
  useStandalone = import.meta.env.VITE_STANDALONE === "true";
  return useStandalone;
}

async function get<T>(path: string): Promise<T> {
  const r = await fetch(`${API}${path}`);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

async function post<T>(path: string, body: object): Promise<T> {
  const r = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await r.json().catch(() => ({}))) as { error?: string };
  if (!r.ok) throw new Error(data.error ?? r.statusText);
  return data as T;
}

export async function fetchWorkshops(): Promise<Workshop[]> {
  if (isStandalone()) return store.storeGetWorkshops();
  try {
    const data = await get<Workshop[] | { workshops: Workshop[] }>("/api/workshops");
    return Array.isArray(data) ? data : (data.workshops ?? []);
  } catch {
    useStandalone = true;
    return store.storeGetWorkshops();
  }
}

export async function fetchRewards(): Promise<Reward[]> {
  if (isStandalone()) return store.storeGetRewards();
  try {
    return await get<Reward[]>("/api/rewards");
  } catch {
    useStandalone = true;
    return store.storeGetRewards();
  }
}

export async function login(
  email: string,
  pin: string
): Promise<{ ok: boolean; email: string; displayName: string }> {
  if (isStandalone()) {
    const result = store.storeLogin(email, pin);
    if (result) return result;
    throw new Error("Invalid email or PIN.");
  }
  try {
    return await post("/api/login", { email, pin });
  } catch {
    useStandalone = true;
    const result = store.storeLogin(email, pin);
    if (result) return result;
    throw new Error("Invalid email or PIN.");
  }
}

export async function fetchPartnerState(email: string): Promise<PartnerState> {
  if (isStandalone()) {
    const p = store.storeGetPartner(email);
    if (!p) throw new Error("Partner not found");
    return p;
  }
  try {
    const data = await get<{
      email: string;
      displayName: string | null;
      points: number;
      lifetimePoints: number;
      attendance: Array<{ id: string; workshopId: string; workshopTitle: string; date: string; points: number; recordedAt: string }>;
      redemptions: Array<{ id: string; rewardId: string; rewardName: string; cost: number; redeemedAt: string }>;
    }>(`/api/partners/${encodeURIComponent(email)}`);
    return {
      email: data.email,
      displayName: data.displayName,
      points: data.points,
      lifetimePoints: data.lifetimePoints ?? 0,
      attendance: data.attendance ?? [],
      redemptions: data.redemptions ?? [],
    };
  } catch {
    useStandalone = true;
    const p = store.storeGetPartner(email);
    if (!p) throw new Error("Partner not found");
    return p;
  }
}

export async function recordAttendance(
  email: string,
  workshopId: string,
  date: string
): Promise<{ ok: boolean; points: number; message?: string }> {
  if (isStandalone()) {
    const r = store.storeRecordAttendance(email, workshopId, date);
    if (r && r.ok) return r;
    throw new Error(r?.message ?? "Failed to record attendance");
  }
  try {
    return await post("/api/attendance", { email, workshopId, date: date.slice(0, 10) });
  } catch {
    useStandalone = true;
    const r = store.storeRecordAttendance(email, workshopId, date);
    if (r && r.ok) return r;
    throw new Error(r?.message ?? "Failed to record attendance");
  }
}

export async function redeemReward(
  email: string,
  rewardId: string
): Promise<{ ok: boolean; remainingPoints?: number }> {
  if (isStandalone()) {
    const r = store.storeRedeemReward(email, rewardId);
    if (r) return r;
    throw new Error("Redeem failed");
  }
  try {
    return await post("/api/redeem", { email, rewardId });
  } catch {
    useStandalone = true;
    const r = store.storeRedeemReward(email, rewardId);
    if (r) return r;
    throw new Error("Redeem failed");
  }
}

export async function resetPartner(email: string): Promise<{ ok: boolean }> {
  if (isStandalone()) {
    store.storeResetPartner(email);
    return { ok: true };
  }
  try {
    return await post(`/api/reset/${encodeURIComponent(email)}`, {});
  } catch {
    useStandalone = true;
    store.storeResetPartner(email);
    return { ok: true };
  }
}

export async function exportPartner(email: string): Promise<object> {
  if (isStandalone()) {
    const data = store.storeExportPartner(email);
    if (!data) throw new Error("Partner not found");
    return data;
  }
  try {
    return await get(`/api/export/${encodeURIComponent(email)}`);
  } catch {
    useStandalone = true;
    const data = store.storeExportPartner(email);
    if (!data) throw new Error("Partner not found");
    return data;
  }
}
