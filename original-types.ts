export type WorkshopType = "workshop" | "talk" | "custom";

export interface Workshop {
  id: string;
  type: WorkshopType;
  title: string;
  description: string;
  tags?: string[];
  includes?: string[];
  points: number;
}

export interface Reward {
  id: string;
  name: string;
  description?: string;
  cost: number;
}

export interface AttendanceEntry {
  id: string;
  workshopId: string;
  workshopTitle: string;
  date: string;
  points: number;
  recordedAt: string;
}

export interface RedemptionEntry {
  id: string;
  rewardId: string;
  rewardName: string;
  cost: number;
  redeemedAt: string;
}

export interface PartnerState {
  email: string;
  displayName: string | null;
  points: number;
  lifetimePoints: number;
  attendance: AttendanceEntry[];
  redemptions: RedemptionEntry[];
}
