import { getKey, ACCESS_CODES, limitPerHour, maxTokensCap, settingSource, LEVELS, setting, sourcesList } from "./_util.js";
import { shared } from "./_cache.js";
import { storeReady } from "./_store.js";

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ ok: true, key: Boolean(getKey()), v: "43", testing: ACCESS_CODES.length > 0, cache: shared() ? "shared" : "memory",   /* v44.49 */
    reports: storeReady() ? "kept" : "log only",   /* v44.50: are the reports of readers kept (api/_store.js)? */
    wider: setting("WIDER_KNOWLEDGE") === 1, web: setting("WIDER_KNOWLEDGE") === 1 && setting("WEB_SEARCH") === 1, widerFrom: settingSource("WIDER_KNOWLEDGE"),   /* v43 round 9: the knowledge modes the page may offer */
    why: setting("WHY_LINE") === 1, sources: (function(){ const sl = sourcesList(); return { only: setting("SOURCES_FILE_ONLY") === 1, n: sl.n, from: sl.from, malformed: sl.malformed }; })(),   /* v43 round 11 */
    limits: { RATE_LIMIT_PER_HOUR: limitPerHour(), MAX_TOKENS: maxTokensCap(), from: settingSource("RATE_LIMIT_PER_HOUR"),
              levels: Object.fromEntries(LEVELS.map(l => [l, setting("RATE_LIMIT_" + l.toUpperCase())])) } });   /* level names and limits only, never engines */   /* v43 Batch 1A: the limits in force, never a key */
}
