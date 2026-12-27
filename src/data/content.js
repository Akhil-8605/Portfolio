/* =====================================================================
   Everything you'd edit lives here: words, links, projects, colours.
   ===================================================================== */
const imgs = (folder, count, ext = 'png') =>
  Array.from({ length: count }, (_, i) => `/assets/${folder}/image${i + 1}.${ext}`);

export const SITE = {
  whatsapp: 'https://wa.me/918605050804',
  email: 'akhileshadam186@gmail.com',
  phone: '+91 8605050804',
  location: 'Solapur, Maharashtra',
  github: 'https://github.com/akhil8605',
  linkedin: 'https://www.linkedin.com/in/akhil-8605-adam/',
  instagram: 'https://www.instagram.com/itz__your__akil/',
  freelancer: 'https://www.freelancer.in/u/akhil8605',
  resume: '/assets/Akhil Adam Resume.pdf',
  lastPortfolio: '/#hello',
  brushes: 12,
  swarm: 42,
};

/* Tubes of paint. Each letter or stroke is loaded with three of these. */
export const PAINT = {
  canvas: '#F1F2F0', blue: '#1C2FD0', blueLight: '#3E63FF', blueDeep: '#101A86',
  yellow: '#FFC20E', yellowLight: '#FFDE45', orange: '#FF8A12',
  red: '#E5391B', redLight: '#FF6A3C', redDeep: '#A81C10',
  green: '#0B7F5C', rose: '#D22B66', violet: '#6432C4',
  white: '#FBFBF7', graphite: '#3A3A42',
};

