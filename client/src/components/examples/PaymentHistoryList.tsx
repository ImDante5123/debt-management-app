import PaymentHistoryList from '../PaymentHistoryList';

export default function PaymentHistoryListExample() {
  const mockPayments = [
    {
      id: '1',
      debtId: '1',
      debtName: 'Credit Card - Chase',
      amount: 200,
      date: '2025-10-15',
      principal: 148.52,
      interest: 51.48,
      balanceAfter: 3050,
    },
    {
      id: '2',
      debtId: '2',
      debtName: 'Student Loan',
      amount: 350,
      date: '2025-10-10',
      principal: 320.15,
      interest: 29.85,
      balanceAfter: 8450,
    },
  ];

  return <PaymentHistoryList payments={mockPayments} />;
}
