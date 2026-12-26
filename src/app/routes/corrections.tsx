import TrustPage from '../../components/TrustPage';

export function meta() {
  return [
    { title: 'Corrections | Better Ubay' },
    {
      name: 'description',
      content: 'Learn how to report an incorrect Better Ubay public record.',
    },
  ];
}

export default function CorrectionsRoute() {
  return (
    <TrustPage
      kicker="Corrections"
      title="Report incorrect or outdated information"
      description="Clear source evidence helps reviewers correct public information safely."
      sections={[
        {
          title: 'Before submitting',
          content: (
            <p>
              Include the page, the incorrect statement, the proposed correction,
              and a link or copy of the official source.
            </p>
          ),
        },
        {
          title: 'Submission status',
          content: (
            <p>
              A corrections submission channel is not connected yet. Do not
              send private personal information or sensitive identification
              documents.
            </p>
          ),
        },
        {
          title: 'Emergency concerns',
          content: (
            <p>
              Better Ubay does not process emergency requests. Use the official
              emergency numbers and responsible local disaster office.
            </p>
          ),
        },
      ]}
    />
  );
}
