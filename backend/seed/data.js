export const DEMO_PASSWORD = 'Codeplus@123';

export const users = {
  admin: { name: 'Asha Admin', email: 'admin@codeplus.test', role: 'admin' },
  faculty: {
    name: 'Farhan Faculty',
    email: 'faculty@codeplus.test',
    role: 'faculty',
    wantedTobeFaculty: true,
    department: 'Computer Science & Engineering',
  },
  secondFaculty: {
    name: 'Meera Mentor',
    email: 'mentor@codeplus.test',
    role: 'faculty',
    wantedTobeFaculty: true,
    department: 'Computer Science & Engineering',
  },
  subscriber: { name: 'Sara Subscriber', email: 'subscriber@codeplus.test' },
  student: { name: 'Nikhil Newcomer', email: 'student@codeplus.test' },
  applicant: {
    name: 'Arjun Applicant',
    email: 'applicant@codeplus.test',
    wantedTobeFaculty: true,
    department: 'Electrical Engineering',
  },
};

export const courses = [
  {
    title: 'Operating Systems',
    category: 'Core CS',
    poster: 'operating-systems.jpg',
    creator: 'secondFaculty',
    views: 96,
    description:
      'Processes, scheduling, memory and file systems, explained through small experiments.',
    lectures: [
      ['Processes and threads', 'What the kernel keeps track of for each.'],
      ['CPU scheduling', 'Round robin, priorities and fairness.'],
      ['Virtual memory', 'Pages, page tables and what a page fault costs.'],
    ],
  },
  {
    title: 'Objects and Design',
    category: 'Object Oriented Programming',
    poster: 'oop-design.jpg',
    creator: 'faculty',
    views: 74,
    description:
      'Move from classes that merely compile to classes that are easy to change.',
    lectures: [
      ['Responsibilities', 'Decide what a class should and should not know.'],
      ['Composition over inheritance', 'Two designs for the same problem.'],
    ],
  },
  {
    title: 'MongoDB Modelling',
    category: 'Databases',
    poster: 'mongodb-modelling.jpg',
    creator: 'secondFaculty',
    views: 131,
    description:
      'Choose between embedding and referencing, and design indexes around real queries.',
    lectures: [
      ['Documents and collections', 'How MongoDB stores your data.'],
      ['Embed or reference', 'Questions to ask before you decide.'],
      ['Indexes', 'Reading an explain plan.'],
    ],
  },
  {
    title: 'Machine Learning Basics',
    category: 'Machine Learning',
    poster: 'ml-basics.jpg',
    creator: 'secondFaculty',
    views: 188,
    description:
      'Regression, classification and how to tell whether a model is any good.',
    lectures: [
      ['Linear regression', 'Fit a line, then measure how wrong it is.'],
      ['Train and test data', 'Why a perfect score can be a bad sign.'],
    ],
  },
  {
    title: 'Flutter from Zero',
    category: 'App Development',
    poster: 'flutter-apps.jpg',
    creator: 'faculty',
    views: 152,
    description:
      'Build and release a small mobile app from a single code base.',
    lectures: [
      ['Widgets', 'Everything on the screen is a widget.'],
      ['State', 'Keep the screen in step with your data.'],
      ['Navigation', 'Move between screens and pass values along.'],
    ],
  },
  {
    title: 'DSA Patterns',
    category: 'Data Structure & Algorithms',
    poster: 'dsa-patterns.jpg',
    creator: 'faculty',
    views: 264,
    description:
      'Recognise the handful of patterns behind most interview problems.',
    lectures: [
      ['Two pointers', 'Turn a nested loop into a single pass.'],
      ['Sliding window', 'Best subarray questions without the recount.'],
      ['Tree traversal', 'Depth first, breadth first and when to use each.'],
    ],
  },
  {
    title: 'Practical AI',
    category: 'Artificial Intelligence',
    poster: 'practical-ai.jpg',
    creator: 'secondFaculty',
    views: 119,
    description:
      'Search, planning and decision making, with a small game to practise on.',
    lectures: [
      ['Searching for a goal', 'Breadth first search and A*.'],
      ['Playing against an opponent', 'Minimax on a tiny board.'],
    ],
  },
  {
    title: 'Full Stack with MERN',
    category: 'Web development',
    poster: 'mern-stack.jpg',
    creator: 'faculty',
    views: 342,
    description:
      'Build a complete web app with MongoDB, Express, React and Node.js.',
    lectures: [
      ['Project setup', 'Folder layout, scripts and environment settings.'],
      ['A REST API', 'Routes, validation and error handling with Express.'],
      ['React screens', 'Components, state and talking to the API.'],
      ['Login', 'Hash passwords and protect routes.'],
    ],
  },
];

/** Totals for the 11 months before the current one. */
export const monthlyTotals = [
  [1, 0, 90],
  [1, 0, 160],
  [2, 0, 228],
  [2, 0, 305],
  [3, 0, 412],
  [3, 1, 540],
  [4, 1, 655],
  [4, 1, 790],
  [5, 1, 934],
  [5, 1, 1085],
  [5, 1, 1210],
].map(([users, subscription, views]) => ({ users, subscription, views }));
