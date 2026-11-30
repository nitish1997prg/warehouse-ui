
import { useEffect, useState } from "react";

import { apiRequest } from "../api/client";

import type { Shuttle } from "../types/management";


const POLLING_INTERVAL = 15000;


function formatDate(value: string): string {
  return new Date(value).toLocaleString("en-IN");
}


function getStatusLabel(status: Shuttle["status"]): string {

  const labels = {
    IDLE: "Idle",
    MAINTENANCE: "Under maintenance",
    OFFLINE: "Offline",
  };

  return labels[status];
}


export default function ShuttlePage() {

  const [shuttle, setShuttle] = useState<Shuttle | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refreshVersion, setRefreshVersion] = useState(0);


  useEffect(() => {

    let active = true;
    let requestInFlight = false;
    let controller: AbortController | null = null;


    async function fetchShuttle() {

      if (!active || requestInFlight) {
        return;
      }

      requestInFlight = true;
      controller = new AbortController();

      try {

        const response = await apiRequest<Shuttle>(
          "/api/shuttle/",
          {
            signal: controller.signal,
          }
        );

        if (!active) return;

        setShuttle(response);
        setError("");

      } catch (err) {

        if (
          active &&
          !(err instanceof DOMException &&
            err.name === "AbortError")
        ) {

          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve shuttle status."
          );

        }

      } finally {

        requestInFlight = false;

        if (active) {
          setLoading(false);
        }

      }
    }


    void fetchShuttle();

    const interval = window.setInterval(
      () => void fetchShuttle(),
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


  if (loading && !shuttle) {

    return (
      <div className="shuttle-loading">
        Loading shuttle information...
      </div>
    );

  }


  if (!shuttle) {

    return (

      <section className="shuttle-page">

        <div className="shuttle-header">
          <h1>Shuttle Status</h1>
          <p>Warehouse shuttle information.</p>
        </div>

        <div className="shuttle-error" role="alert">

          <p>
            {error || "Shuttle information is unavailable."}
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={handleRefresh}
          >
            Retry
          </button>

        </div>

      </section>

    );

  }


  const batteryClass =
    shuttle.battery_percentage <= 20
      ? "battery-low"
      : shuttle.battery_percentage <= 50
        ? "battery-medium"
        : "battery-good";


  return (

    <section className="shuttle-page">

      <div className="shuttle-header">

        <div>

          <span className="section-label">
            WAREHOUSE MANAGEMENT
          </span>

          <h1>Shuttle Status</h1>

          <p>
            Current information about the warehouse shuttle.
          </p>

        </div>


        <button
          type="button"
          className="refresh-button"
          onClick={handleRefresh}
        >
          Refresh status
        </button>

      </div>


      {error && (

        <div className="shuttle-warning" role="alert">
          Unable to refresh shuttle information.
          Showing the last successfully loaded information.
        </div>

      )}


      <div className="shuttle-card">

        <div className="shuttle-card-heading">

          <div>
            <span className="section-label">
              SHUTTLE IDENTIFICATION
            </span>

            <h2>{shuttle.identifier}</h2>
          </div>

          <span
            className={`shuttle-status ${shuttle.status.toLowerCase()}`}
          >
            {getStatusLabel(shuttle.status)}
          </span>

        </div>


        <div className="shuttle-information">

          <div className="shuttle-information-item">

            <span>Shuttle identifier</span>

            <strong>{shuttle.identifier}</strong>

          </div>


          <div className="shuttle-information-item">

            <span>Current status</span>

            <strong>{getStatusLabel(shuttle.status)}</strong>

          </div>


          <div className="shuttle-information-item">

            <span>Battery percentage</span>

            <strong>{shuttle.battery_percentage}%</strong>

          </div>


          <div className="shuttle-information-item">

            <span>Last updated</span>

            <strong>{formatDate(shuttle.updated_at)}</strong>

          </div>

        </div>


        <div className="battery-section">

          <div className="battery-heading">

            <span>Battery level</span>

            <strong>{shuttle.battery_percentage}%</strong>

          </div>


          <div
            className="battery-track"
            role="progressbar"
            aria-label="Shuttle battery level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={shuttle.battery_percentage}
          >

            <div
              className={`battery-fill ${batteryClass}`}
              style={{
                width: `${shuttle.battery_percentage}%`,
              }}
            />

          </div>


          <p className="battery-description">
            {shuttle.battery_percentage <= 20
              ? "Battery level is low."
              : shuttle.battery_percentage <= 50
                ? "Battery level is moderate."
                : "Battery level is good."}
          </p>

        </div>


        <div className="shuttle-footer">
          Shuttle information is retrieved from the warehouse database.
          It refreshes automatically every 15 seconds.
        </div>

      </div>

    </section>

  );

}
