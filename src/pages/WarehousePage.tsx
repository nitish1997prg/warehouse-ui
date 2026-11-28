
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { apiRequest } from "../api/client";

import type {
  WarehouseLocation,
} from "../types/warehouse";

import { useAuth } from "../auth/AuthContext";

import LoadPalletDialog from "../components/LoadPalletDialog";

import UnloadPalletDialog from "../components/UnloadPalletDialog";

import type { Pallet } from "../types/warehouse";


const COLUMNS = ["A", "B", "C", "D", "E"];

const ROWS = [1, 2, 3, 4, 5];

const POLLING_INTERVAL = 3000;


function getStateLabel(
  location: WarehouseLocation
): string {

  if (location.state === "TRANSFER") {
    return "TRANSFER";
  }

  if (location.state === "OCCUPIED") {
    return "OCCUPIED";
  }

  return "FREE";
}


function formatDate(value: string | null): string {

  if (!value) {
    return "N/A";
  }

  return new Date(value).toLocaleString();
}


export default function WarehousePage() {

  const [locations, setLocations] = useState<
    WarehouseLocation[]
  >([]);

  const [selectedCode, setSelectedCode] = useState<
    string | null
  >(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [lastUpdated, setLastUpdated] = useState<
    Date | null
  >(null);

  const [refreshVersion, setRefreshVersion] = useState(0);

  const { user } = useAuth();

  const [showLoadDialog, setShowLoadDialog] = useState(false);

  const [showUnloadDialog, setShowUnloadDialog] = useState(false);

  const canOperateStock =
    user?.role === "ADMIN" ||
    user?.role === "TECHNICIAN";


  // Create a lookup map for quick location access.
  const locationMap = useMemo(() => {

    return new Map(
      locations.map(location => [
        location.code,
        location,
      ])
    );

  }, [locations]);


  // Derive occupancy statistics from the API data.
  const occupiedCount = locations.filter(
    location =>
      !location.is_transfer &&
      location.is_occupied
  ).length;

  const freeCount = locations.filter(
    location => location.state === "FREE"
  ).length;

  const occupancyPercentage = (
    locations.length > 0
      ? ((occupiedCount / 24) * 100).toFixed(1)
      : "0.0"
  );


  // Keep the selected location when the map refreshes.
  const selectedLocation = selectedCode
    ? locationMap.get(selectedCode) ?? null
    : null;


  // Poll the warehouse API every three seconds.
  useEffect(() => {

    let active = true;

    let requestInFlight = false;

    let controller: AbortController | null = null;


    async function fetchLocations() {

      if (requestInFlight || !active) {
        return;
      }

      requestInFlight = true;

      controller = new AbortController();

      try {

        const response = await apiRequest<
          WarehouseLocation[]
        >(
          "/api/locations/",
          {
            method: "GET",
            signal: controller.signal,
          }
        );


        // Verify that the API returned the expected structure.
        if (!Array.isArray(response)) {
          throw new Error(
            "Invalid warehouse API response."
          );
        }

        if (response.length !== 25) {
          throw new Error(
            `Expected 25 warehouse locations, received ${response.length}.`
          );
        }


        if (active) {

          setLocations(response);

          setLastUpdated(new Date());

          setError(null);

        }

      } catch (err) {

        // Keep previously loaded warehouse data visible
        // when a temporary network error occurs.
        if (
          active &&
          !(err instanceof DOMException &&
            err.name === "AbortError")
        ) {

          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve warehouse data."
          );
        }

      } finally {

        if (active) {

          requestInFlight = false;

          setLoading(false);
        }
      }
    }


    // Initial fetch.
    void fetchLocations();


    // Automatic refresh.
    const interval = window.setInterval(
      () => void fetchLocations(),
      POLLING_INTERVAL
    );


    return () => {

      active = false;

      window.clearInterval(interval);

      controller?.abort();

    };

  }, [refreshVersion]);


  function handleRefresh() {

    setRefreshVersion(previous => previous + 1);
  }

  function handleLoadSuccess(pallet: Pallet) {

    setShowLoadDialog(false);

    // Select the destination location.
    setSelectedCode(pallet.location_code);

    // Immediately refresh the map.
    handleRefresh();
  }


  function handleUnloadSuccess() {

      setShowUnloadDialog(false);

      // Keep the currently selected location.
      // Its state will change to FREE after refreshing.
      handleRefresh();
  }


  function renderLocationTile(
    code: string
  ) {

    const location = locationMap.get(code);

    // Show an unavailable tile if a location is missing.
    if (!location) {

      return (
        <div
          key={code}
          className="location-tile unavailable"
        >
          <strong>{code}</strong>
          <span>UNAVAILABLE</span>
        </div>
      );
    }


    const isSelected = selectedCode === code;

    const stateClass = location.state.toLowerCase();


    return (

      <button
        key={code}
        type="button"
        className={[
          "location-tile",
          stateClass,
          isSelected ? "selected" : "",
        ].join(" ")}

        onClick={() => setSelectedCode(code)}

        aria-pressed={isSelected}

        aria-label={
          `Location ${code}: ${getStateLabel(location)}`
        }
      >

        <strong className="location-code">
          {location.code}
        </strong>

        <span className="location-state">
          {getStateLabel(location)}
        </span>

        {location.pallet && (
          <span className="location-pallet">
            {location.pallet.pallet_number}
          </span>
        )}

        {location.is_transfer && (
          <span className="location-extra">
            ENTRY / EXIT
          </span>
        )}

      </button>

    );
  }


  function renderLocationDetails() {

    if (!selectedLocation) {

      return (

        <div className="location-empty-state">

          <h3>No location selected</h3>

          <p>
            Select a warehouse location to inspect
            its current status and pallet information.
          </p>

        </div>

      );
    }


    const { pallet } = selectedLocation;


    return (

      <div className="location-details">

        <div className="details-heading">

          <div>
            <span className="section-label">
              SELECTED LOCATION
            </span>

            <h3>{selectedLocation.code}</h3>
          </div>

          <span
            className={`state-badge ${
              selectedLocation.state.toLowerCase()
            }`}
          >
            {getStateLabel(selectedLocation)}
          </span>

        </div>


        {selectedLocation.is_transfer ? (

          <div className="details-message">
            <h4>Transfer point</h4>

            <p>
              A1 is the warehouse entry and exit point.
              It is not a storage location.
            </p>
          </div>

        ) : pallet ? (

          <div className="pallet-information">

            <h4>Pallet information</h4>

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

            <div className="detail-field">
              <span>Location</span>
              <strong>{pallet.location_code}</strong>
            </div>

            <div className="detail-field">
              <span>Status</span>
              <strong>{pallet.status}</strong>
            </div>

            <div className="detail-field">
              <span>Created at</span>
              <strong>{formatDate(pallet.created_at)}</strong>
            </div>

            <div className="detail-field">
              <span>Last updated</span>
              <strong>{formatDate(pallet.updated_at)}</strong>
            </div>

            {/* Unload button: Admin and Technician only */}
            {canOperateStock && (
              <div className="location-operation-actions">

                <button
                  type="button"
                  className="danger-button"
                  onClick={() => setShowUnloadDialog(true)}
                >
                  Unload pallet
                </button>

              </div>
            )}

          </div>

          

        ) : (

          <div className="details-message">

            <h4>Available storage location</h4>

            <p>
              This location is currently free.
              No pallet is assigned to it.
            </p>

          </div>

        )}

      </div>

    );
  }


  if (loading && locations.length === 0) {

    return (
      <div className="warehouse-loading">
        Loading warehouse map...
      </div>
    );

  }


  return (

    <section className="warehouse-page">

      {/* Page heading */}

      <div className="warehouse-header">

        <div>

          <span className="section-label">
            WAREHOUSE MANAGEMENT
          </span>

          <h1>Warehouse Map</h1>

          <p>
            Monitor storage occupancy and inspect pallet placement.
          </p>

        </div>


        <div className="warehouse-header-actions">

          {/* Only Admin and Technician can load pallets */}
          {canOperateStock && (

            <button
              type="button"
              className="primary-button"
              onClick={() => setShowLoadDialog(true)}
            >
              + Load pallet
            </button>

          )}


          {/* All roles can refresh the map */}
          <button
            type="button"
            className="refresh-button"
            onClick={handleRefresh}
          >
            Refresh map
          </button>

        </div>

      </div>


      {/* API error */}

      {error && (

        <div
          className="warehouse-error"
          role="alert"
        >
          Unable to refresh the warehouse map: {error}
        </div>

      )}


      {/* Occupancy summary */}

      <div className="warehouse-statistics">

        <div className="warehouse-stat-card">

          <span>Total storage capacity</span>

          <strong>24</strong>

        </div>


        <div className="warehouse-stat-card occupied-stat">

          <span>Occupied locations</span>

          <strong>{occupiedCount}</strong>

        </div>


        <div className="warehouse-stat-card free-stat">

          <span>Free locations</span>

          <strong>{freeCount}</strong>

        </div>


        <div className="warehouse-stat-card">

          <span>Occupancy</span>

          <strong>{occupancyPercentage}%</strong>

        </div>

      </div>


      {/* Main content */}

      <div className="warehouse-content">

        <div className="warehouse-map-card">

          <div className="map-card-heading">

            <div>
              <h2>Storage layout</h2>

              <p>
                Columns A–E · Rows 1–5
              </p>
            </div>

            <span className="live-indicator">
              LIVE
            </span>

          </div>


          {/* Column labels */}

          <div className="warehouse-grid-wrapper">

            <div className="grid-column-labels">

              <span></span>

              {COLUMNS.map(column => (

                <span key={column}>
                  {column}
                </span>

              ))}

            </div>


            {/* 5 x 5 warehouse grid */}

            <div className="warehouse-grid">

              {ROWS.map(row => (

                <div
                  className="warehouse-grid-row"
                  key={row}
                >

                  <span className="grid-row-label">
                    {row}
                  </span>

                  {COLUMNS.map(column =>
                    renderLocationTile(
                      `${column}${row}`
                    )
                  )}

                </div>

              ))}

            </div>

          </div>


          {/* Legend */}

          <div className="warehouse-legend">

            <div>
              <span className="legend-indicator free"></span>
              <span>Free</span>
            </div>

            <div>
              <span className="legend-indicator occupied"></span>
              <span>Occupied</span>
            </div>

            <div>
              <span className="legend-indicator transfer"></span>
              <span>Transfer point</span>
            </div>

          </div>


          <div className="map-footer">

            <span>
              Refreshes automatically every 3 seconds.
            </span>

            <span>
              {lastUpdated
                ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
                : "Waiting for data..."}
            </span>

          </div>

        </div>


        {/* Selected location panel */}

        <aside className="location-details-card">

          {renderLocationDetails()}

        </aside>

      </div>

      {/* Load dialog */}

      {showLoadDialog && canOperateStock && (

        <LoadPalletDialog
          locations={locations}

          initialDestination={
            selectedLocation?.state === "FREE"
              ? selectedLocation.code
              : undefined
          }

          onClose={() => setShowLoadDialog(false)}

          onSuccess={handleLoadSuccess}
        />

      )}


      {/* Unload dialog */}

      {showUnloadDialog &&
      canOperateStock &&
      selectedLocation &&
      selectedLocation.pallet && (

        <UnloadPalletDialog
          location={selectedLocation}

          onClose={() => setShowUnloadDialog(false)}

          onSuccess={handleUnloadSuccess}
        />

      )}

    </section>

  );

}
