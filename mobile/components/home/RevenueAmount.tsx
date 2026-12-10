import { RollingMoney } from '@/components/money/RollingMoney';
import { useKivoColors } from '@/lib/kivo/kivo-theme';

const AMOUNT_FONT_SIZE = 38;

type RevenueAmountProps = {
  amount: number;
};

export function RevenueAmount({ amount }: RevenueAmountProps) {
  const colors = useKivoColors();
  return <RollingMoney value={amount} color={colors.text} fontSize={AMOUNT_FONT_SIZE} />;
}
