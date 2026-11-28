
import {
  useEffect,
  useState,
} from "react";

import { apiRequest } from "../api/client";

import type {
  DashboardSummary,
  DashboardHistory,
} from "../types/dashboard";

import OccupancyChart from "../components/OccupancyChart";

import PalletInspectionTable from "../components/PalletInspectionTable";


const POLLING_INTERVAL = 15000;


export default function DashboardPage() {

  const [summary, setSummary] = useState<
    DashboardSummary | null
  >(null);

  const [history, setHistory] = useState<
    DashboardHistory | null
  >(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [lastUpdated, setLastUpdated] = useState<
    Date | null
  >(null);

  const [refreshVersion, setRefreshVersion] = useState(0);


  useEffect(() => {

    let active = true;

    let requestInFlight = false;

    let controller: AbortController | null = null;


    async function fetchDashboard() {

      if (!active || requestInFlight) {
        return;
      }

      requestInFlight = true;

      controller = new AbortController();

      try {

        const [summaryResponse, historyResponse] =
          await Promise.all([

            apiRequest<DashboardSummary>(
              "/api/dashboard/summary/",
              {
                signal: controller.signal,
              }
            ),

            apiRequest<DashboardHistory>(
              "/api/dashboard/history/",
              {
                signal: controller.signal,
              }
            ),

          ]);


        if (!active) {
          return;
        }


        setSummary(summaryResponse);

        setHistory(historyResponse);

        setLastUpdated(new Date());

        setError(null);


      } catch (err) {

        if (
          active &&
          !(err instanceof DOMException &&
            err.name === "AbortError")
        ) {

          setError(
            err instanceof Error
              ? err.message
              : "Unable to load dashboard information."
          );

        }

      } finally {

        requestInFlight = false;

        if (active) {
          setLoading(false);
        }

      }

    }


    // Initial dashboard fetch.
    void fetchDashboard();


    // Refresh periodically while the page is active.
    const interval = window.setInterval(
      () => void fetchDashboard(),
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


  if (loading && !summary) {

    return (
      <div className="dashboard-loading">
        Loading auditor dashboard...
      </div>
    );

  }


  if (!summary || !history) {

    return (

      <section className="dashboard-page">

        <h1>Auditor Dashboard</h1>

        <div className="dashboard-error" role="alert">

          <p>
            {error || "Dashboard information is unavailable."}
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


  return (

    <section className="dashboard-page">


      {/* Heading */}

      <div className="dashboard-header">

        <div>

          <span className="section-label">
            WAREHOUSE MANAGEMENT
          </span>

          <h1>Auditor Dashboard</h1>

          <p>
            Monitor warehouse occupancy and inspect pallet inventory.
          </p>

        </div>


        <button
          type="button"
          className="refresh-button"
          onClick={handleRefresh}
        >
          Refresh dashboard
        </button>

      </div>


      {error && (

        <div
          className="dashboard-warning"
          role="alert"
        >
          Unable to refresh dashboard data: {error}.
          Showing the last successfully loaded information.
        </div>

      )}


      {/* Main statistics */}

      <div className="dashboard-statistics">


        <div className="dashboard-stat-card">

          <span>Storage capacity</span>

          <strong>
            {summary.storage_capacity}
          </strong>

          <small>
            Total storage locations
          </small>

        </div>


        <div className="dashboard-stat-card occupied-card">

          <span>Occupied locations</span>

          <strong>
            {summary.occupied_count}
          </strong>

          <small>
            Currently storing pallets
          </small>

        </div>


        <div className="dashboard-stat-card free-card">

          <span>Free locations</span>

          <strong>
            {summary.free_count}
          </strong>

          <small>
            Available for storage
          </small>

        </div>


        <div className="dashboard-stat-card">

          <span>Occupancy percentage</span>

          <strong>
            {summary.occupancy_percentage}%
          </strong>

          <small>
            Current warehouse utilisation
          </small>

        </div>


      </div>


      {/* Additional pallet statistics */}

      <div className="dashboard-pallet-metrics">

        <div className="pallet-metric">

          <span>Total pallet records</span>

          <strong>
            {summary.total_pallets}
          </strong>

        </div>


        <div className="pallet-metric">

          <span>Active pallets</span>

          <strong>
            {summary.active_pallet_count}
          </strong>

        </div>


        <div className="pallet-metric">

          <span>Unloaded pallets</span>

          <strong>
            {summary.unloaded_pallet_count}
          </strong>

        </div>

      </div>


      {/* Occupancy history chart */}

      <section className="dashboard-chart-card">

        <div className="dashboard-section-heading">

          <div>

            <h2>Seven-day occupancy history</h2>

            <p>
              Daily occupied and free storage capacity.
            </p>

          </div>


          <span className="history-badge">
            Last 7 days
          </span>

        </div>


        <div className="chart-legend">

          <div>
            <span className="chart-legend-box occupied"></span>
            Occupied
          </div>

          <div>
            <span className="chart-legend-box free"></span>
            Free
          </div>

        </div>


        <OccupancyChart
          history={history.history}
          capacity={history.storage_capacity}
        />


        <p className="chart-description">
          Each complete bar represents the warehouse's
          full storage capacity. Historical sample records
          are separate from the current occupancy figures.
          Missing snapshots are shown as unavailable.
        </p>

      </section>


      {/* Active pallets */}

      <PalletInspectionTable
        title="Currently stored pallets"
        pallets={summary.active_pallets}
        emptyMessage="There are currently no active pallets."
      />


      {/* Recently unloaded pallets */}

      <PalletInspectionTable
        title="Recently unloaded pallets"
        pallets={summary.recently_unloaded}
        emptyMessage="No unloaded pallets to display."
        showUnloadedAt
      />


      {/* Footer */}

      <div className="dashboard-footer">

        <span>
          {lastUpdated
            ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
            : "Waiting for dashboard data..."}
        </span>

        <span>
          Automatically refreshes every 15 seconds.
        </span>

      </div>


    </section>

  );

}
