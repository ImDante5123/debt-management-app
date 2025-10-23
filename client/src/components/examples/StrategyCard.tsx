import StrategyCard from '../StrategyCard';

export default function StrategyCardExample() {
  const mockStrategy = {
    name: 'Avalanche',
    description: 'Pay highest interest rate first',
    totalInterest: 2450,
    payoffDate: 'Dec 2026',
    monthsToPayoff: 24,
    isRecommended: true,
  };

  return <StrategyCard strategy={mockStrategy} />;
}
