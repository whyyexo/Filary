import Svg, { Polyline, G } from 'react-native-svg';

type IconlyArrowProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

function IconlyArrowBase({
  size = 24,
  color = '#000000',
  strokeWidth = 1.5,
  rotate = 0,
}: IconlyArrowProps & { rotate?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <G
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={`translate(12, 12) rotate(${rotate}) translate(-12, -12) translate(5, 8.5)`}
      >
        <Polyline points="14 0 7 7 0 0" />
      </G>
    </Svg>
  );
}

/** Iconly Light Arrow - Up 2 — shared with web stats deltas */
export function IconlyArrowUp(props: IconlyArrowProps) {
  return <IconlyArrowBase {...props} rotate={-180} />;
}

/** Iconly Light Arrow - Down 2 */
export function IconlyArrowDown(props: IconlyArrowProps) {
  return <IconlyArrowBase {...props} rotate={0} />;
}

/** Iconly Light Arrow - Left 2 */
export function IconlyArrowLeft(props: IconlyArrowProps) {
  return <IconlyArrowBase {...props} rotate={-270} />;
}

/** Iconly Light Arrow - Right 2 */
export function IconlyArrowRight(props: IconlyArrowProps) {
  return <IconlyArrowBase {...props} rotate={-90} />;
}
