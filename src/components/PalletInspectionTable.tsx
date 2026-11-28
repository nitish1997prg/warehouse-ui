
import type { Pallet } from "../types/warehouse";


interface PalletInspectionTableProps {
  title: string;
  pallets: Pallet[];
  emptyMessage: string;
  showUnloadedAt?: boolean;
}


function formatDate(value: string | null): string {

  if (!value) {
    return "N/A";
  }

  return new Date(value).toLocaleString("en-IN");
}


export default function PalletInspectionTable({
  title,
  pallets,
  emptyMessage,
  showUnloadedAt = false,
}: PalletInspectionTableProps) {

  return (

    <section className="inspection-card">

      <div className="inspection-heading">

        <h2>{title}</h2>

        <span className="inspection-count">
          {pallets.length}
        </span>

      </div>


      {pallets.length === 0 ? (

        <div className="dashboard-empty-state">
          {emptyMessage}
        </div>

      ) : (

        <div className="inspection-table-wrapper">

          <table className="inspection-table">

            <thead>

              <tr>
                <th>Pallet</th>
                <th>Product</th>
                <th>Barcode</th>
                <th>Quantity</th>
                <th>Location</th>

                {showUnloadedAt && (
                  <th>Unloaded at</th>
                )}

              </tr>

            </thead>


            <tbody>

              {pallets.map(pallet => (

                <tr key={pallet.id}>

                  <td>
                    <strong>{pallet.pallet_number}</strong>
                  </td>

                  <td>{pallet.product_name}</td>

                  <td>{pallet.barcode}</td>

                  <td>{pallet.quantity.toLocaleString()}</td>

                  <td>
                    {pallet.location_code ?? "—"}
                  </td>

                  {showUnloadedAt && (

                    <td>
                      {formatDate(pallet.unloaded_at)}
                    </td>

                  )}

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </section>

  );

}
