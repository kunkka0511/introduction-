import type {
  ExperienceItem,
  Gallery,
  MediaItem,
  Project,
  ServiceArea,
  SiteIdentity,
} from '../types/content';

export const identity: SiteIdentity = {
  name: 'Duvchindorj Onolt',
  title: 'Software Engineer',
  rolePhrases: [
    'Frontend Developer',
    'Mobile App Developer',
    'UI Designer',
    'Visual Designer',
  ],
  introduction:
    'I build modern web and mobile applications with clear interfaces, useful interactions, and thoughtful visual design.',
  careerGoal:
    'I am growing as a frontend developer and UI/UX designer, looking for opportunities where I can contribute meaningful work and keep learning.',
  availability: 'Open to junior frontend and UI/UX opportunities',
  location: 'Ulaanbaatar, Mongolia',
  email: 'onoltduwchindorj@gmail.com',
  linkedin: null,
  github: 'https://github.com/kunkka0511',
  resumeUrl: null,
};

export const services: ServiceArea[] = [
  {
    number: '01',
    title: 'Frontend Development',
    description: 'Responsive interfaces built with React, Next.js, TypeScript, and Tailwind CSS.',
    previewLabel: 'React · Next.js · TypeScript',
  },
  {
    number: '02',
    title: 'Mobile App Development',
    description: 'Practical cross-platform mobile experiences built with Flutter, Dart, and Firebase.',
    previewLabel: 'Flutter · Dart · Firebase',
  },
  {
    number: '03',
    title: 'UI Design',
    description: 'Clear layouts, reusable visual systems, and user-friendly screens for web and mobile.',
    previewLabel: 'Figma · Responsive UI',
  },
  {
    number: '04',
    title: 'Visual Design',
    description: 'Packaging, marketing visuals, and product presentations with a strong visual hierarchy.',
    previewLabel: 'Illustrator · Photoshop · CorelDRAW',
  },
];

const publicMedia = (
  id: string,
  storagePath: string,
  title: string,
  alt: string,
  width: number,
  height: number,
  category: string,
  displayOrder = 0,
  caption: string | null = null,
): MediaItem => ({
  id,
  storageBucket: 'public',
  storagePath,
  thumbnailPath: null,
  mediaType: storagePath.endsWith('.mp4') ? 'video' : 'image',
  width,
  height,
  aspectRatio: width / height,
  title,
  caption,
  alt,
  tags: [],
  category,
  focalPoint: { x: 0.5, y: 0.5 },
  dominantColor: '#252525',
  featured: displayOrder === 0,
  state: 'published',
  displayOrder,
});

