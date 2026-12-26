import DirectoryPage from '../../pages/DirectoryPage';

export function meta() {
  return [
    { title: 'News and Notices | Better Ubay' },
    {
      name: 'description',
      content:
        'Read local public notices and community information from Ubay, Bohol.',
    },
  ];
}

export default function NewsRoute() {
  return <DirectoryPage kind="news" />;
}
