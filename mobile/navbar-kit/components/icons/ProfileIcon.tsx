import Svg, { Circle, Path } from 'react-native-svg';

type ProfileIconProps = {
  size?: number;
  color?: string;
};

export function ProfileIcon({ size = 24, color = '#1c1c1e' }: ProfileIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={1.75} />
      <Path
        d="M5 20c0-3.314 3.134-6 7-6s7 2.686 7 6"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
      />
    </Svg>
  );
}
