// Landing-page carousel pictures — an array of image objects.
//
// ImageCarousel.jsx renders this array with map(). It is used ONLY on the
// landing page. The files live in /public/images (16:9, 1280×720). The title and
// description are already printed on each picture, so `title`, `category` and
// `alt` are used for screen readers and the dot labels.

export const hostelImages = [
  {
    id: 1,
    src: '/images/issue-plumbing.jpg',
    title: 'Plumbing Issues',
    category: 'Plumbing',
    reported: 'Tap leaking · Room B-204',
    resolved: 'Leak fixed in 3 hrs',
    alt: 'Leaking wall-mounted sink with water spilling onto a wet bathroom floor. Clogged drains, sinks, broken taps and fittings.',
  },
  {
    id: 2,
    src: '/images/issue-furniture.jpg',
    title: 'Furniture Damage',
    category: 'Furniture',
    reported: 'Broken chair · Room A-112',
    resolved: 'Replaced next day',
    alt: 'Broken wooden chair beside a worn desk and bed in a hostel room. Broken chairs, desks, damaged beds and lockers.',
  },
  {
    id: 3,
    src: '/images/issue-general-maintenance.jpg',
    title: 'General Maintenance',
    category: 'Maintenance',
    reported: 'Wall dampness · Block C',
    resolved: 'Repainted in 2 days',
    alt: 'Room corner with peeling damp walls and a cracked window. Wall dampness, seepage and miscellaneous repairs.',
  },
  {
    id: 4,
    src: '/images/issue-internet.jpg',
    title: 'Internet Issues',
    category: 'Internet',
    reported: 'Wi-Fi dropping · Floor 2',
    resolved: 'Router swapped in 1 hr',
    alt: 'Wall-mounted Wi-Fi router showing an error light above a laptop. Frequent disconnections and slow Wi-Fi.',
  },
  {
    id: 5,
    src: '/images/issue-cleanliness.jpg',
    title: 'Cleanliness Issues',
    category: 'Cleanliness',
    reported: 'Overflowing bins · Corridor 3',
    resolved: 'Cleared within 2 hrs',
    alt: 'Hostel corridor with an overflowing garbage bin and bags of rubbish. Unhygienic corridors.',
  },
  {
    id: 6,
    src: '/images/issue-electrical.jpg',
    title: 'Electrical Issues',
    category: 'Electrical',
    reported: 'Switchboard sparking · B-310',
    resolved: 'Rewired in 4 hrs',
    alt: 'Burnt switchboard sparking on a wall beside bunk beds. Short circuits, faulty wiring and switches.',
  },
  {
    id: 7,
    src: '/images/issue-security.jpg',
    title: 'Security Concerns',
    category: 'Security',
    reported: 'Door lock broken · A-105',
    resolved: 'New lock fitted today',
    alt: 'Hostel corridor with a CCTV camera and a door with a broken lock. Unmonitored entryways.',
  },
];