export const portfolioProjects: Project[] = [
  {
    id: 'flutter-mobile-app',
    slug: 'flutter-mobile-app',
    title: 'Flutter Mobile Application',
    summary:
      'A habit-building mobile app inspired by Atomic Habits, designed to help people track small daily actions and build healthier routines.',
    category: 'Mobile Development',
    year: null,
    role:
      'Designed the user flow, built the Flutter interface, connected Firebase data, and tested the app on Android.',
    technologies: ['Flutter', 'Dart', 'Firebase'],
    clientName: null,
    liveUrl: null,
    repositoryUrl: 'https://github.com/duvchko0511/real-diplom',
    videoUrl: '/images/project-flutter.mp4',
    challenge:
      'The main challenge was creating a structure that could store habit data reliably while keeping the interface simple enough for daily use.',
    process:
      'I organized the experience around planning, tracking, and reviewing habits, then connected the Flutter interface to Firebase and tested the core flow on Android.',
    solution:
      'I used Flutter for the cross-platform interface, Firebase for data storage, and a clear mobile flow built around categories, reminders, and friendly visual feedback.',
    result:
      'The result was a working mobile app with habit tracking, category-based content, and a practical foundation for Android and iOS development.',
    metrics: [],
    confidentialityStatus: 'public',
    featured: true,
    state: 'published',
    displayOrder: 0,
    media: [
      publicMedia(
        'flutter-cover',
        '/images/project1.jpg',
        'Flutter habit app',
        'Flutter habit-building app shown on two mobile screens',
        2000,
        1414,
        'Mobile Development',
      ),
      publicMedia(
        'flutter-detail',
        '/images/project1-detail-2.png',
        'Habit app interface',
        'Detailed mobile interface from the Flutter habit application',
        1587,
        2245,
        'Mobile Development',
        1,
      ),
    ],
  },
  {
    id: 'missionary-volunteer',
    slug: 'missionary-volunteer',
    title: 'Missionary Volunteer',
    summary:
      'Nine months of international service with the 1000 Missionary Movement, focused on community work, faith, teamwork, and practical care.',
    category: 'Volunteer Experience',
    year: null,
    role:
      'Joined community programs, supported volunteer activities, helped organize events, and encouraged people to participate.',
    technologies: ['Community Work', 'Event Organization', 'Communication', 'Team Collaboration'],
    clientName: '1000 Missionary Movement',
    liveUrl: 'https://www.1000missionarymovement.com/',
    repositoryUrl: null,
    videoUrl: null,
    challenge:
      'Living and serving in Bohol meant adapting to a different language and culture while working through distance, limited transportation, and unfamiliar situations.',
    process:
      'I took part in gospel outreach, home visitation, basic health ministry, prayer, and community activities alongside missionaries and members of Fatima Church.',
    solution:
      'I focused on listening, helping consistently, sharing meals, building trust, and learning from the people around me.',
    result:
      'The experience strengthened my communication, confidence, teamwork, cultural awareness, faith, and willingness to serve where help is needed.',
    metrics: [],
    confidentialityStatus: 'public',
    featured: true,
    state: 'published',
    displayOrder: 1,
    media: [
      publicMedia(
        'mission-cover',
        '/images/project3.jpeg',
        'Missionary service in Bohol',
        'Duvchindorj Onolt during missionary service in Bohol, Philippines',
        1440,
        960,
        'Volunteer Experience',
      ),
      publicMedia(
        'mission-community',
        '/images/project3-detail-1.jpeg',
        'Serving with the community',
        'Missionaries and community members gathered during service in Bohol',
        4032,
        3024,
        'Volunteer Experience',
        1,
      ),
      publicMedia(
        'mission-team',
        '/images/project3-detail-2.jpeg',
        'Mission team',
        'Mission volunteers working together in Bohol',
        960,
        640,
        'Volunteer Experience',
        2,
      ),
      publicMedia(
        'mission-visitation',
        '/images/project3-detail-4.jpeg',
        'Community visitation',
        'A community visit during missionary service in Bohol',
        960,
        640,
        'Volunteer Experience',
        3,
      ),
      publicMedia(
        'mission-event',
        '/images/project3-detail-5.jpeg',
        'Church community event',
        'Community members taking part in a church activity in Bohol',
        1536,
        2048,
        'Volunteer Experience',
        4,
      ),
      publicMedia(
        'mission-outreach',
        '/images/project3-detail-6.jpeg',
        'Outreach in Bohol',
        'A moment from outreach work with the local community',
        2048,
        2731,
        'Volunteer Experience',
        5,
      ),
      publicMedia(
        'mission-fellowship',
        '/images/project3-detail-7.jpeg',
        'Community fellowship',
        'Missionaries and local community members sharing time together',
        2731,
        2048,
        'Volunteer Experience',
        6,
      ),
    ],
  },
  {
    id: 'ugalz-packaging',
    slug: 'ugalz-packaging',
    title: 'Ugalz Packaging Design',
    summary:
      'A packaging concept for the UGALZ brand, combining Mongolian visual inspiration with a clean, product-focused presentation.',
    category: 'Packaging Design',
    year: null,
    role:
      'Developed the packaging concept, visual direction, mockups, patterns, and final presentation assets.',
    technologies: ['Illustrator', 'Photoshop', 'CorelDRAW'],
    clientName: null,
    liveUrl: null,
    repositoryUrl: null,
    videoUrl: null,
    challenge:
      'The challenge was to keep the design simple and readable while preserving a distinctly Mongolian cultural feeling.',
    process:
      'I explored ornament-inspired details, a blue-and-gold color system, product hierarchy, and realistic mockups before assembling the final presentation.',
    solution:
      'I created a clean package concept with strong typography, restrained traditional pattern details, and a layout that keeps the product clear.',
    result:
      'The final concept gives the product a memorable, culturally grounded visual identity while remaining clear and shelf-ready.',
    metrics: [],
    confidentialityStatus: 'public',
    featured: true,
    state: 'published',
    displayOrder: 2,
    media: [
      publicMedia(
        'ugalz-cover',
        '/images/project4.png',
        'UGALZ packaging concept',
        'Blue and gold UGALZ packaging design presentation',
        2560,
        2560,
        'Packaging Design',
      ),
      publicMedia(
        'ugalz-detail-one',
        '/images/project4-detail-1.jpeg',
        'UGALZ package detail',
        'Front-facing UGALZ package mockup with Mongolian-inspired details',
        2000,
        2000,
        'Packaging Design',
        1,
      ),
      publicMedia(
        'ugalz-detail-two',
        '/images/project4-detail-2.jpeg',
        'UGALZ visual system',
        'UGALZ package visual system in blue and gold',
        1638,
        2048,
        'Packaging Design',
        2,
      ),
      publicMedia(
        'ugalz-detail-three',
        '/images/project4-detail-3.jpeg',
        'UGALZ presentation',
        'Wide presentation of the UGALZ packaging concept',
        1599,
        682,
        'Packaging Design',
        3,
      ),
    ],
  },
  {
    id: 'mandala-garden-website',
    slug: 'mandala-garden-website',
    title: 'Mandala Garden Website',
    summary:
      'A responsive presentation website with project information, block plans, amenities, location details, and bilingual navigation.',
    category: 'Frontend Development',
    year: null,
    role: 'Built the frontend layout, responsive sections, navigation, content structure, and deployment.',
    technologies: ['React', 'Next.js', 'CSS', 'Vercel'],
    clientName: null,
    liveUrl: 'https://mandala-garden.vercel.app',
    repositoryUrl: null,
    videoUrl: null,
    challenge:
      'The project contains many images, plans, facts, and sections, so the main challenge was keeping the experience clear on different screen sizes.',
    process:
      'I grouped the residential information into focused sections and tested how plans, galleries, and navigation behaved across screen sizes.',
    solution:
      'I added anchor navigation, interactive block selectors, responsive plan layouts, and a consistent content hierarchy.',
    result:
      'The deployed site gives visitors one place to review the main project information and move between sections without losing context.',
    metrics: [],
    confidentialityStatus: 'public',
    featured: true,
    state: 'published',
    displayOrder: 3,
    media: [
      publicMedia(
        'mandala-cover',
        '/images/vercel-mandala-garden.png',
        'Mandala Garden website',
        'Homepage of the responsive Mandala Garden residential website',
        1265,
        712,
        'Frontend Development',
      ),
    ],
  },
  {
    id: 'ub-international-church',
    slug: 'ub-international-church',
    title: 'UB International Church',
    summary:
      'A multilingual church website with service information, ministries, sermons, events, contact details, and an admin entry point.',
    category: 'Community Website',
    year: null,
    role:
      'Implemented the frontend pages, responsive navigation, content presentation, language routes, and deployment.',
    technologies: ['Next.js', 'React', 'Responsive UI', 'Vercel'],
    clientName: null,
    liveUrl: 'https://ubchurch.vercel.app',
    repositoryUrl: null,
    videoUrl: null,
    challenge:
      'The content needed to serve regular members and first-time visitors while remaining readable across languages and devices.',
    process:
      'I organized service information, sermons, events, ministries, and visitor guidance into reusable layouts and tested them across devices.',
    solution:
      'I used clear routes, consistent navigation, accessible headings, focused content sections, and mobile-friendly layouts.',
    result:
      'The deployed site provides a practical information hub for visitors and the church community.',
    metrics: [],
    confidentialityStatus: 'public',
    featured: true,
    state: 'published',
    displayOrder: 4,
    media: [
      publicMedia(
        'ub-church-cover',
        '/images/vercel-ubchurch.png',
        'UB International Church website',
        'Homepage of the multilingual UB International Church website',
        1265,
        712,
        'Community Website',
      ),
    ],
  },
  {
    id: 'mandala-garden-kiosk',
    slug: 'mandala-garden-kiosk',
    title: 'Mandala Garden Touch Kiosk',
    summary:
      'A full-screen touch presentation that introduces the Mandala Garden residential project through a simple swipe-based interface.',
    category: 'Interactive Kiosk',
    year: null,
    role: 'Built the touch-oriented interface, screen flow, responsive presentation, and deployment.',
    technologies: ['React', 'Next.js', 'Touch UI', 'Vercel'],
    clientName: null,
    liveUrl: 'https://kiosk-ten-theta.vercel.app',
    repositoryUrl: 'https://github.com/kunkka0511/kiosk',
    videoUrl: null,
    challenge:
      'A kiosk needs large touch targets, simple instructions, and layouts that work reliably in full-screen mode.',
    process:
      'I reduced the number of navigation choices, created a focused entry screen, and tested the presentation as a touch-first experience.',
    solution:
      'I used swipe guidance, large controls, and a static frontend that is easy to deploy and reopen.',
    result:
      'The project works as a simple interactive introduction for an exhibition or sales environment.',
    metrics: [],
    confidentialityStatus: 'public',
    featured: true,
    state: 'published',
    displayOrder: 5,
    media: [
      publicMedia(
        'mandala-kiosk-cover',
        '/images/vercel-kiosk.png',
        'Mandala Garden touch kiosk',
        'Full-screen touch interface for the Mandala Garden property presentation',
        1280,
        720,
        'Interactive Kiosk',
      ),
    ],
  },
  {
    id: 'elysium-residence-kiosk',
    slug: 'elysium-residence-kiosk',
    title: 'Elysium Residence Kiosk',
    summary:
      'A bilingual touch-screen property presentation with apartment plans, interiors, materials, project advantages, and contact information.',
    category: 'Property Kiosk',
    year: null,
    role: 'Built the frontend screens, touch navigation, bilingual interface, content cards, and deployment.',
    technologies: ['React', 'Next.js', 'Interactive UI', 'Vercel'],
    clientName: null,
    liveUrl: 'https://elysium-kios.vercel.app',
    repositoryUrl: null,
    videoUrl: null,
    challenge:
      'The interface needed to hold several kinds of property information without making the first screen confusing.',
    process:
      'I grouped apartment layouts, interiors, materials, advantages, and contact details into a touch-friendly information structure.',
    solution:
      'I organized the experience around large visual choices, added bilingual controls, and kept primary navigation available throughout.',
    result:
      'The deployed kiosk gives sales visitors a structured way to explore the residence at their own pace.',
    metrics: [],
    confidentialityStatus: 'public',
    featured: true,
    state: 'published',
    displayOrder: 6,
    media: [
      publicMedia(
        'elysium-cover',
        '/images/vercel-elysium.png',
        'Elysium Residence kiosk',
        'Bilingual touch-screen presentation for Elysium Residence',
        1280,
        720,
        'Property Kiosk',
      ),
    ],
  },
  {
    id: 'personal-portfolio-website',
    slug: 'personal-portfolio-website',
    title: 'Personal Portfolio Website',
    summary:
      'A personal portfolio that brings frontend, mobile, design, volunteer, and learning projects together in one responsive experience.',
    category: 'Portfolio',
    year: null,
    role:
      'Designed and developed the portfolio, organized the project content, improved performance, and deployed it on Vercel.',
    technologies: ['Next.js', 'React', 'Framer Motion', 'Vercel'],
    clientName: null,
    liveUrl: 'https://portfolio-site-onoltduwchindorj-6222s-projects.vercel.app',
    repositoryUrl: 'https://github.com/kunkka0511',
    videoUrl: null,
    challenge:
      'The main challenge was presenting projects from different areas without making the site feel disconnected or difficult to scan.',
    process:
      'I organized the content into reusable project data and case-study routes, then refined the responsive layout and presentation.',
    solution:
      'I created a shared visual system, reusable project content, responsive sections, bilingual structure, and individual case-study routes.',
    result:
      'The site gives recruiters and collaborators one place to understand my current skills, projects, and learning direction.',
    metrics: [],
    confidentialityStatus: 'public',
    featured: true,
    state: 'published',
    displayOrder: 7,
    media: [
      publicMedia(
        'portfolio-cover',
        '/images/portrait-premium.png',
        'Personal portfolio portrait',
        'Editorial portrait used in Duvchindorj Onolt’s personal portfolio',
        1367,
        2048,
        'Portfolio',
      ),
    ],
  },
];

