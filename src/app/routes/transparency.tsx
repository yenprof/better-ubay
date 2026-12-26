import TransparencyPage from '../../pages/TransparencyPage';

export function meta() {
  return [
    { title: 'Transparency | Better Ubay' },
    {
      name: 'description',
      content:
        'Browse verified public documents, budgets, procurement notices, reports, and accountability records for Ubay, Bohol.',
    },
  ];
}

export default function TransparencyRoute() {
  return <TransparencyPage />;
}
