// The numbers that shape a run of Letter Ladder: how the five ladders are
// scored, how much a hint costs, and how long a ladder's time bonus lasts.
// Kept apart from the rules in ladder.js so the balance is easy to tune.

export const POINTS = {
  // Solving a ladder at all.
  solve: 100,
  // Per step saved under par + 2: finishing in par steps earns 2 steps'
  // worth, par + 1 earns one, par + 2 or worse earns none.
  stepBonus: 20,
  stepSlack: 2,
  // One point per second left of the par time, up to the full bonus.
  timeBonusMax: 90,
  parSeconds: 90,
  // Each hint shows the next word of a shortest climb and costs this much.
  hintCost: 30,
  maxHints: 2,
};

// Stars for a solved ladder: three for a climb at par or one over, two
// for two or three over, one for finishing at all.
export const STAR_STEPS_OVER_PAR = { three: 1, two: 3 };
