/**
 * LocalStorage-based store for standalone/Netlify deployment (no backend).
 * All data is stored in the browser; works when deployed as static files.
 */

import type { Workshop, Reward, PartnerState, AttendanceEntry, RedemptionEntry } from "./types";

const STORAGE_KEY = "commenhers_loyalty_v2";

export const EMBEDDED_WORKSHOPS: Workshop[] = [
  { id: "talk-about-commenhers", type: "talk", title: "About Commenhers", description: "Introductory talk about Commenhers, its mission, and the sustainability context behind its work.", tags: ["about", "brand", "sustainability"], points: 10 },
  { id: "talk-sustainability-in-business", type: "talk", title: "Sustainability in Business", description: "A talk covering sustainability in business and why textile waste reduction matters.", tags: ["sustainability", "business", "textile waste"], points: 15 },
  { id: "talk-entrepreneurial-knowledge-optional", type: "talk", title: "Entrepreneurial knowledge (Optional)", description: "Optional talk segment focused on entrepreneurship fundamentals.", tags: ["entrepreneurship", "optional", "talk"], points: 12 },
  { id: "talk-business-model-canvas-optional", type: "talk", title: "Entrepreneurial related activities: Business Model Canvas (Optional)", description: "Optional activity using the Business Model Canvas framework.", tags: ["business model canvas", "optional", "activity"], points: 18 },
  { id: "workshop-pouch-upcycling", type: "workshop", title: "Pouch Upcycling", description: "Upcycling pouch workshop that includes sustainability coverage and sewing fundamentals.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Basic Hand Sewing", "Basic Machine Sewing", "Pouch Upcycling"], tags: ["pouch", "hand sewing", "machine sewing"], points: 35 },
  { id: "workshop-pouch-upcycling-template-zippers", type: "workshop", title: "Pouch Upcycling (Template & Zippers)", description: "Pouch upcycling with templates and zippers; includes sustainability coverage and sewing fundamentals.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Basic Hand Sewing", "Basic Machine Sewing", "Pouch Upcycling (Includes Template & Zippers)"], tags: ["pouch", "template", "zippers"], points: 45 },
  { id: "workshop-tote-bag-upcycling", type: "workshop", title: "Tote bag Upcycling", description: "Upcycling tote bag workshop that includes sustainability coverage and sewing fundamentals.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Basic Hand Sewing", "Basic Machine Sewing", "Tote bag Upcycling"], tags: ["tote bag", "hand sewing", "machine sewing"], points: 40 },
  { id: "workshop-tote-bag-upcycling-template", type: "workshop", title: "Tote Bag Upcycling (Includes Template)", description: "Tote bag upcycling using a template; includes sustainability coverage and sewing fundamentals.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Basic Hand Sewing", "Basic Machine Sewing", "Tote Bag Upcycling (Includes Template)"], tags: ["tote bag", "template", "upcycling"], points: 50 },
  { id: "workshop-fabric-painting-upcycling", type: "workshop", title: "Fabric Painting & Upcycling", description: "Workshop with sustainable fashion coverage plus fabric painting upcycling demo & session.", includes: ["Coverage on how we upcycle as a brand & Sustainable Fashion", "Upcycling with fabric painting live demo & session"], tags: ["fabric painting", "customisation", "creative"], points: 42 },
  { id: "customizable-workshop-talk", type: "custom", title: "Customizable Workshop/Talk", description: "Tailored workshops for different durations and audience sizes, designed around textile waste management and hands-on learning.", tags: ["custom", "tailored", "flexible"], points: 30 },
];

export const EMBEDDED_REWARDS: Reward[] = [
  { id: "reward-1", name: "5% off next workshop booking", description: "Redeem a small discount for your next confirmed Commenhers workshop booking.", cost: 100 },
  { id: "reward-2", name: "Free add-on: sustainability mini-talk", description: "Add a short sustainability segment to your next session (subject to scheduling).", cost: 180 },
  { id: "reward-3", name: "1 complimentary seat (public workshop)", description: "Redeem one complimentary seat for a public session (availability applies).", cost: 250 },
  { id: "reward-4", name: "Custom workshop design consult (30 mins)", description: "A consult call to tailor a workshop plan to your audience and goals.", cost: 350 },
];

const DEMO_PARTNERS: Array<{ email: string; displayName: string; pin: string }> = [
  { email: "partner@acme.com", displayName: "ACME Partner", pin: "1234" },
  { email: "events@northbrooks.edu.sg", displayName: "North Brooks Secondary", pin: "2468" },
  { email: "hr@company.com", displayName: "Corporate HR Team", pin: "1111" },
];

