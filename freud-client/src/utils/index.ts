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
