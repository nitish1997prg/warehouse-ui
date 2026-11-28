
export type LocationState =
  | "FREE"
  | "OCCUPIED"
  | "TRANSFER";

export type PalletStatus =
  | "ACTIVE"
  | "UNLOADED";

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  location_code: string | null;
  status: PalletStatus;
  created_at: string;
  updated_at: string;
  unloaded_at: string | null;
}

export interface WarehouseLocation {
  code: string;
  is_transfer: boolean;
  state: LocationState;
  is_occupied: boolean;
  pallet: Pallet | null;
}
