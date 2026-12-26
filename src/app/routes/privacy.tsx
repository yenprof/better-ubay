import TrustPage from '../../components/TrustPage';

export function meta() {
  return [
    { title: 'Privacy | Better Ubay' },
    {
      name: 'description',
      content: 'Review privacy and external-service behavior for Better Ubay.',
    },
  ];
}

export default function PrivacyRoute() {
  return (
    <TrustPage
      kicker="Privacy"
      title="Privacy and external connections"
      description="This page describes the current privacy behavior of the public website."
      sections={[
        {
          title: 'Analytics',
          content: (
            <p>
              Better Ubay does not operate a visitor analytics service in the
              current implementation.
            </p>
          ),
        },
        {
          title: 'Map and weather',
          content: (
            <p>
              Map tiles may be requested from OpenStreetMap. Weather coordinates
              and a supporting request may be sent to Open-Meteo. Your browser
              may also send normal network and privacy information to those
              providers.
            </p>
          ),
        },
        {
          title: 'Personal information',
          content: (
            <p>
              Do not submit private personal information through this website
              until a reviewed submission channel is implemented.
            </p>
          ),
        },
      ]}
    />
  );
}
