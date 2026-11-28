// netlify/functions/nearby.js
// Sky relay — lets the web page ask a live ADS-B feed for aircraft near a point.
//
// WHY IT EXISTS: a web page in a browser is FORBIDDEN from calling the free
// ADS-B feeds directly (they send no CORS headers). So the page calls THIS
// function instead, and this function — running on Netlify's servers, not in
// a browser — calls the feed and hands the answer back to the page.
//
// WORKS WITH sky_check.py: same feed, same URL shape, same aircraft fields.
// sky_check.py asks:  https://api.adsb.lol/v2/lat/{lat}/lon/{lon}/dist/{dist}
// This relay asks the same address for each circle it covers, and returns
// the same aircraft objects (hex, flight, lat, lon, alt_baro, gs, baro_rate,
// squawk, category, t) — so the page sees the same planes the script sees.
//
// WHAT IT DOES (matches the sketch in sky-page-v1/index.html, part 6):
//   1. The page asks: GET /api/nearby?lat=42.76&lon=-71.47
//   2. One feed call only covers a 250-nautical-mile circle, and the page
//      shows aircraft out to 500 miles — so the relay fires 4 calls in
//      parallel: one centred on the visitor, plus three offset 200 NM away
//      (north, south-east, south-west).
//   3. Primary feed: adsb.lol (the one sky_check.py proves works).
//      Backup feed: adsb.fi, same path shape. If the primary call for a
//      circle fails or times out, the backup is tried for that circle.
//   4. The circles are merged into ONE list, duplicates dropped by hex
//      code (the same plane appears in overlapping circles), keeping the
//      newest position per aircraft.
//   5. Trimmed to 500 miles from the visitor (Haversine — the same
//      formula sky_check.py uses), nearest first, capped at 200 aircraft.
//   6. Answers as JSON with CORS enabled, so any browser may call it.
//   7. Each circle's answer is cached ~15 seconds, so a burst of visitors
//      does not hammer the free feeds.
//   8. Cost: $0 on Netlify Functions free tier at this project's traffic.
//   9. Privacy: the relay sees only a lat/lon. No name, no account,
//      nothing stored.

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json",
};

const CIRCLE_RADIUS_NM = 250; // one feed call covers 250 nautical miles
const COVERAGE_MILES = 500; // the page shows aircraft within 500 miles
const OFFSET_NM = 200; // offset circle centres, in nautical miles
const MAX_AIRCRAFT = 200;
const CACHE_SECONDS = 15;
const FETCH_TIMEOUT_MS = 8000;

const cache = new Map(); // feed URL -> { at: ms, data }

// Where you end up going `distNm` nautical miles from (lat, lon)
// on a compass bearing of `bearingDeg` (0 = north, 90 = east, ...).
function destination(lat, lon, bearingDeg, distNm) {
  const R = 3440.065; // Earth radius in nautical miles
  const d = distNm / R;
  const br = (bearingDeg * Math.PI) / 180;
  const p1 = (lat * Math.PI) / 180;
  const l1 = (lon * Math.PI) / 180;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(br));
  const l2 = l1 + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return { lat: (p2 * 180) / Math.PI, lon: (((l2 * 180) / Math.PI + 540) % 360) - 180 };
}

// Distance between two lat/lon points, in miles. Same haversine
// formula as sky_check.py.
function haversineMiles(lat1, lon1, lat2, lon2) {
  const R = 3958.8; // Earth radius in miles
  const p1 = (lat1 * Math.PI) / 180;
  const p2 = (lat2 * Math.PI) / 180;
  const dphi = ((lat2 - lat1) * Math.PI) / 180;
  const dl = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dphi / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

async function fetchJson(url) {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.at < CACHE_SECONDS * 1000) {
    return { data: cached.data, cached: true };
  }
  const res = await fetch(url, {
    headers: { "User-Agent": "sky-check-relay/1.0" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  cache.set(url, { at: Date.now(), data });
  return { data, cached: false };
}

async function fetchCircle(lat, lon) {
  const latStr = lat.toFixed(4);
  const lonStr = lon.toFixed(4);
  // Primary: adsb.lol — the feed sky_check.py proves works.
  const lol = `https://api.adsb.lol/v2/lat/${latStr}/lon/${lonStr}/dist/${CIRCLE_RADIUS_NM}`;
  try {
    return await fetchJson(lol);
  } catch (err) {
    // Backup: adsb.fi, same path shape, for this same circle.
    const fi = `https://opendata.adsb.fi/api/v2/lat/${latStr}/lon/${lonStr}/dist/${CIRCLE_RADIUS_NM}`;
    return await fetchJson(fi);
  }
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS, body: "" };
  }

  const q = event.queryStringParameters || {};
  const lat = parseFloat(q.lat);
  const lon = parseFloat(q.lon);
  if (
    Number.isNaN(lat) || Number.isNaN(lon) ||
    lat < -90 || lat > 90 || lon < -180 || lon > 180
  ) {
    return {
      statusCode: 400,
      headers: CORS,
      body: JSON.stringify({ error: "need ?lat= and ?lon=, e.g. /api/nearby?lat=42.76&lon=-71.47" }),
    };
  }

  // 4 circles: the visitor's spot, plus north, south-east, south-west.
  const centres = [
    { lat, lon },
    destination(lat, lon, 0, OFFSET_NM),
    destination(lat, lon, 120, OFFSET_NM),
    destination(lat, lon, 240, OFFSET_NM),
  ];

  const results = await Promise.allSettled(centres.map((c) => fetchCircle(c.lat, c.lon)));

  // Merge, dropping duplicates by hex code, keeping the newest position.
  const byHex = new Map();
  let anyCached = false;
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    const { data, cached } = r.value;
    anyCached = anyCached || cached;
    for (const p of data.ac || []) {
      if (!p.hex) continue;
      const prev = byHex.get(p.hex);
      const seen = p.seen_pos ?? p.seen ?? Infinity;
      const prevSeen = prev ? (prev.seen_pos ?? prev.seen ?? Infinity) : Infinity;
      if (!prev || seen < prevSeen) byHex.set(p.hex, p);
    }
  }

  const aircraft = [...byHex.values()]
    .filter((p) => p.lat != null && p.lon != null)
    .map((p) => ({ ...p, _dist: haversineMiles(lat, lon, p.lat, p.lon) }))
    .filter((p) => p._dist <= COVERAGE_MILES)
    .sort((a, b) => a._dist - b._dist)
    .slice(0, MAX_AIRCRAFT)
    .map(({ _dist, ...p }) => p);

  return {
    statusCode: 200,
    headers: CORS,
    body: JSON.stringify({ aircraft, count: aircraft.length, now: Date.now(), cached: anyCached }),
  };
};
