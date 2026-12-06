// ============ SITE SETTINGS ============
export const SITE = {
  name: "ZENON GAMING UNIVERSE",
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
    title: "Space blaster",
    description: "A colorful endless 3D space shooter. Fly your ship, blast space rocks and broken satellites, build combos and climb the live leaderboard.",
    // Tip: save the game's preview image as a 640x400 WebP in assets/thumbs/ and point here for faster loading.
    thumbnail: "https://iamguganesh.github.io/space-blaster/preview.png",
    gameUrl: "https://iamguganesh.github.io/space-blaster/",
    categories: ["Arcade", "Action"],
    featured: true, popular: true,
    releaseDate: "2026-11-30",
    orientation: "portrait", // change to "portrait" if the game is built for upright phones
    instructions: "Fly your spaceship, blast rocks and satellites, build combos, and climb the leaderboard that resets every two days. Made for ages 8 and up.",
    controls: ["Touch: drag to fly", "Keyboard / mouse: see the in-game help"],
    status: "published",
  },
  {
    id: "endless-shooter",
    title: "Endless Shooter",
    description: "A endless shooter game. waves keep coming and difficulty get increase. survive and get more points and be number one in the leaderboard.",
    thumbnail: "https://iamguganesh.github.io/endless-shooter/og-image.png",
    gameUrl: "https://iamguganesh.github.io/endless-shooter/",
    categories:["Arcade","Action"],
    featured: true, popular: true,
    releaseDate: "2026-12-04",
    orientation:"landscape",
    instructions: "Use the joystick to move around and use throwable to deal more damage. Survive as long as possible and aim for a high score.",
    controls: ["Touch: joystick to move", "Keyboard / mouse: see the in-game help"],
    status: "published",
  },
  {
    id: "rainbow-rails",
    title: "Rainbow Rails",
    description: "A colorful endless track switching game. switch the train based on the track colors.",
    thumbnail: "https://iamguganesh.github.io/rainbow-rails/images/og-image.jpg",
    gameUrl: "https://iamguganesh.github.io/rainbow-rails/",
    categories: ["Arcade", "Puzzle"],
    featured: true, popular: true,
    releaseDate: "2026-12-5",
    orientation: "portrait",
    instructions: "Switch the train based on the track colors to avoid obstacles and reach the destination.",
    controls: ["Touch: drag to switch tracks", "Keyboard / mouse: see the in-game help"],
    status: "published",
  },
  {
    id: "skyfall-defense",
    title: "Skyfall Defense",
    description: "A tower defense game where you defend your base from waves of enemies falling from the sky.",
    thumbnail: "https://iamguganesh.github.io/skyfall-defense/images/og-image.png",
    gameUrl: "https://iamguganesh.github.io/skyfall-defense/",
    categories: ["Strategy", "Action"],
    featured: true, popular: true,
    releaseDate: "2026-12-6",
    orientation: "landscape",
    instructions: "Place defense structures to defend your base from waves of enemies falling from the sky.",
    controls: ["Touch: tap to place towers", "Keyboard / mouse: see the in-game help"],
    status: "published",
  }
];
