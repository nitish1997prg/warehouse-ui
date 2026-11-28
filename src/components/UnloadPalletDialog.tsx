
import { useState } from "react";

import { apiRequest } from "../api/client";

import type {
  WarehouseLocation,
  Pallet,
} from "../types/warehouse";


interface UnloadPalletDialogProps {
  location: WarehouseLocation;
  onClose: () => void;
  onSuccess: (pallet: Pallet) => void;
}


interface UnloadResponse {
  message: string;
  pallet: Pallet;
}


export default function UnloadPalletDialog({
  location,
  onClose,
  onSuccess,
}: UnloadPalletDialogProps) {

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");


  const pallet = location.pallet;


  async function handleUnload() {

    if (!pallet) {
      setError("There is no pallet at this location.");
      return;
    }

    setError("");
    setLoading(true);

    try {

      const response = await apiRequest<UnloadResponse>(
        `/api/locations/${encodeURIComponent(location.code)}/unload/`,
        {
          method: "POST",
        }
      );

      onSuccess(response.pallet);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to unload pallet. Please try again."
      );

    } finally {

      setLoading(false);

    }
  }


  return (

    <div className="modal-backdrop">

      <section
        className="operation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="unload-dialog-title"
      >

        <div className="modal-header">

          <div>
            <h2 id="unload-dialog-title">
              Unload pallet
            </h2>

            <p>
              Confirm removal of this pallet from warehouse stock.
            </p>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
          >
            ×
          </button>

        </div>


        {pallet ? (

          <div className="unload-pallet-summary">

            <div className="unload-location">
              <span>Storage location</span>
              <strong>{location.code}</strong>
            </div>

            <div className="detail-field">
              <span>Pallet number</span>
              <strong>{pallet.pallet_number}</strong>
            </div>

            <div className="detail-field">
              <span>Barcode</span>
              <strong>{pallet.barcode}</strong>
            </div>

            <div className="detail-field">
              <span>Product</span>
              <strong>{pallet.product_name}</strong>
            </div>

            <div className="detail-field">
              <span>Quantity</span>
              <strong>{pallet.quantity.toLocaleString()}</strong>
            </div>

          </div>

        ) : (

          <div className="operation-error">
            No active pallet is associated with this location.
          </div>

        )}


        <div className="unload-warning">
          The pallet will leave active warehouse stock.
          Its historical record will be preserved.
        </div>


        {error && (

          <div
            className="operation-error"
            role="alert"
          >
            {error}
          </div>

        )}


        <div className="modal-actions">

          <button
            type="button"
            className="secondary-button"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>


          <button
            type="button"
            className="danger-button"
            onClick={handleUnload}
            disabled={loading || !pallet}
          >
            {loading ? "Unloading..." : "Confirm unload"}
          </button>

        </div>

      </section>

    </div>

  );

}
