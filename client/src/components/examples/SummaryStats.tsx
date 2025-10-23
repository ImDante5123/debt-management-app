import SummaryStats from '../SummaryStats';

export default function SummaryStatsExample() {
  return (
    <SummaryStats
      totalDebt={15750}
      totalMonthlyPayment={550}
      totalDebts={3}
      avgInterestRate={14.5}
    />
  );
}
