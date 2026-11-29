// SQL only: the selling price and its changes.
export function lockVehicle(trx, vehicleId) {
  return trx('vehicles').where({ id: vehicleId }).forUpdate().first();
}

export function updateSellingPrice(trx, vehicleId, sellingPrice) {
  return trx('vehicles').where({ id: vehicleId }).update({ sellingPrice, updatedAt: trx.fn.now() });
}

export function insertPriceChange(trx, priceChange) {
  return trx('priceChanges').insert(priceChange);
}
