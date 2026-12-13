// Content for the Features page. `icon` is a key understood by <FeatureIcon />.
export const features = [
  { icon: 'complaint', title: 'Easy Complaint Registration', description: 'Report a problem in under a minute: pick a category, describe it, set the priority and submit.' },
  { icon: 'tracking', title: 'Real-Time Complaint Tracking', description: 'Follow every complaint from Pending to Resolved, with a timeline that shows each status change.' },
  { icon: 'photo', title: 'Photo Evidence Upload', description: 'Attach several photos of broken furniture, leaks or damage so wardens see the problem clearly.' },
  { icon: 'warden', title: 'Warden Complaint Management', description: 'Review, accept, reject or update complaints from one queue, with remarks the student can read.' },
  { icon: 'dashboard', title: 'Student Dashboard', description: 'A personal overview of your complaints, room details and the latest hostel notices.' },
  { icon: 'maintenance', title: 'Maintenance Management', description: 'Assign repair tasks to maintenance teams, track their progress and link them to complaints.' },
  { icon: 'announce', title: 'Hostel Announcements', description: 'Publish notices to all residents or to a single block, and edit or withdraw them any time.' },
  { icon: 'history', title: 'Complaint History', description: 'Every complaint keeps a full record of who changed what and when, for students and wardens.' },
  { icon: 'access', title: 'Role-Based Access', description: 'Students see only their own complaints; wardens get management tools. Each role has its own portal.' },
];

export const workflowSteps = [
  { title: 'Student reports', description: 'The student describes the issue and attaches photos as evidence.' },
  { title: 'Warden reviews', description: 'The warden checks the details and photos, then accepts or rejects with a reason.' },
  { title: 'Work is assigned', description: 'A maintenance task is assigned and the status moves to In Progress.' },
  { title: 'Issue resolved', description: 'The student sees the update live and the complaint is closed with a full history.' },
];
