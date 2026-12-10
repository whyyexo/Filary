import type { DropdownAnchor } from '@/components/home/HomeDropdownPortal';

export const PERIOD_MENU_WIDTH = 88;
const MENU_GAP = 8;
const EDGE_PAD = 12;
const ITEM_H = 40;
const MENU_V_PAD = 8;

export function estimateSimpleMenuHeight(itemCount: number) {
  return MENU_V_PAD * 2 + itemCount * ITEM_H;
}

export function computeSimpleMenuPlacementBelow({
  anchor,
  menuHeight,
  menuWidth = PERIOD_MENU_WIDTH,
  windowWidth,
  align = 'end',
}: {
  anchor: DropdownAnchor;
  menuHeight: number;
  menuWidth?: number;
  windowWidth: number;
  align?: 'start' | 'end';
}) {
  const top = anchor.y + anchor.height + MENU_GAP;
  let left = align === 'start' ? anchor.x : anchor.x + anchor.width - menuWidth;
  const minLeft = EDGE_PAD;
  const maxLeft = windowWidth - EDGE_PAD - menuWidth;
  left = Math.max(minLeft, Math.min(left, maxLeft));

  return { top, left, width: menuWidth };
}
