import Svg, { Circle, Path } from 'react-native-svg';

type SlidersIconProps = {
  size?: number;
  color?: string;
};

export function SlidersIcon({ size = 24, color = '#000000' }: SlidersIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 7h10M18 7h2M4 12h2M10 12h10M4 17h8M16 17h4"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <Circle cx={16} cy={7} r={2} stroke={color} strokeWidth={1.5} />
      <Circle cx={8} cy={12} r={2} stroke={color} strokeWidth={1.5} />
      <Circle cx={14} cy={17} r={2} stroke={color} strokeWidth={1.5} />
    </Svg>
  );
}
