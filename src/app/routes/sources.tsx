import TrustPage from '../../components/TrustPage';

export function meta() {
  return [
    { title: 'Sources | Better Ubay' },
    {
      name: 'description',
      content:
        'Read how Better Ubay identifies and presents public information sources.',
    },
  ];
}

export default function SourcesRoute() {
  return (
    <TrustPage
      kicker="Source and provenance"
      title="How published information is sourced"
      description="No civic record should be published without a traceable source."
      sections={[
        {
          title: 'Published sources',
          content: (
            <p>
              No official source records are published yet. Verify civic facts
              through the responsible municipal or national public office.
            </p>
          ),
        },
        {
          title: 'Source requirements',
          content: (
            <p>
              Published records should identify the source publisher, original
              document or page, document date, retrieval date, reviewer,
              review date, and review cycle.
            </p>
          ),
        },
        {
          title: 'External services',
          content: (
            <p>
              Map imagery is provided by OpenStreetMap. Weather information is
              provided by Open-Meteo and is not an official disaster warning.
            </p>
          ),
        },
      ]}
    />
  );
}
