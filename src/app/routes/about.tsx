import TrustPage from '../../components/TrustPage';

export function meta() {
  return [
    { title: 'About | Better Ubay' },
    {
      name: 'description',
      content:
        'Learn about the unofficial community-run Better Ubay information portal.',
    },
  ];
}

export default function AboutRoute() {
  return (
    <TrustPage
      kicker="About Better Ubay"
      title="A community-built public information portal"
      description="Better Ubay is an unofficial, independent community portal. It does not replace municipal offices or official government channels."
      sections={[
        {
          title: 'Purpose',
          content: (
            <p>
              The portal organizes public information so residents can find
              service guidance, government context, notices, and accountability
              records more easily.
            </p>
          ),
        },
        {
          title: 'Independence',
          content: (
            <p>
              Better Ubay is community-run. It is not affiliated with or
              authorized to represent the Municipality of Ubay, provincial
              government, or national government unless that relationship is
              explicitly stated and verified.
            </p>
          ),
        },
        {
          title: 'Before acting',
          content: (
            <p>
              Confirm requirements, fees, schedules, office contacts, and
              emergency information with the responsible public office.
            </p>
          ),
        },
      ]}
    />
  );
}
