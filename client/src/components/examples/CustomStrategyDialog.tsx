import { useState } from 'react';
import CustomStrategyDialog from '../CustomStrategyDialog';
import { Button } from '@/components/ui/button';

export default function CustomStrategyDialogExample() {
  const [open, setOpen] = useState(false);

  const mockDebts = [
    {
      id: '1',
      name: 'Credit Card - Chase',
      originalAmount: 5000,
      currentBalance: 3250,
      interestRate: 18.99,
      minimumPayment: 125,
    },
    {
      id: '2',
      name: 'Student Loan',
      originalAmount: 12000,
      currentBalance: 8500,
      interestRate: 5.5,
      minimumPayment: 200,
    },
  ];

  return (
    <>
      <Button onClick={() => setOpen(true)} data-testid="button-open-custom">
        Open Custom Strategy
      </Button>
      <CustomStrategyDialog
        open={open}
        onClose={() => setOpen(false)}
        debts={mockDebts}
      />
    </>
  );
}
