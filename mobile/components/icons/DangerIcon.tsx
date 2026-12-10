import Svg, { Path } from 'react-native-svg';

type DangerIconProps = {
  size?: number;
  color?: string;
};

export function DangerIcon({ size = 24, color = 'rgba(10, 10, 10, 0.38)' }: DangerIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        opacity={0.4}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 22C5.50558 22 2.95666 21.5387 2.54353 19.2033C2.13039 16.8679 4.77383 12.4774 5.58842 11.0285C8.31257 6.18408 10.1637 4 12 4C13.8363 4 15.6874 6.18408 18.4116 11.0285C19.2262 12.4774 21.8696 16.8679 21.4565 19.2033C21.0444 21.5387 18.4944 22 12 22Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 9.5V13.395"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M11.9957 16.895H12.0047"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
