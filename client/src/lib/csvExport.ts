import type { Debt } from "@/components/DebtCard";

interface Payment {
  id: string;
  debtId: string;
  amount: string;
  date: string;
  type: string;
  principalPaid: string;
  interestPaid: string;
  balanceAfter: string;
}

export function exportDebtsToCSV(debts: Debt[]) {
  const headers = [
    "Debt Name",
    "Original Amount",
    "Current Balance",
    "Interest Rate (%)",
    "Minimum Payment",
    "Strategy",
    "Progress (%)"
  ];

  const rows = debts.map(debt => {
    const progress = ((debt.originalAmount - debt.currentBalance) / debt.originalAmount * 100).toFixed(1);
    return [
      debt.name,
      debt.originalAmount.toFixed(2),
      debt.currentBalance.toFixed(2),
      debt.interestRate.toFixed(2),
      debt.minimumPayment.toFixed(2),
      debt.strategy,
      progress
    ];
  });

  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.join(","))
  ].join("\n");

  downloadCSV(csvContent, `debts_${new Date().toISOString().split('T')[0]}.csv`);
}

export function exportPaymentsToCSV(payments: Payment[], debtName: string) {
  const headers = [
    "Date",
    "Type",
    "Amount",
    "Principal",
    "Interest",
    "Balance After"
  ];

  const rows = payments.map(payment => [
    payment.date,
    payment.type === 'extra-principal' ? 'Extra Principal' : 'Regular Payment',
    parseFloat(payment.amount).toFixed(2),
    parseFloat(payment.principalPaid).toFixed(2),
    parseFloat(payment.interestPaid).toFixed(2),
    parseFloat(payment.balanceAfter).toFixed(2)
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.join(","))
  ].join("\n");

  const fileName = `${debtName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_payments_${new Date().toISOString().split('T')[0]}.csv`;
  downloadCSV(csvContent, fileName);
}

function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