/* id must match a picture made by tools/prepare_pictures.py */
export const WORK = [
  {
    id: 'unicore',
    title: 'Unicore',
    badge: 'Educational Tool',
    tags: ['React', 'Node.js', 'Firebase', 'Firestore'],
    url: 'https://unicore-8605.vercel.app',
    codeUrl: 'https://github.com/akhil-8605',
    text: 'A modern University Management System designed to efficiently handle academic and administrative tasks for mid-level institutions.',
    fullDescription:
      'The University Management System is a modern platform built to streamline day-to-day academic and administrative operations for mid-sized universities — bringing student dashboard, admin panel, course scheduling, events, notice board, test results, and library management into one centralized workspace.',
    features: [
      'Student & Admin Dashboards',
      'Course Scheduling',
      'Events & Notice Board',
      'Class-Test Result Portal',
      'Library Management',
      'Scalable Firestore Sync',
    ],
    images: imgs('Unicore', 10, 'png'),
  },
  {
    id: 'kitees',
    title: 'Kitees',
    badge: 'E-commerce',
    tags: ['React', 'Node.js', 'Firebase', 'Framer Motion'],
    url: 'https://kitees.vercel.app',
    codeUrl: 'https://github.com/akhil-8605',
    text: 'A modern e-commerce platform for electronics kits and components, tailored for electronics students and enthusiasts.',
    fullDescription:
      'An innovative e-commerce platform crafted specifically for electronics students and hobbyists, offering a wide range of electronic kits, components, and DIY tools with smart filtering, detailed specs, student-friendly pricing, and secure checkout.',
    features: [
      'Smart Kit & Part Filtering',
      'Detailed Component Specs',
      'Student-Friendly Pricing',
      'Secure Checkout Flow',
      'Framer Motion Transitions',
      'Real-Time Cart & Orders',
    ],
    images: imgs('Kitees', 10, 'png'),
  },
  {
    id: 'chargebay',
    title: 'ChargeBay',
    badge: 'Corporate Website',
    tags: ['React', 'Framer Motion', 'GSAP', 'CSS3'],
    url: 'https://ChargeBay.app',
    codeUrl: 'https://github.com/akhil-8605',
    text: "High-end, modern website with sleek design and interactive features showcasing ChargeBay's EV charging solutions.",
    fullDescription:
      'A high-end corporate website featuring cutting-edge GSAP and Framer Motion animations, interactive EV charging showcases, engaging user flows, and responsive performance tuned for every device.',
    features: [
      'GSAP & Motion Choreography',
      'Interactive EV Showcase',
      'Custom CSS3 Animations',
      'High-FPS Responsiveness',
      'Modern Brand Storytelling',
      'Clean Modular UI',
    ],
    images: imgs('ChargeBay', 16, 'png'),
  },
  {
    id: 'watermanager',
    title: 'WaterManager',
    badge: 'Business Tool',
    isApplication: true,
    tags: ['React Native', 'Firestore', 'Expo Native'],
    url: 'https://github.com/akhil-8605/WaterManager',
    codeUrl: 'https://github.com/akhil-8605/WaterManager',
    text: 'High-end business application with intuitive interface for managing water bottle shop operations, customer deliveries, payments, and billing.',
    fullDescription:
      'WaterManager is a dedicated mobile application for water bottle shop owners — streamlining daily customer lists, delivery tracking, payment records, and automated billing in one clean, reliable Expo & Firestore workflow.',
    features: [
      'Customer List Management',
      'Daily Delivery Tracking',
      'Payment & Dues Ledger',
      'Instant Billing Generation',
      'Real-Time Firestore Sync',
      'Built with Expo Native',
    ],
    images: imgs('WaterManager', 11, 'jpg'),
  },
  {
    id: 'anmol-travels',
    title: 'Anmol Tours & Travels',
    badge: 'Corporate Website',
    tags: ['React', 'Framer Motion', 'WhatsApp Integration'],
    url: 'https://anmoltravels.vercel.app',
    codeUrl: 'https://github.com/akhil-8605',
    text: 'A modern corporate website for a rental car and bus service provider with clean UI, service listings, and booking features.',
    fullDescription:
      'A professional corporate website designed for Anmol Tours & Travels, showcasing rental cars, buses, tempo travelers, and custom travel packages with pricing breakdowns, WhatsApp inquiry integration, and mobile responsiveness.',
    features: [
      'Fleet & Vehicle Showcases',
      'Custom Travel Packages',
      'Transparent Pricing Cards',
      'Direct WhatsApp Booking',
      'Smooth Motion Transitions',
      'Mobile-First Layout',
    ],
    images: imgs('Anmol Travels', 10, 'png'),
  },
  {
    id: 'futureminds',
    title: 'FutureMinds',
    badge: 'Corporate Website',
    tags: ['React', 'Framer Motion', 'GSAP', 'CSS3'],
    url: 'https://futureminds.fun',
    codeUrl: 'https://github.com/akhil-8605',
    text: 'High-end company website with advanced animations for organizing summer vacation programs for kids.',
    fullDescription:
      'An award-style company website built for organizing summer vacation programs for children, combining playful interactive elements, GSAP & CSS3 motion choreography, and optimized multi-device performance.',
    features: [
      'Playful Interactive UI',
      'GSAP Scroll Animations',
      'Program & Camp Showcases',
      'Advanced CSS3 Effects',
      'Fast Mobile Performance',
      'Engaging Parent Flows',
    ],
    images: imgs('Futureminds', 8, 'png'),
  },
  {
    id: 'vishwalatarati',
    title: 'Vishwalatarati',
    badge: 'Corporate Website',
    tags: ['React', 'Framer Motion', 'EmailJS', 'CSS3'],
    url: 'https://vishwalatarati.in',
    codeUrl: 'https://github.com/akhil-8605',
    text: 'A modern digital solutions company website showcasing software, web, and app development services at affordable prices.',
    fullDescription:
      'A visually engaging company website for Vishwalatarati — a digital solutions provider specializing in software, web, and mobile app development with sleek animations, EmailJS contact workflows, and responsive layouts.',
    features: [
      'Software & App Showcases',
      'EmailJS Inquiry Flow',
      'Framer Motion Transitions',
      'Responsive Grid Layout',
      'Cost-Effective Tiers',
      'Clean Brand Identity',
    ],
    images: imgs('Vishwalatarati', 10, 'png'),
  },
  {
    id: 'textntalk',
    title: 'TextNTalk',
    badge: 'Mobile Application',
    isApplication: true,
    tags: ['Android Studio', 'Java', 'XML', 'ML Kit', 'Firebase'],
    url: 'https://github.com/akhil-8605',
    codeUrl: 'https://github.com/akhil-8605',
    text: 'Advanced Android translation app supporting five Indian languages.',
    fullDescription:
      'Sophisticated Android application built with Java, XML, and Google ML Kit — supporting real-time translation across five Indian languages, text-to-speech, camera OCR text recognition, offline mode, and AI-powered word explanations.',
    features: [
      '5 Indian Languages',
      'ML Kit Camera OCR',
      'Text-to-Speech Output',
      'Offline Translation Mode',
      'AI Word Explanations',
      'Firebase Integration',
    ],
    images: imgs('Textntalk', 10, 'jpg'),
  },
  {
    id: 'grocery',
    title: 'Grocery',
    badge: 'E-commerce',
    tags: ['HTML', 'Firebase', 'JS Canvas', 'Google Sign-In'],
    url: 'https://akhil-8605.github.io/grocery/',
    codeUrl: 'https://github.com/akhil-8605/grocery',
    text: 'An online grocery platform with seamless QR payment integration and billing features.',
    fullDescription:
      'A user-centric online grocery platform featuring Google Sign-In authentication, wide product browsing, seamless QR payment integration, and automated Canvas-based billing report generation.',
    features: [
      'Google Sign-In Auth',
      'QR Payment Integration',
      'Canvas Billing Reports',
      'Firebase Order Storage',
      'Fast Cart & Checkout',
      'Clean Storefront UI',
    ],
    images: imgs('Grocery', 7, 'png'),
  },
  {
    id: 'student-marks',
    title: 'Student Marks Management',
    badge: 'Educational Tool',
    tags: ['React', 'Chart.js', 'ExcelJS', 'Canvas'],
    url: 'https://akhil-8605.github.io/student-marks/',
    codeUrl: 'https://github.com/akhil-8605/student-marks',
    text: 'A comprehensive student marks management system with advanced Excel/image export and detailed reporting features.',
    fullDescription:
      'An intuitive academic performance tracking system offering subject-wise mark entry, automated grade calculation, Chart.js analytics, and one-click ExcelJS & Canvas image report exports for schools and coaching centers.',
    features: [
      'Subject-Wise Mark Entry',
      'Automated Grade Calc',
      'Chart.js Visual Analytics',
      'ExcelJS Spreadsheet Export',
      'Canvas Image Report Cards',
      'Offline Local Storage',
    ],
    images: imgs('Studentmarks', 5, 'png'),
  },
  {
    id: 'projectnest',
    title: 'ProjectNest',
    badge: 'Marketplace',
    tags: ['HTML5', 'CSS3', 'JavaScript'],
    url: 'https://akhil-8605.github.io/ProjectNest/',
    codeUrl: 'https://github.com/akhil-8605/ProjectNest',
    text: 'A comprehensive online marketplace for engineering students to explore, customize, and purchase final year projects.',
    fullDescription:
      'An all-in-one online marketplace tailored for engineering students across Electronics, Computer Science, Mechanical, and Civil streams — complete with project descriptions, demo previews, source code packages, and support.',
    features: [
      'Multi-Branch Categories',
      'Demo & Source Packages',
      'Custom Project Requests',
      'Detailed Documentation',
      'Responsive Catalog UI',
      'Student Support Flow',
    ],
    images: imgs('Projectnest', 8, 'png'),
  },
];

