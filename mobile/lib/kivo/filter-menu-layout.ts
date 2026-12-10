import type { DropdownAnchor } from '@/components/home/HomeDropdownPortal';

export const FILTER_MENU_WIDTH = 212;
const MENU_GAP = 8;
const EDGE_PAD = 12;

const ITEM_H = 40;
const VIEW_ALL_H = 40;
const DIVIDER_H = 9;
const SECTION_LABEL_H = 30;
const MENU_V_PAD = 8;

type SectionForLayout = {
  options: readonly unknown[];
};

export type FilterMenuPlacement = {
  top: number;
  left: number;
  width: number;
  opensAbove: boolean;
};

export function estimateFilterMenuHeight(sections: readonly SectionForLayout[]) {
  let height = MENU_V_PAD * 2 + VIEW_ALL_H;

  for (const section of sections) {
    height += DIVIDER_H + SECTION_LABEL_H + section.options.length * ITEM_H;
  }

  return height;
}

export function computeFilterMenuPlacement({
  anchor,
  menuHeight,
  menuWidth = FILTER_MENU_WIDTH,
  windowWidth,
  windowHeight,
  safeTop,
  safeBottom,
}: {
  anchor: DropdownAnchor;
  menuHeight: number;
  menuWidth?: number;
  windowWidth: number;
  windowHeight: number;
  safeTop: number;
  safeBottom: number;
}): FilterMenuPlacement {
  const minTop = safeTop + EDGE_PAD;
  const maxTop = windowHeight - safeBottom - EDGE_PAD - menuHeight;

  const triggerTop = anchor.y;
  const triggerBottom = anchor.y + anchor.height;

  const spaceAbove = triggerTop - minTop;
  const spaceBelow = windowHeight - triggerBottom - safeBottom - EDGE_PAD;

  const preferAbove = spaceAbove >= menuHeight + MENU_GAP || spaceAbove >= spaceBelow;

  const top = preferAbove
    ? triggerTop - menuHeight - MENU_GAP
    : triggerBottom + MENU_GAP;

  const clampedTop = Math.max(minTop, Math.min(top, maxTop));
  const opensAbove = clampedTop + menuHeight <= triggerTop - MENU_GAP / 2;

  let left = anchor.x + anchor.width - menuWidth;
  const minLeft = EDGE_PAD;
  const maxLeft = windowWidth - EDGE_PAD - menuWidth;
  left = Math.max(minLeft, Math.min(left, maxLeft));

  return { top: clampedTop, left, width: menuWidth, opensAbove };
}
