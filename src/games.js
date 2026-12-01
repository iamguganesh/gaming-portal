// ============ SITE SETTINGS ============
export const SITE = {
  name: "ZENON Gaming Portal",
  mainSiteUrl: "https://www.mysite.com",
  tagline: "Free fictional games by K.G.ZENON Games",
  contactEmail: "guganeshkumar528@gmail.com",
  // Only these hosts may be loaded in the player. Add every host you serve games from.
  allowedHosts: ["iamguganesh.github.io", "games.mysite.com", "localhost"],
  // How Play works: "page" = open the game on its own page (full screen, best for phones)
  //                 "embed" = keep it inside the portal player. Any game can override with its own playMode.
  playMode: "page",
  pageSize: 24,          // cards per "Load more" step
  loadTimeoutMs: 20000,  // show error if a game hasn't loaded by then
};

// ============ GAME LIST ============
// Add a game = add one object. Everything else updates itself.
// Required: id, title, description, thumbnail, gameUrl, categories
// Optional: featured, popular, releaseDate (YYYY-MM-DD), orientation ("landscape"|"portrait"),
//           aspectRatio [w,h], instructions, controls (string or list), status ("published"|"draft"),
//           placeholder (true = sample URL, player will say so instead of loading)
export const GAMES = [
  {
    id: "space-blaster",
    title: "Space Blaster",
    description: "A colorful endless 3D space shooter. Fly your ship, blast space rocks and broken satellites, build combos and climb the live leaderboard.",
    // Tip: save the game's preview image as a 640x400 WebP in assets/thumbs/ and point here for faster loading.
    thumbnail: "https://iamguganesh.github.io/space-blaster/preview.png",
    gameUrl: "https://iamguganesh.github.io/space-blaster/",
    categories: ["Arcade", "Action"],
    featured: true, popular: true,
    releaseDate: "2026-11-30",
    orientation: "landscape", // change to "portrait" if the game is built for upright phones
    instructions: "Fly your spaceship, blast rocks and satellites, build combos, and climb the leaderboard that resets every two days. Made for ages 8 and up.",
    controls: ["Touch: drag to fly", "Keyboard / mouse: see the in-game help"],
    status: "published",
  },
  {
    id: "train-track",
    title: "Train Track",
    description: "Switch railway tracks and guide colorful trains to the right station.",
    thumbnail: "/assets/thumbs/train-track.svg",
    gameUrl: "https://games.mysite.com/train-track/", // PLACEHOLDER URL – replace with your real game
    categories: ["Puzzle", "Casual"],
    featured: true, popular: true,
    releaseDate: "2026-11-30",
    orientation: "landscape",
    instructions: "Trains leave on a timer. Flip the junctions so each train reaches the station that matches its color.",
    controls: ["Mouse: click a junction", "Touch: tap a junction", "Keyboard: arrow keys + Space"],
    status: "draft", placeholder: true, // sample, hidden
  },
  {
    id: "dragon-adventure",
    title: "Dragon Adventure",
    description: "Fly across floating islands, collect embers and wake the sleeping dragon.",
    thumbnail: "/assets/thumbs/dragon-adventure.svg",
    gameUrl: "https://games.mysite.com/dragon-adventure/", // PLACEHOLDER URL
    categories: ["Adventure"],
    featured: true, popular: true,
    releaseDate: "2026-11-20",
    orientation: "landscape",
    instructions: "Stay airborne, grab embers, and avoid storm clouds.",
    controls: ["Keyboard: WASD or arrows", "Touch: drag to steer"],
    status: "draft", placeholder: true, // sample, hidden
  },
  {
    id: "color-puzzle",
    title: "Color Puzzle",
    description: "Slide and match soft colors to fill every tile. One finger is enough.",
    thumbnail: "/assets/thumbs/color-puzzle.svg",
    gameUrl: "https://games.mysite.com/color-puzzle/", // PLACEHOLDER URL
    categories: ["Casual", "Puzzle"],
    popular: true,
    releaseDate: "2026-10-05",
    orientation: "portrait",
    instructions: "Drag a tile into a matching neighbor to merge them.",
    controls: "Touch or mouse: drag tiles",
    status: "draft", placeholder: true, // sample, hidden
  },
];
