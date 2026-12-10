import Svg, { Circle, Path } from 'react-native-svg';

type ClientsIconProps = {
  size?: number;
  color?: string;
};

export function ClientsIcon({ size = 24, color = '#1c1c1e' }: ClientsIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="9" cy="8" r="3.25" stroke={color} strokeWidth={1.75} />
      <Path
        d="M3.5 19c0-2.761 2.462-5 5.5-5"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
      />
      <Circle cx="16.5" cy="9" r="2.75" stroke={color} strokeWidth={1.75} />
      <Path
        d="M14 19c0-2.21 1.79-4 4-4s4 1.79 4 4"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
      />
    </Svg>
  );
}
