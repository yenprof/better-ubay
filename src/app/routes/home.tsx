import Home from '../../pages/Home';

export function meta() {
  return [
    { title: 'Better Ubay - Community Information Portal' },
    {
      name: 'description',
      content:
        'Find local services, government information, public notices, and accountability records in Ubay, Bohol.',
    },
  ];
}

export default function HomeRoute() {
  return <Home />;
}
