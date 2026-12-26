import SearchPage from '../../pages/SearchPage';

export function meta() {
  return [
    { title: 'Search | Better Ubay' },
    {
      name: 'description',
      content:
        'Search verified Better Ubay pages and published citizen service guides.',
    },
  ];
}

export default function SearchRoute() {
  return <SearchPage />;
}
