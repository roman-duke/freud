// Essentially, there are about 48 "sprites" for the user to select from
// Eager (synchronous) - loads all images immediately
const imageModules = import.meta.glob("../assets/sprites/*", {
  eager: true,
  import: "default",
});

// We convert to a simple array of urls for easy access
export const images = Object.values(imageModules) as string[];
