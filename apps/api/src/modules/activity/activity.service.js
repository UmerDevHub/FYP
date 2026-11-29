import { countLog, findLog } from './activity.repository.js';

// FR-AD-06: one page of the log, newest first.
export async function listActivity(filters) {
  const total = await countLog(filters);
  const entries = await findLog(filters);
  const totalPages = Math.ceil(total / filters.limit);
  return { data: entries, meta: { page: filters.page, limit: filters.limit, total, totalPages } };
}
