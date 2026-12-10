import Svg, { Circle, Path } from 'react-native-svg';

type SearchIconProps = {
  size?: number;
  color?: string;
};

export function SearchIcon({ size = 24, color = '#000000' }: SearchIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={11} cy={11} r={7} stroke={color} strokeWidth={1.5} />
      <Path
        d="M20 20L16.5 16.5"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}