export const galleryMedia: MediaItem[] = [
  publicMedia(
    'gallery-mission-01',
    '/images/project3.jpeg',
    'Bohol mission field',
    'Duvchindorj Onolt during missionary service in Bohol, Philippines',
    1440,
    960,
    'Missionary Service',
    0,
    'Nine months of international missionary service in Bohol, Philippines.',
  ),
  publicMedia(
    'gallery-mission-02',
    '/images/project3-detail-1.jpeg',
    'Serving together',
    'Missionaries and community members gathered during service in Bohol',
    4032,
    3024,
    'Community',
    1,
    'Service became stronger when missionaries and the local community worked together.',
  ),
  publicMedia(
    'gallery-mission-03',
    '/images/project3-detail-2.jpeg',
    'Across cultures',
    'Mission volunteers working together in Bohol',
    960,
    640,
    'Teamwork',
    2,
    'Learning to listen and work across language and cultural differences.',
  ),
  publicMedia(
    'gallery-mission-04',
    '/images/project3-detail-4.jpeg',
    'Community visitation',
    'A community visit during missionary service in Bohol',
    960,
    640,
    'Outreach',
    3,
    'Home visitation created space for conversation, prayer, and practical care.',
  ),
  publicMedia(
    'gallery-mission-05',
    '/images/project3-detail-6.jpeg',
    'Practical care',
    'A moment from outreach work with the local community',
    2048,
    2731,
    'Health Ministry',
    4,
    'Compassion can communicate even when words cannot.',
  ),
  publicMedia(
    'gallery-mission-06',
    '/images/project3-detail-7.jpeg',
    'Community fellowship',
    'Missionaries and local community members sharing time together',
    2731,
    2048,
    'Fellowship',
    5,
    'Sharing time and meals helped turn unfamiliar places into community.',
  ),
];

