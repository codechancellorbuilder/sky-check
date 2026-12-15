# What's in the sky near me

**Live:** https://skyfollow.tech

Hear a plane overhead and wonder what it is? Open this page, and it shows you the aircraft above you — ranked so the one you are most likely hearing is at the top. Tap a card to see its full profile, and tap again to confirm whether it was the one you saw or heard.

No app to install, no account, no cost.

## How to use it

1. Open the page on your phone.
2. Let it use your device location — or type a ZIP code or place name instead.
3. Look at the top 3 cards. Tap any card for the full profile: callsign, aircraft type, altitude, speed, whether it is climbing or descending, which direction it is from you, and why it ranked where it did.

## How it works

- **Location:** device GPS first; a ZIP code or place name works too. A 5-digit ZIP searches US towns first, so 03031 gives Amherst, NH.
- **Live aircraft:** the page asks a small relay every 30 seconds for live ADS-B aircraft within 500 miles of you.
- **Ranking:** every aircraft gets one score. Closer counts more, lower counts more, and heavy airliners, military aircraft and helicopters get a bonus, as do aircraft landing or taking off near a known local airport. Distance is a score, never a filter — nothing is dropped for being far away. Emergency squawks (7700, 7600, 7500) are flagged on their card.
- **If the live feed cannot be reached,** the page keeps showing sample aircraft and says so in the banner, instead of going blank.

## Data sources

Live aircraft positions come from the free public ADS-B feeds **adsb.lol** (primary) and **adsb.fi** (backup), reached through a Netlify serverless function in this repo (`netlify/functions/nearby.js`). No API key is needed — the feeds are public.

## AI-assistance disclosure

This project was built with AI assistance, under the direction of the project owner, who owns the original parts of the work. The AI help covered code, design and testing; the idea, the ranking rules and the decisions are the owner's.

## Privacy and cost

- Nothing about you is stored anywhere. The only thing saved is your home location, in your own browser, if you choose to save it.
- Cost: $0. Hosting is on Netlify's free tier; the aircraft feeds are free and public.

## Files in this repo

- `index.html` — the whole page: what you see, plus the ranking and display logic.
- `netlify.toml` — tells Netlify where the relay function lives.
- `netlify/functions/nearby.js` — the relay between the page and the ADS-B feeds.
- `sky_check.py` — the companion Python tool that checks the same live feed from a computer.

## Tested

Tested with live checks around various parts of the continental USA, and with simulated live-feed replies covering a landing airliner, a low helicopter, a small prop plane, a high jet, an emergency squawk, a plane on the ground, and an aircraft with no position — the top 3, the nearest-first list and the unknown-position group all rendered as designed.
