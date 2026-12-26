import DirectoryPage from '../../pages/DirectoryPage';

export function meta() {
  return [
    { title: 'Transparency | Better Ubay' },
    {
      name: 'description',
      content:
        'Explore public records, budgets, procurement, and accountability information for Ubay, Bohol.',
    },
  ];
}

export default function TransparencyRoute() {
  return <DirectoryPage kind="transparency" />;
}