export const portfolioGallery: Gallery = {
  id: 'mission-and-making',
  slug: 'archive',
  title: 'Mission & Making',
  description:
    'A visual archive of missionary service, community, creative practice, and the experiences shaping my work.',
  state: 'published',
  displayOrder: 0,
  media: galleryMedia,
};

export const aboutPanels: Record<string, ExperienceItem[]> = {
  focus: [
    {
      label: 'Now',
      title: 'Frontend & UI/UX',
      detail:
        'Building responsive web experiences while growing my skills in interface design, accessibility, and product thinking.',
    },
    {
      label: 'Next',
      title: 'Useful digital products',
      detail:
        'Looking for junior opportunities where I can contribute thoughtful work, learn from a team, and keep improving.',
    },
  ],
  experience: [
    {
      label: '2024—',
      title: 'Frontend & portfolio development',
      detail:
        'Personal projects using Next.js, React, TypeScript, Tailwind CSS, responsive layouts, and Vercel.',
    },
    {
      label: '9 mo.',
      title: '64th Batch Missionary',
      detail:
        'International volunteer service with the 1000 Missionary Movement at Fatima Church in Bohol, Philippines.',
    },
    {
      label: 'Design',
      title: 'Graphic design',
      detail: 'Experience creating product concepts, packaging, marketing visuals, and presentation assets.',
    },
  ],
  education: [
    {
      label: 'Degree',
      title: 'Software Engineering',
      detail:
        'Completed a bachelor’s degree focused on programming, software engineering fundamentals, and development processes.',
    },
  ],
  toolkit: [
    {
      label: 'Code',
      title: 'Web & mobile',
      detail:
        'JavaScript, TypeScript, HTML, CSS, Python, Dart, React, Next.js, Flutter, Django, and Tailwind CSS.',
    },
    {
      label: 'Design',
      title: 'Visual tools',
      detail: 'Figma, Adobe Photoshop, Illustrator, CorelDRAW, and responsive interface design.',
    },
    {
      label: 'Flow',
      title: 'Build & delivery',
      detail: 'Git, GitHub, Firebase, Vercel, Claude Code, and AI-assisted creative tools.',
    },
  ],
};

