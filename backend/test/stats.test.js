import './helpers.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildTimeline, percentageChange } from '../src/services/stats.js';

describe('dashboard figures', () => {
  it('fills 12 months, repeats totals over gaps and reads old snapshots', () => {
    const now = new Date('2027-01-15T00:00:00Z');
    const timeline = buildTimeline(
      [
        {
          users: 4,
          subscription: 1,
          views: 10,
          createdAt: new Date('2026-10-20'),
        },
        {
          month: '2027-01',
          users: 9,
          subscription: 3,
          views: 40,
          createdAt: now,
        },
      ],
      now
    );

    assert.equal(timeline.length, 12);
    assert.equal(timeline[0].month, '2026-02');
    assert.deepEqual(
      timeline.slice(7).map(item => item.views),
      [0, 10, 10, 10, 40]
    );
  });

  it('reports change since last month', () => {
    assert.equal(percentageChange(15, 10), 50);
    assert.equal(percentageChange(5, 10), -50);
    assert.equal(percentageChange(15, 0), null);
  });
});