interface StoredData {
  partners: Record<string, PartnerState & { pin: string }>;
}

function load(): StoredData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredData;
      if (parsed.partners && typeof parsed.partners === "object") return parsed;
    }
  } catch {
    // ignore
  }
  const partners: Record<string, PartnerState & { pin: string }> = {};
  for (const p of DEMO_PARTNERS) {
    partners[p.email.toLowerCase()] = {
      email: p.email.toLowerCase(),
      displayName: p.displayName,
      pin: p.pin,
      points: 0,
      lifetimePoints: 0,
      attendance: [],
      redemptions: [],
    };
  }
  return { partners };
}

function save(data: StoredData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function uuid(): string {
  return crypto.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function storeGetWorkshops(): Workshop[] {
  return EMBEDDED_WORKSHOPS;
}

export function storeGetRewards(): Reward[] {
  return EMBEDDED_REWARDS;
}

export function storeLogin(email: string, pin: string): { ok: boolean; email: string; displayName: string } | null {
  const normalized = email.trim().toLowerCase();
  const data = load();
  const existing = data.partners[normalized];
  if (existing && existing.pin === pin) {
    return { ok: true, email: existing.email, displayName: existing.displayName ?? normalized };
  }
  const demo = DEMO_PARTNERS.find((p) => p.email.toLowerCase() === normalized && p.pin === pin);
  if (demo) {
    if (!data.partners[normalized]) {
      data.partners[normalized] = {
        email: normalized,
        displayName: demo.displayName,
        pin: demo.pin,
        points: 0,
        lifetimePoints: 0,
        attendance: [],
        redemptions: [],
      };
      save(data);
    }
    return { ok: true, email: normalized, displayName: demo.displayName };
  }
  if (!existing) {
    data.partners[normalized] = {
      email: normalized,
      displayName: normalized,
      pin,
      points: 0,
      lifetimePoints: 0,
      attendance: [],
      redemptions: [],
    };
    save(data);
    return { ok: true, email: normalized, displayName: normalized };
  }
  return null;
}

export function storeGetPartner(email: string): PartnerState | null {
  const data = load();
  const p = data.partners[email.toLowerCase()];
  if (!p) return null;
  const { pin: _, ...state } = p;
  return state;
}

export function storeRecordAttendance(email: string, workshopId: string, date: string): { ok: boolean; points: number; message?: string } | null {
  const dateStr = date.slice(0, 10);
  const data = load();
  const p = data.partners[email.toLowerCase()];
  if (!p) return null;
  const workshop = EMBEDDED_WORKSHOPS.find((w) => w.id === workshopId);
  if (!workshop) return null;
  const exists = p.attendance.some((a) => a.workshopId === workshopId && a.date?.slice(0, 10) === dateStr);
  if (exists) return { ok: false, message: "Attendance already recorded for this workshop on that date.", points: 0 };
  const entry: AttendanceEntry = {
    id: uuid(),
    workshopId,
    workshopTitle: workshop.title,
    date: dateStr,
    points: workshop.points,
    recordedAt: new Date().toISOString(),
  };
  p.attendance.unshift(entry);
  p.points += workshop.points;
  p.lifetimePoints = (p.lifetimePoints ?? 0) + workshop.points;
  save(data);
  return { ok: true, points: workshop.points, message: `Recorded attendance. +${workshop.points} points.` };
}

export function storeRedeemReward(email: string, rewardId: string): { ok: boolean; remainingPoints?: number } | null {
  const data = load();
  const p = data.partners[email.toLowerCase()];
  if (!p) return null;
  const reward = EMBEDDED_REWARDS.find((r) => r.id === rewardId);
  if (!reward || p.points < reward.cost) return null;
  const entry: RedemptionEntry = {
    id: uuid(),
    rewardId,
    rewardName: reward.name,
    cost: reward.cost,
    redeemedAt: new Date().toISOString(),
  };
  p.redemptions.unshift(entry);
  p.points -= reward.cost;
  save(data);
  return { ok: true, remainingPoints: p.points };
}

export function storeResetPartner(email: string): boolean {
  const data = load();
  const p = data.partners[email.toLowerCase()];
  if (!p) return false;
  p.points = 0;
  p.lifetimePoints = 0;
  p.attendance = [];
  p.redemptions = [];
  save(data);
  return true;
}

export function storeExportPartner(email: string): object | null {
  const p = storeGetPartner(email);
  if (!p) return null;
  return {
    partner: { email: p.email, displayName: p.displayName },
    points: p.points,
    lifetimePoints: p.lifetimePoints,
    attendance: p.attendance,
    redemptions: p.redemptions,
    exportedAt: new Date().toISOString(),
  };
}
