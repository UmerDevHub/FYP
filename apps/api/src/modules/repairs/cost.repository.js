import { db } from '../../config/db.js';

// SQL only. A consignment car has no purchase price, so its cost is the repairs alone.
export async function findAcquisitionCost(vehicleId) {
  const result = await db.raw(
    `
    SELECT
      acquisitions.type,
      acquisitions.purchase_price,
      acquisitions.commission_percent,
      COALESCE(repairs.total, 0)::numeric(12, 2) AS repair_total,
      (COALESCE(acquisitions.purchase_price, 0) + COALESCE(repairs.total, 0))::numeric(12, 2)
        AS acquisition_cost
    FROM acquisitions
    LEFT JOIN (
      SELECT vehicle_id, SUM(amount) AS total FROM repair_costs GROUP BY vehicle_id
    ) repairs ON repairs.vehicle_id = acquisitions.vehicle_id
    WHERE acquisitions.vehicle_id = ?
    `,
    [vehicleId],
  );
  const row = result.rows[0];
  if (!row) return undefined;
  // raw() answers with the column names of the database.
  return {
    type: row.type,
    purchasePrice: row.purchase_price,
    commissionPercent: row.commission_percent,
    repairTotal: row.repair_total,
    acquisitionCost: row.acquisition_cost,
  };
}
