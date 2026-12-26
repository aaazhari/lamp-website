/* The games a link can ask for (?game=clear-to-land), and the picture each one uses. Slugs match GS in public/play.html. */
const GAMES: Record<string, string> = {
  "crane-call": "play",
  brim: "play-brim",
  "the-climb": "play-climb",
  "last-second": "play-line",
  "clear-to-land": "play-land",
  "rally-cup": "play-rally",
  "time-machine": "play-time",
  "merge-cafe": "play-cafe",
  "farm-hunt": "play-farm",
  "the-trail": "play-trail",
};

/* the slug if it is a real game, otherwise "" (the usual picture) */
export const game = (v: string | null) => {
  const s = (v || "").trim().toLowerCase().replace(/[\s_]+/g, "-");
  return Object.hasOwn(GAMES, s) ? s : "";
};
export const picture = (slug: string) => (Object.hasOwn(GAMES, slug) ? GAMES[slug] : "play");
