
import { useState, type FormEvent } from "react";

import { apiRequest } from "../api/client";

import type {
  WarehouseLocation,
  Pallet,
} from "../types/warehouse";


interface LoadPalletDialogProps {
  locations: WarehouseLocation[];
  initialDestination?: string;
  onClose: () => void;
  onSuccess: (pallet: Pallet) => void;
}


export default function LoadPalletDialog({
  locations,
  initialDestination = "",
  onClose,
  onSuccess,
}: LoadPalletDialogProps) {

  const freeLocations = locations.filter(
    location =>
      location.state === "FREE" &&
      !location.is_transfer
  );


  const [palletNumber, setPalletNumber] = useState("");
  const [barcode, setBarcode] = useState("");
  const [productName, setProductName] = useState("");
  const [quantity, setQuantity] = useState("1");

  const [destination, setDestination] = useState(
    freeLocations.some(
      location => location.code === initialDestination
    )
      ? initialDestination
      : ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    setError("");

    const parsedQuantity = Number(quantity);

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1
    ) {
      setError("Quantity must be a positive integer.");
      return;
    }

    if (!freeLocations.some(
      location => location.code === destination
    )) {
      setError("Please select an available storage location.");
      return;
    }

    setLoading(true);

    try {

      const pallet = await apiRequest<Pallet>(
        "/api/pallets/load/",
        {
          method: "POST",
          body: JSON.stringify({
            pallet_number: palletNumber.trim(),
            barcode: barcode.trim(),
            product_name: productName.trim(),
            quantity: parsedQuantity,
            destination_location: destination,
          }),
        }
      );

      onSuccess(pallet);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load pallet. Please try again."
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
        aria-labelledby="load-dialog-title"
      >

        <div className="modal-header">

          <div>
            <h2 id="load-dialog-title">Load pallet</h2>

            <p>
              Enter pallet information and select
              a destination.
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


        <form onSubmit={handleSubmit}>

          <div className="form-field">

            <label htmlFor="pallet-number">
              Pallet number
            </label>

            <input
              id="pallet-number"
              type="text"
              value={palletNumber}
              onChange={e => setPalletNumber(e.target.value)}
              placeholder="e.g. PAL-2001"
              maxLength={50}
              required
              autoComplete="off"
              autoFocus
            />

          </div>


          <div className="form-field">

            <label htmlFor="pallet-barcode">
              Barcode
            </label>

            <input
              id="pallet-barcode"
              type="text"
              value={barcode}
              onChange={e => setBarcode(e.target.value)}
              placeholder="e.g. BC-2001"
              maxLength={100}
              required
              autoComplete="off"
            />

          </div>


          <div className="form-field">

            <label htmlFor="product-name">
              Product name
            </label>

            <input
              id="product-name"
              type="text"
              value={productName}
              onChange={e => setProductName(e.target.value)}
              placeholder="e.g. Mechanical Keyboard"
              maxLength={150}
              required
            />

          </div>


          <div className="form-field">

            <label htmlFor="pallet-quantity">
              Quantity
            </label>

            <input
              id="pallet-quantity"
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
              required
            />

          </div>


          <div className="form-field">

            <label htmlFor="destination-location">
              Destination location
            </label>

            <select
              id="destination-location"
              value={destination}
              onChange={e => setDestination(e.target.value)}
              required
              disabled={freeLocations.length === 0}
            >

              <option value="">
                Select a free location
              </option>

              {freeLocations.map(location => (

                <option
                  key={location.code}
                  value={location.code}
                >
                  {location.code}
                </option>

              ))}

            </select>

            {freeLocations.length === 0 && (

              <p className="field-hint">
                No free storage locations are currently available.
              </p>

            )}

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
              type="submit"
              className="primary-button"
              disabled={loading || freeLocations.length === 0}
            >
              {loading ? "Loading pallet..." : "Load pallet"}
            </button>

          </div>

        </form>

      </section>

    </div>

  );
}
