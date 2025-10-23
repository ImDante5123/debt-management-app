import { useState } from 'react';
import PaymentDialog from '../PaymentDialog';
import { Button } from '@/components/ui/button';

export default function PaymentDialogExample() {
  const [open, setOpen] = useState(false);

  const mockDebt = {
    id: '1',
    name: 'Credit Card - Chase',
    originalAmount: 5000,
    currentBalance: 3250,
    interestRate: 18.99,
    minimumPayment: 125,
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} data-testid="button-open-payment">
        Open Payment Dialog
      </Button>
      <PaymentDialog
        debt={mockDebt}
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={(payment) => console.log('Payment:', payment)}
      />
    </>
  );
}
