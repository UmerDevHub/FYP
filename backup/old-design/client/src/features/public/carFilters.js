import { carListSchema } from '@v360/shared/schemas';

// Reads the filters from the page address (FR-CU-02). A bad value is dropped, so an old or broken
// link still opens the list.
export function readFilters(searchParams) {
  const filters = {};
  for (const [name, schema] of Object.entries(carListSchema.shape)) {
    let result = schema.safeParse(searchParams.get(name) ?? undefined);
    if (!result.success) {
      // No value: this gives the default of sort, page and limit.
      result = schema.safeParse(undefined);
    }
    if (result.data !== undefined) {
      filters[name] = result.data;
    }
  }
  return filters;
}

// The other way round: only the filters that hold a value go into the address.
export function writeFilters(filters) {
  const searchParams = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') {
      searchParams.set(name, value);
    }
  }
  return searchParams;
}
