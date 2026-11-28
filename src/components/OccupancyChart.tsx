
import type {
  OccupancyHistoryEntry,
} from "../types/dashboard";


interface OccupancyChartProps {
  history: OccupancyHistoryEntry[];
  capacity: number;
}


const CHART_WIDTH = 760;
const CHART_HEIGHT = 300;

const MARGIN = {
  top: 20,
  right: 20,
  bottom: 50,
  left: 45,
};


function formatDate(value: string): string {
  // Append local midnight to avoid date shifts caused
  // by parsing a date-only string as UTC.
  const date = new Date(`${value}T00:00:00`);

  return date.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });
}


export default function OccupancyChart({
  history,
  capacity,
}: OccupancyChartProps) {

  const plotWidth =
    CHART_WIDTH - MARGIN.left - MARGIN.right;

  const plotHeight =
    CHART_HEIGHT - MARGIN.top - MARGIN.bottom;

  const bottomY = MARGIN.top + plotHeight;

  const yPosition = (value: number) =>
    bottomY - (value / capacity) * plotHeight;

  const ticks = [
    0,
    capacity / 4,
    capacity / 2,
    (capacity * 3) / 4,
    capacity,
  ];

  const barStep =
    history.length > 0
      ? plotWidth / history.length
      : plotWidth;

  const barWidth = Math.min(52, barStep * 0.55);


  return (

    <div className="occupancy-chart-wrapper">

      {history.length === 0 ? (

        <div className="dashboard-empty-state">
          No occupancy history available.
        </div>

      ) : (

        <>

          <svg
            className="occupancy-chart"
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            role="img"
            aria-label="Seven-day stacked chart showing occupied and free warehouse storage locations"
          >

            {/* Y-axis grid and labels */}

            {ticks.map((tick, index) => {

              const y = yPosition(tick);

              return (

                <g key={index}>

                  <line
                    x1={MARGIN.left}
                    x2={CHART_WIDTH - MARGIN.right}
                    y1={y}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray="4 4"
                  />

                  <text
                    x={MARGIN.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    fill="#64748B"
                    fontSize="11"
                  >
                    {Number.isInteger(tick)
                      ? tick
                      : tick.toFixed(1)}
                  </text>

                </g>
              );
            })}


            {/* Daily stacked columns */}

            {history.map((entry, index) => {

              const x = (
                MARGIN.left +
                index * barStep +
                (barStep - barWidth) / 2
              );


              const hasData =
                entry.has_snapshot &&
                entry.occupied_count !== null &&
                entry.free_count !== null;


              const occupied = entry.occupied_count ?? 0;
              const free = entry.free_count ?? 0;

              const occupiedHeight =
                (occupied / capacity) * plotHeight;

              const freeHeight =
                (free / capacity) * plotHeight;

              const occupiedY =
                bottomY - occupiedHeight;

              const freeY =
                occupiedY - freeHeight;


              return (

                <g key={entry.date}>

                  {hasData ? (

                    <>

                      <title>
                        {formatDate(entry.date)}: {occupied} occupied, {free} free
                      </title>

                      {/* Free capacity — green */}

                      <rect
                        x={x}
                        y={freeY}
                        width={barWidth}
                        height={freeHeight}
                        fill="#16A34A"
                        rx="3"
                      />

                      {/* Occupied capacity — red */}

                      <rect
                        x={x}
                        y={occupiedY}
                        width={barWidth}
                        height={occupiedHeight}
                        fill="#DC2626"
                        rx="3"
                      />

                    </>

                  ) : (

                    <text
                      x={x + barWidth / 2}
                      y={MARGIN.top + plotHeight / 2}
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="10"
                    >
                      No data
                    </text>

                  )}


                  {/* Date label */}

                  <text
                    x={x + barWidth / 2}
                    y={bottomY + 24}
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="11"
                  >
                    {formatDate(entry.date)}
                  </text>

                </g>

              );

            })}

          </svg>


          <div className="chart-axis-label">
            Number of storage locations (capacity: {capacity})
          </div>

        </>

      )}

    </div>

  );
}
