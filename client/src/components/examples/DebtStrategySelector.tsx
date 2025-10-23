import DebtStrategySelector from '../DebtStrategySelector';

export default function DebtStrategySelectorExample() {
  const mockDebt = {
    id: '1',
    name: 'Credit Card - Chase',
    originalAmount: 5000,
    currentBalance: 3250,
    interestRate: 18.99,
    minimumPayment: 125,
    strategy: 'normal' as const,
  };

  return (
    <DebtStrategySelector
      debt={mockDebt}
      onStrategyChange={(id, strategy, amount) => 
        console.log('Strategy changed:', id, strategy, amount)
      }
    />
  );
}
