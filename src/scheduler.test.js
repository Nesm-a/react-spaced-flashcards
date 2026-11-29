import { newCard, review, dueCards, stats } from './scheduler.js';

const DAY = 24 * 60 * 60 * 1000;
const t0 = 1_700_000_000_000;

describe('scheduler', () => {
  it('grows the interval on good answers: 1, 6, then by ease', () => {
    let c = newCard('a', 'b', t0);
    c = review(c, 4, t0);
    expect(c.interval).toBe(1);
    c = review(c, 4, t0);
    expect(c.interval).toBe(6);
    c = review(c, 4, t0);
    expect(c.interval).toBe(15);
  });

  it('resets after a failed review', () => {
    let c = newCard('a', 'b', t0);
    c = review(review(c, 5, t0), 5, t0);
    c = review(c, 0, t0);
    expect(c.reps).toBe(0);
    expect(c.interval).toBe(1);
  });

  it('never lets ease drop under 1.3', () => {
    let c = newCard('a', 'b', t0);
    for (let i = 0; i < 20; i++) c = review(c, 3, t0);
    expect(c.ease).toBeGreaterThanOrEqual(1.3);
  });

  it('sets the due date from the interval', () => {
    const c = review(newCard('a', 'b', t0), 4, t0);
    expect(c.due).toBe(t0 + DAY);
  });

  it('lists due cards, oldest first, and counts stats', () => {
    const a = { ...newCard('a', 'b', t0), due: t0 - 5 };
    const b = { ...newCard('c', 'd', t0), due: t0 - 10 };
    const c = { ...newCard('e', 'f', t0), due: t0 + DAY, interval: 30 };
    expect(dueCards([a, b, c], t0).map((x) => x.front)).toEqual(['c', 'a']);
    expect(stats([a, b, c], t0)).toEqual({ total: 3, due: 2, learned: 1 });
  });
});
