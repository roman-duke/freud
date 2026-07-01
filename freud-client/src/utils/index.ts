// TODO: Read the exact implementation of this as this code was literally just copied
// without understanding
export function uuid() {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (
      +c ^
      (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))
    ).toString(16),
  );
}

export function getRandomUsername(usernames: string[]): string {
  return usernames[Math.floor(Math.random() * usernames.length)];
}

export const usernameShortener = (u: string) => {
  // If the length of the username is greater than 12 characters, then shorten it
  // The shortening is going to be somewhat strategic
  if (u.length <= 13) return u;

  return u
    .split(" ")
    .reduce((acc, prev) => {
      if (acc.length > 13) return acc;

      acc += prev.slice(0, 13) + " ";
      return acc;
    }, "")
    .slice(0, 13);
};

export const clamp = (num: number, min: number, max: number) =>
  Math.floor(Math.min(max, Math.max(num, min)));

export function toOrdinal(n: number): string {
  if (!Number.isInteger(n) || n < 1) {
    throw new Error("Input must be a positive integer!");
  }

  const lastDigit = n % 10;
  const lastTwoDigits = n % 100;

  // There are special cases that break the rule. We cater to those first
  const specialCases = [11, 12, 13];
  if (specialCases.includes(lastTwoDigits)) {
    return `${n}th`;
  }

  switch (lastDigit) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

// Tie-aware "standard competition ranking" (1224): players with equal scores
// share the same rank, and the next distinct score skips accordingly.
//   scores [100, 100, 50, 40]  ->  ranks [1, 1, 3, 4]
// Returns a map of playerId -> rank. Input order doesn't matter.
export function computeRanks(
  players: { id: string; score: number }[],
): Map<string, number> {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const ranks = new Map<string, number>();

  sorted.forEach((player, i) => {
    const prev = sorted[i - 1];
    // Same score as the player above -> inherit their rank; otherwise the rank
    // is this player's 1-based position (which is what creates the gap on ties).
    if (prev && player.score === prev.score) {
      ranks.set(player.id, ranks.get(prev.id)!);
    } else {
      ranks.set(player.id, i + 1);
    }
  });

  return ranks;
}

export function extractGameCode(input: string): string {
  try {
    const url = new URL(input);
    return url.search.slice(1);
  } catch {
    return input;
  }
}
