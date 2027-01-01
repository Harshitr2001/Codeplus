import { Course } from '../models/Course.js';
import { Stats } from '../models/Stats.js';
import { User } from '../models/User.js';

const MONTHS_SHOWN = 12;
const METRICS = ['users', 'subscription', 'views'];

const monthKey = date => date.toISOString().slice(0, 7);

const lastMonths = (now, count) =>
  Array.from({ length: count }, (_, index) =>
    monthKey(
      new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - count + 1 + index)
      )
    )
  );

/** Stores the current totals as this month's figures. */
export const recordSnapshot = async () => {
  const now = new Date();
  const [users, subscription, viewTotals] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ 'subscription.status': 'active' }),
    Course.aggregate([{ $group: { _id: null, total: { $sum: '$views' } } }]),
  ]);

  return Stats.findOneAndUpdate(
    { month: monthKey(now) },
    { users, subscription, views: viewTotals[0]?.total ?? 0, createdAt: now },
    { upsert: true, returnDocument: 'after' }
  );
};

/**
 * Lines the snapshots up with the last 12 months. Totals are cumulative, so a month without a
 * snapshot repeats the one before it.
 */
export const buildTimeline = (snapshots, now) => {
  // Snapshots written by the first version of the app have no month field.
  const byMonth = new Map(
    snapshots.map(item => [item.month ?? monthKey(item.createdAt), item])
  );
  let previous = { users: 0, subscription: 0, views: 0 };

  return lastMonths(now, MONTHS_SHOWN).map(month => {
    const { users, subscription, views } = byMonth.get(month) ?? previous;
    previous = { users, subscription, views };
    return { month, ...previous };
  });
};

/** Percentage change since last month, or null when last month was zero. */
export const percentageChange = (current, previous) =>
  previous === 0
    ? null
    : Math.round(((current - previous) / previous) * 1000) / 10;

export const getDashboard = async () => {
  const latest = await recordSnapshot();
  const snapshots = await Stats.find().sort({ createdAt: -1 }).limit(24).lean();
  const timeline = buildTimeline(snapshots.reverse(), latest.createdAt);
  const [previous, current] = timeline.slice(-2);

  const summary = Object.fromEntries(
    METRICS.flatMap(metric => {
      const percentage = percentageChange(current[metric], previous[metric]);
      return [
        [`${metric}Count`, current[metric]],
        [`${metric}Percentage`, percentage],
        [`${metric}Profit`, current[metric] >= previous[metric]],
      ];
    })
  );

  return { stats: timeline, updatedAt: latest.createdAt, ...summary };
};
