/** Place a floating tip beside the cursor — never covering it. */
export function placeBesideCursor(opts: {
  mouseX: number;
  mouseY: number;
  tipW: number;
  tipH: number;
  boxW: number;
  boxH: number;
  gap?: number;
  pad?: number;
}): { left: number; top: number } {
  const gap = opts.gap ?? 16;
  const pad = opts.pad ?? 8;
  const { mouseX, mouseY, tipW, tipH, boxW, boxH } = opts;

  const maxLeft = Math.max(pad, boxW - tipW - pad);
  const maxTop = Math.max(pad, boxH - tipH - pad);

  // Prefer bottom-right of the cursor
  let left = mouseX + gap;
  let top = mouseY + gap;

  if (left + tipW > boxW - pad) {
    left = mouseX - gap - tipW;
  }
  if (top + tipH > boxH - pad) {
    top = mouseY - gap - tipH;
  }

  left = Math.min(Math.max(left, pad), maxLeft);
  top = Math.min(Math.max(top, pad), maxTop);

  // If clamp put the tip back over the cursor, push to the roomier side
  const overlaps =
    mouseX >= left - 1 &&
    mouseX <= left + tipW + 1 &&
    mouseY >= top - 1 &&
    mouseY <= top + tipH + 1;

  if (overlaps) {
    const spaceRight = boxW - mouseX;
    const spaceLeft = mouseX;
    if (spaceRight >= tipW + gap + pad || spaceRight >= spaceLeft) {
      left = Math.min(mouseX + gap, maxLeft);
    } else {
      left = Math.max(pad, mouseX - gap - tipW);
    }
    if (mouseY + gap + tipH <= boxH - pad) {
      top = mouseY + gap;
    } else if (mouseY - gap - tipH >= pad) {
      top = mouseY - gap - tipH;
    } else {
      top = Math.min(Math.max(mouseY + gap, pad), maxTop);
    }
    left = Math.min(Math.max(left, pad), maxLeft);
    top = Math.min(Math.max(top, pad), maxTop);
  }

  return { left, top };
}
