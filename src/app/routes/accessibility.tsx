import TrustPage from '../../components/TrustPage';

export function meta() {
  return [
    { title: 'Accessibility | Better Ubay' },
    {
      name: 'description',
      content: 'Read Better Ubay accessibility commitments and support details.',
    },
  ];
}

export default function AccessibilityRoute() {
  return (
    <TrustPage
      kicker="Accessibility"
      title="Accessibility commitment"
      description="Better Ubay aims to provide a usable civic information experience for a wide range of residents."
      sections={[
        {
          title: 'Standards',
          content: (
            <p>
              The interface should follow WCAG 2.2 AA practices, including
              keyboard access, visible focus, semantic structure, readable
              contrast, and mobile usability from 360 pixels wide.
            </p>
          ),
        },
        {
          title: 'Current keyboard features',
          content: (
            <p>
              The site includes a skip link, semantic navigation, route
              restoration support, and visible keyboard focus styles.
            </p>
          ),
        },
        {
          title: 'Report a barrier',
          content: (
            <p>
              Accessibility feedback can be prepared for a future corrections
              and accessibility channel. Do not include private personal details.
            </p>
          ),
        },
      ]}
    />
  );
}
