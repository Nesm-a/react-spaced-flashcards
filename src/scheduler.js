// A simplified version of the SM-2 spaced repetition algorithm.
const DAY = 24 * 60 * 60 * 1000;

export function newCard(front, back, now = Date.now()) {
  return { id: crypto.randomUUID(), front, back, ease: 2.5, interval: 0, reps: 0, due: now };
}

/** quality: 0 (forgot), 3 (hard), 4 (good), 5 (easy) */
export function review(card, quality, now = Date.now()) {
  let { ease, interval, reps } = card;
  if (quality < 3) {
    reps = 0;
    interval = 1;
  } else {
    reps += 1;
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 6;
    else interval = Math.round(interval * ease);
  }
  ease = Math.max(1.3, ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  return { ...card, ease, interval, reps, due: now + interval * DAY };
}

export function dueCards(cards, now = Date.now()) {
  return cards.filter((c) => c.due <= now).sort((a, b) => a.due - b.due);
}

export function stats(cards, now = Date.now()) {
  const due = dueCards(cards, now).length;
  const learned = cards.filter((c) => c.interval >= 21).length;
  return { total: cards.length, due, learned };
}
