import Svg, { Path } from 'react-native-svg';

type ChevronLeftIconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function ChevronLeftIcon({
  size = 24,
  color = '#000000',
  strokeWidth = 1.75,
}: ChevronLeftIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14.5 6.5L9 12l5.5 5.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
