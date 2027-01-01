export const CATEGORIES = [
  'Web development',
  'Artificial Intelligence',
  'Data Structure & Algorithms',
  'App Development',
  'Machine Learning',
  'Object Oriented Programming',
  'Core CS',
  'Databases',
];

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Mechanical Engineering',
  'Electrical Engineering',
  'Chemical Engineering',
  'Civil Engineering',
];

export const STAFF_ROLES = ['faculty', 'admin'];
export const PASSWORD_MIN_LENGTH = 8;
export const MONTHLY_PRICE = '₹299';

const REVENUE_PER_VIEW = 0.001;

export const formatRevenue = views =>
  `₹${(views * REVENUE_PER_VIEW).toFixed(2)}`;