export const opportunityTopics = [
  'Junior frontend and UI/UX opportunities',
  'Websites and technology for communities',
  'Mobile products with clear, accessible interfaces',
];

export const testimony = {
  label: 'Missionary Testimony',
  heading: 'Sent to serve. Changed by the people I met.',
  homeIntroduction:
    'I served as a 64th Batch missionary with the 1000 Missionary Movement in Bohol, Philippines. During nine months of international service, I learned that ministry begins with humility, presence, and a willingness to help—even when language and culture are unfamiliar.',
  identity: [
    '64th Batch Missionary',
    '1000 Missionary Movement',
    'Fatima Church, Bohol, Philippines',
    'Nine months of international service',
    'Originally from Mongolia',
  ],
  featuredStory: {
    title: 'A simple act of care',
    text:
      'During a home visitation, an older man led us to his wife, who was not feeling well. We gave her a foot massage, checked her blood pressure, shared basic health advice, and prayed with the family. I could not fully understand their language, but when I saw tears in the man’s eyes, I realized that compassion can communicate beyond words.',
  },
  quote:
    'Somewhere, someone is crying out for hope. We must be willing to become the voice, the hands, and the feet that bring it.',
  storyMoments: [
    {
      title: 'From Mongolia',
      text:
        'Raised in a Mongolian herding family, close to nature and shaped by a culture of endurance, responsibility, and hospitality.',
    },
    {
      title: 'Bohol mission field',
      text:
        'Crossing language and cultural barriers through visitation, gospel outreach, health ministry, and cooperation with the local church.',
    },
    {
      title: 'Service beyond words',
      text:
        'Learning that listening, prayer, practical care, and consistent presence can communicate when language cannot.',
    },
  ],
  lessons: [
    'Ministry begins with humility',
    'Listening is part of service',
    'Compassion crosses language barriers',
    'Results belong to God',
    'Teamwork strengthens mission',
    'The church is an international family',
    'Practical care can open spiritual conversations',
    'Mission requires preparation and a teachable heart',
  ],
  serviceAreas: [
    'Church and community outreach',
    'Youth activities',
    'Basic health ministry support',
    'Websites and technology',
    'Visual design and media',
    'Communication and event support',
  ],
  closing:
    'I am still learning and growing, but I want to remain available to God. Whether through visitation, health ministry, technology, communication, youth work, or simple acts of service, I want to use what He has given me to bring hope to others.',
} as const;

export const navigation = [
  { label: 'Work', href: '/#work', chapter: 'work' },
  { label: 'Testimony', href: '/testimony', chapter: null },
  { label: 'Gallery', href: '/#gallery', chapter: 'gallery' },
  { label: 'About', href: '/#about', chapter: 'about' },
  { label: 'Skills', href: '/#skills', chapter: 'skills' },
  { label: 'Contact', href: '/#contact', chapter: 'contact' },
];
