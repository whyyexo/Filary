import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { getCurrencyFlagKey } from '@/lib/kivo/currency-flags';
import { useKivoColors } from '@/lib/kivo/kivo-theme';

type CurrencyFlagIconProps = {
  currencyCode: string;
  width?: number;
  height?: number;
};

function FlagFrame({
  width,
  height,
  children,
}: {
  width: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <View style={[styles.frame, { width, height }]}>
      <Svg width={width} height={height} viewBox="0 0 20 14">
        {children}
      </Svg>
    </View>
  );
}

function CanadaFlag({ width, height }: { width: number; height: number }) {
  return (
    <FlagFrame width={width} height={height}>
      <Rect width={5} height={14} fill="#D52B1E" />
      <Rect x={5} width={10} height={14} fill="#FFFFFF" />
      <Rect x={15} width={5} height={14} fill="#D52B1E" />
      <Path
        fill="#D52B1E"
        d="M10 2.2 10.9 4.6 13.4 4.6 11.4 6.1 12.2 8.6 10 7.2 7.8 8.6 8.6 6.1 6.6 4.6 9.1 4.6Z"
      />
      <Path
        d="M10 5.4V11.2M8.1 7.3H11.9"
        stroke="#D52B1E"
        strokeWidth={0.9}
        strokeLinecap="round"
        fill="none"
      />
    </FlagFrame>
  );
}

function UsFlag({ width, height }: { width: number; height: number }) {
  return (
    <FlagFrame width={width} height={height}>
      <Rect width={20} height={14} fill="#B22234" />
      <Rect y={2} width={20} height={2} fill="#FFFFFF" />
      <Rect y={6} width={20} height={2} fill="#FFFFFF" />
      <Rect y={10} width={20} height={2} fill="#FFFFFF" />
      <Rect width={9} height={7.5} fill="#3C3B6E" />
      <Circle cx={2.2} cy={1.8} r={0.45} fill="#FFFFFF" />
      <Circle cx={4.4} cy={1.8} r={0.45} fill="#FFFFFF" />
      <Circle cx={6.6} cy={1.8} r={0.45} fill="#FFFFFF" />
      <Circle cx={3.3} cy={3.4} r={0.45} fill="#FFFFFF" />
      <Circle cx={5.5} cy={3.4} r={0.45} fill="#FFFFFF" />
      <Circle cx={2.2} cy={5} r={0.45} fill="#FFFFFF" />
      <Circle cx={4.4} cy={5} r={0.45} fill="#FFFFFF" />
      <Circle cx={6.6} cy={5} r={0.45} fill="#FFFFFF" />
    </FlagFrame>
  );
}

function EuFlag({ width, height }: { width: number; height: number }) {
  return (
    <FlagFrame width={width} height={height}>
      <Rect width={20} height={14} fill="#003399" />
      <Circle cx={10} cy={3.8} r={0.55} fill="#FFCC00" />
      <Circle cx={12.4} cy={4.8} r={0.55} fill="#FFCC00" />
      <Circle cx={13.4} cy={7} r={0.55} fill="#FFCC00" />
      <Circle cx={12.4} cy={9.2} r={0.55} fill="#FFCC00" />
      <Circle cx={10} cy={10.2} r={0.55} fill="#FFCC00" />
      <Circle cx={7.6} cy={9.2} r={0.55} fill="#FFCC00" />
      <Circle cx={6.6} cy={7} r={0.55} fill="#FFCC00" />
      <Circle cx={7.6} cy={4.8} r={0.55} fill="#FFCC00" />
    </FlagFrame>
  );
}

function GbFlag({ width, height }: { width: number; height: number }) {
  return (
    <FlagFrame width={width} height={height}>
      <Rect width={20} height={14} fill="#012169" />
      <Path d="M0 0 20 14M20 0 0 14" stroke="#FFFFFF" strokeWidth={2.2} fill="none" />
      <Path d="M0 0 20 14M20 0 0 14" stroke="#C8102E" strokeWidth={1.1} fill="none" />
      <Path d="M10 0V14M0 7H20" stroke="#FFFFFF" strokeWidth={3.2} fill="none" />
      <Path d="M10 0V14M0 7H20" stroke="#C8102E" strokeWidth={1.6} fill="none" />
    </FlagFrame>
  );
}

function ChFlag({ width, height }: { width: number; height: number }) {
  return (
    <FlagFrame width={width} height={height}>
      <Rect width={20} height={14} fill="#D52B1E" />
      <Rect x={8.2} y={3.2} width={3.6} height={7.6} fill="#FFFFFF" />
      <Rect x={6.2} y={5.2} width={7.6} height={3.6} fill="#FFFFFF" />
    </FlagFrame>
  );
}

function GenericFlag({ width, height }: { width: number; height: number }) {
  const colors = useKivoColors();
  return (
    <FlagFrame width={width} height={height}>
      <Rect width={20} height={14} fill={colors.border} />
      <Circle cx={10} cy={7} r={3.2} fill={colors.textMuted} />
    </FlagFrame>
  );
}

export function CurrencyFlagIcon({
  currencyCode,
  width = 16,
  height = 11,
}: CurrencyFlagIconProps) {
  const flag = getCurrencyFlagKey(currencyCode);

  switch (flag) {
    case 'CA':
      return <CanadaFlag width={width} height={height} />;
    case 'US':
      return <UsFlag width={width} height={height} />;
    case 'EU':
      return <EuFlag width={width} height={height} />;
    case 'GB':
      return <GbFlag width={width} height={height} />;
    case 'CH':
      return <ChFlag width={width} height={height} />;
    default:
      return <GenericFlag width={width} height={height} />;
  }
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 3,
    overflow: 'hidden',
  },
});
