import AddDebtDialog from '../AddDebtDialog';

export default function AddDebtDialogExample() {
  return (
    <AddDebtDialog
      onAdd={(debt) => console.log('Add debt:', debt)}
    />
  );
}
