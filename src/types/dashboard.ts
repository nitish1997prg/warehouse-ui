
import type { Pallet } from "./warehouse";

export interface DashboardSummary {
  storage_capacity: number;
  occupied_count: number;
  free_count: number;
  occupancy_percentage: number;

  total_pallets: number;
  active_pallet_count: number;
  unloaded_pallet_count: number;

  active_pallets: Pallet[];
  recently_unloaded: Pallet[];
}

export interface OccupancyHistoryEntry {
  date: string;
  occupied_count: number | null;
  free_count: number | null;
  has_snapshot: boolean;
}

export interface DashboardHistory {
  period_days: number;
  storage_capacity: number;
  history: OccupancyHistoryEntry[];
}
