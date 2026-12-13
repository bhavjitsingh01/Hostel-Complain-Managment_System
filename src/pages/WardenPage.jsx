import PortalPage from '../components/PortalPage';

const CAPABILITIES = [
  { title: 'Review complaints', description: 'Open every student complaint with its details and attached photos.' },
  { title: 'Accept, reject or update', description: 'Move complaints through each status and leave remarks students can read.' },
  { title: 'Manage maintenance', description: 'Assign repair tasks and keep track of their progress.' },
  { title: 'Publish announcements', description: 'Send notices to all residents or to a single block.' },
  { title: 'Manage students', description: 'See residents, their open complaints and who is on leave.' },
];

export default function WardenPage() {
  return (
    <PortalPage
      role="warden"
      eyebrow="WARDEN PORTAL"
      heading="Run the hostel with"
      accent="full visibility."
      intro="Every complaint, task and notice in one place, so nothing slips through and residents always know where things stand."
      capabilities={CAPABILITIES}
      note="Warden accounts have access to all complaints in the hostel."
    />
  );
}
