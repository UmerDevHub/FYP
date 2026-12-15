import { carListSchema } from '@v360/shared/schemas';

export function readFilters(searchParams) {
  const filters = {};
  for (const [name, schema] of Object.entries(carListSchema.shape)) {
    let result = schema.safeParse(searchParams.get(name) ?? undefined);
    if (!result.success) {
      result = schema.safeParse(undefined);
    }
    if (result.data !== undefined) {
      filters[name] = result.data;
    }
  }
  return filters;
}

export function writeFilters(filters) {
  const searchParams = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') {
      searchParams.set(name, value);
    }
  }
  return searchParams;
}
