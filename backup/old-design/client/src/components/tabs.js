// The one look of every tab row: a soft grey track, the chosen tab a white chip on it.
export const TAB_LIST =
  'inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-petrol-tint p-1 [scrollbar-width:none]';

export function tabClass(isActive) {
  const look = isActive
    ? 'bg-white font-semibold text-petrol shadow-[0_1px_2px_rgb(16_16_24/0.08)]'
    : 'font-medium text-muted hover:text-petrol';
  return `inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 text-[13px] whitespace-nowrap transition-colors duration-150 max-sm:[&_svg]:hidden ${look}`;
}
