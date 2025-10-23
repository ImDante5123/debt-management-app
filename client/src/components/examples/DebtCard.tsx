import DebtCard from '../DebtCard';

export default function DebtCardExample() {
  const mockDebt = {
    id: '1',
    name: 'Credit Card - Chase',
    originalAmount: 5000,
    currentBalance: 3250,
    interestRate: 18.99,
    minimumPayment: 125,
  };

  return (
    <DebtCard
      debt={mockDebt}
      onLogPayment={(debt) => console.log('Log payment for:', debt.name)}
      onEdit={(debt) => console.log('Edit debt:', debt.name)}
      onDelete={(id) => console.log('Delete debt:', id)}
    />
  );
}
