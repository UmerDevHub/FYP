import PageHeader from '../../components/staff/PageHeader.jsx';
import ArrivalForm from './ArrivalForm.jsx';

export default function ExistingStockPage() {
  return (
    <div>
      <title>Record existing stock | AK Motors</title>
      <PageHeader
        title="Record existing stock"
        text="A vehicle that was already in the showroom. The manager confirms it and sets its price."
      />
      <ArrivalForm startValues={{}} isExistingStock />
    </div>
  );
}