export const APPS = [
  {
    title: 'WaterManager',
    text: 'Mobile app for water bottle shop owners to manage deliveries, payments, and billing.',
    url: 'https://github.com/akhil-8605/WaterManager',
  },
  {
    title: 'TextNTalk',
    text: 'Android translation app with ML Kit OCR, TTS, and offline support for five Indian languages.',
    url: 'https://github.com/akhil-8605',
  },
];

export const STORY = [
  {
    year: 'SSC',
    title: 'Shri Markandeya High School — Secondary (X) SSC',
    text: 'Where the spark began. Before writing my first real line of code, I was already hooked on figuring out how software worked.',
  },
  {
    year: '2022',
    title: 'Got my very first laptop',
    text: 'Everything changed the day I opened it — late nights, broken builds, and the thrill of making something appear on screen.',
  },
  {
    year: '2022–25',
    title: 'Diploma in Computer Science & Engineering',
    text: 'Spent three foundational years at SPM Polytechnic College, Kumthe, Solapur turning curiosity into real engineering habits.',
  },
  {
    year: '2023',
    title: 'Dived deep into modern technologies',
    text: 'Went way past the syllabus — exploring web frameworks, backend logic, and shipping projects just to see what I could build.',
  },
  {
    year: 'Now',
    title: 'B.Tech in Computer Science & Engineering (2025 – Present)',
    text: "Currently at MAEER's MIT College of Railway Engineering and Research, Barshi — pushing my craft further every single week.",
  },
];

