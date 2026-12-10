import Svg, { Path } from 'react-native-svg';

type PlusIconProps = {
  size?: number;
  color?: string;
};

export function PlusIcon({ size = 24, color = '#FFFFFF' }: PlusIconProps) {
  const stroke = Math.max(2, size * 0.1);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 5v14M5 12h14"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
      />
    </Svg>
  );
}
