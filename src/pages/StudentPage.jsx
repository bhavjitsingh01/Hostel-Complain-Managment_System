import PortalPage from '../components/PortalPage';

const CAPABILITIES = [
  { title: 'Submit complaints', description: 'Describe the problem, set a priority and attach several photos as evidence.' },
  { title: 'Track every status', description: 'Watch a complaint move from Pending to Resolved on a live timeline.' },
  { title: 'See complaint history', description: 'Review everything you have reported, with search and status filters.' },
  { title: 'Read announcements', description: 'Get hostel notices from your warden in one place.' },
  { title: 'Manage your profile', description: 'Keep your room, block and contact details up to date.' },
];

export default function StudentPage() {
  return (
    <PortalPage
      role="student"
      eyebrow="STUDENT PORTAL"
      heading="Get problems fixed, and"
      accent="see progress."
      intro="Report issues from your room or common areas and follow each one until it is resolved. No more chasing the warden in the corridor."
      capabilities={CAPABILITIES}
      note="You can only see your own complaints and profile."
    />
  );
}
