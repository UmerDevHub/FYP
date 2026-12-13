export function logActivity(trx, { userId, action, entityType, entityId, oldValue, newValue }) {
  let oldJson = null;
  if (oldValue !== undefined) {
    oldJson = JSON.stringify(oldValue);
  }

  let newJson = null;
  if (newValue !== undefined) {
    newJson = JSON.stringify(newValue);
  }

  return trx('activityLogs').insert({
    userId: userId,
    action: action,
    entityType: entityType,
    entityId: entityId,
    oldValue: oldJson,
    newValue: newJson,
  });
}
