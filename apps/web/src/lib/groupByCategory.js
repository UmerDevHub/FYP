// Groups checklist items (or report results) by category, keeping their order.
export function groupByCategory(items) {
  const groups = [];
  for (const item of items) {
    let group = groups.find((existing) => existing.category === item.category);
    if (!group) {
      group = { category: item.category, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }
  return groups;
}