export const SKILL_CATEGORIES = [
  'All',
  'Frontend',
  'Backend',
  'Artificial Intelligence',
  'Mobile',
  'Programming',
  'Cloud',
  'Database',
  'Design',
];

export const SKILLS = [
  { name: 'JavaScript', level: 98, category: 'Programming', pigment: '#FFC20E', ink: '#14131A' },
  { name: 'React', level: 95, category: 'Frontend', pigment: '#1C2FD0', ink: '#FFFFFF' },
  { name: 'Firebase', level: 95, category: 'Cloud', pigment: '#FF8A12', ink: '#FFFFFF' },
  { name: 'Figma', level: 92, category: 'Design', pigment: '#D22B66', ink: '#FFFFFF' },
  { name: 'Java', level: 90, category: 'Programming', pigment: '#A81C10', ink: '#FFFFFF' },
  { name: 'Android Studio', level: 88, category: 'Mobile', pigment: '#0B7F5C', ink: '#FFFFFF' },
  { name: 'Python', level: 86, category: 'Artificial Intelligence', pigment: '#6432C4', ink: '#FFFFFF' },
  { name: 'Next.js', level: 85, category: 'Frontend', pigment: '#101A86', ink: '#FFFFFF' },
  { name: 'AI / ML', level: 85, category: 'Artificial Intelligence', pigment: '#D22B66', ink: '#FFFFFF' },
  { name: 'C++', level: 85, category: 'Programming', pigment: '#3E63FF', ink: '#FFFFFF' },
  { name: 'AI Video', level: 80, category: 'Artificial Intelligence', pigment: '#FF8A12', ink: '#FFFFFF' },
  { name: 'React Native', level: 80, category: 'Mobile', pigment: '#1C2FD0', ink: '#FFFFFF' },
  { name: 'Node.js', level: 75, category: 'Backend', pigment: '#0B7F5C', ink: '#FFFFFF' },
  { name: 'GCP', level: 75, category: 'Cloud', pigment: '#3E63FF', ink: '#FFFFFF' },
  { name: 'MongoDB', level: 60, category: 'Database', pigment: '#0B7F5C', ink: '#FFFFFF' },
];

export const DISCIPLINES = [
  {
    kind: 'ai',
    title: 'Artificial Intelligence',
    pigment: '#6432C4',
    description:
      'Building intelligent systems using machine learning, neural networks, AI video pipelines, and natural language processing.',
    items: ['Machine Learning', 'Deep Learning', 'AI Video', 'AI Automation'],
  },
  {
    kind: 'web',
    title: 'Web Development',
    pigment: '#1C2FD0',
    description:
      'Building scalable web applications with React, Node.js, MongoDB, Firebase, and modern technologies.',
    items: ['Responsive Design', 'API Integration', 'Database Design', 'Performance Optimization'],
  },
  {
    kind: 'mobile',
    title: 'Mobile Development',
    pigment: '#0B7F5C',
    description:
      'Creating native Android apps and cross-platform solutions with React Native and Expo.',
    items: ['Native Android', 'React Native', 'API Integration', 'App Store Deployment'],
  },
  {
    kind: 'design',
    title: 'UI/UX Design',
    pigment: '#D22B66',
    description:
      'Designing beautiful and intuitive user interfaces and experiences using Figma.',
    items: ['User Research', 'Wireframing', 'Prototyping', 'Design Systems'],
  },
];
