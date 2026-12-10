/** Iconly Light — Arrow set (Up / Down / Left / Right 2)
 * Source SVGs: assets/icons/iconly/arrow-*-2.svg
 * Use these on mobile (RN) and web so stats deltas stay consistent.
 */

type IconlyArrowProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
  className?: string;
};

function IconlyArrowBase({
  size = 24,
  color = "currentColor",
  strokeWidth = 1.5,
  className,
  rotate = 0,
}: IconlyArrowProps & { rotate?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <g
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={`translate(12 12) rotate(${rotate}) translate(-12 -12) translate(5 8.5)`}
      >
        <polyline points="14 0 7 7 0 0" />
      </g>
    </svg>
  );
}

/** Chevron pointing up (Iconly Arrow - Up 2) */
export function IconlyArrowUp(props: IconlyArrowProps) {
  return <IconlyArrowBase {...props} rotate={-180} />;
}

/** Chevron pointing down (Iconly Arrow - Down 2) */
export function IconlyArrowDown(props: IconlyArrowProps) {
  return <IconlyArrowBase {...props} rotate={0} />;
}

/** Chevron pointing left (Iconly Arrow - Left 2) */
export function IconlyArrowLeft(props: IconlyArrowProps) {
  return <IconlyArrowBase {...props} rotate={-270} />;
}

/** Chevron pointing right (Iconly Arrow - Right 2) */
export function IconlyArrowRight(props: IconlyArrowProps) {
  return <IconlyArrowBase {...props} rotate={-90} />;
}
