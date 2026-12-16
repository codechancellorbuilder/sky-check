# Skyfollow image-licence fix pack — prepared 2026-12-15, NOT deployed

Offline preparation only. Nothing here has been uploaded, deployed, or sent
anywhere, and the live site/repo are unchanged. This pack implements steps
1–2 of the plan discussed on the night of Dec 15, 2026 (allowlist + remove
Wikipedia fallback; swap the 6 GFDL + 3 vague-"Attribution" hand-picked
photos). Step 3 (expand hand-picked coverage toward the top 200 types) is
**not** included — see the last section.

## Files

- `index.html` — corrected copy, ready to upload as-is (subject to the
  source check below).
- `sky-image-license-fix.diff` — unified diff against the source file.
- `CHANGES.md` — this file.

## ⚠️ Source assumption — check before uploading

Built from `~/workspace/proactivity/noexcuses-fixed-packs-2026-12-13/sky-check/index.html`,
believed to be the live version. It was **not** compared against the live
site or the GitHub `sky-check` repo while preparing this pack (offline
only), and a fix package was deployed on Dec 14, so the live file may have
moved on. Before uploading, diff this `index.html` against the current
repo `index.html`: the only differences should be the ones listed below.
If the repo file has other newer changes, do not overwrite it wholesale —
apply this pack's diff (or re-run the same three changes) on top of the
repo file instead.

Internal consistency of the source, as found: 102 entries in `TYPE_NAMES`,
101 type codes in `TYPE_PHOTOS` (B37M / 737 MAX 7 deliberately absent,
covered by live search), every hand-picked entry carrying thumb + file
page + artist + licence. H60 and UH60 share one photo object; E75L and
E75S point at the same file. One script block; photo logic at the
"5b. AIRCRAFT PHOTOS" section.

## What changed (exactly three things, plus comments)

### 1. Wikipedia article-photo fallback removed entirely

- `searchWikipediaPhoto()` deleted; no `en.wikipedia.org` URL or
  summary-API fetch remains anywhere in the file (grep-verified).
- That path returned `artist: "Wikipedia contributors", license: ""` —
  an image of unknown licence with a generic credit. It was the single
  largest legal-risk surface on the page.
- Now, when Commons has nothing eligible, `searchCommonsPhoto()` caches
  `false` and returns `null`, and the detail panel shows the existing
  honest line: "No photo available for this aircraft type."
- The photo caption link now always reads "Wikimedia Commons" (the
  Wikipedia branch of the caption is gone).

### 2. Live Commons search licence allowlist

New `commonsLicenseAllowed(license, artist)` gate, enforced inside
`usableCommonsPhoto()` so no ineligible record can be selected:

- **Allowed** (short licence name, exact match, case-insensitive):
  `CC0`, `Public domain`, `CC BY` any version, `CC BY-SA` any version —
  including ported forms such as `CC BY-SA 2.0 fr`.
- **Rejected:** GFDL (any version), vague `Attribution`, CC BY-NC /
  BY-ND / BY-NC-SA variants, FAL, and blank/unknown licence strings.
- **Artist required:** empty artist, `Unknown`, `Unknown author`,
  `Anonymous`, or a generic placeholder (`Wikimedia Commons contributor`,
  `Wikipedia contributors`) is rejected even under an allowed licence.
- `commonsPhotoFromRecord()` no longer substitutes a generic credit or a
  blank licence — it is only ever called on records that passed the gate,
  so every displayed photo has a named artist and a stated licence.
- All pre-existing quality filters are unchanged (JPEG/PNG only, no
  cockpit/interior/engine/diagram/etc. titles, landscape ratio 1.2–3.5)
  and the best-of-pool scoring is unchanged (size + ratio-near-1.8).
- **One deliberate change:** the candidate pool rises from 12 to 24
  results (`gsrlimit=12` → `24`), still a single Commons API request, so
  that rejecting GFDL/vague/unlicensed results does not starve the search
  for rarer types. In spot checks during preparation, roughly 20–28 of
  the first 30 Commons results for these types were allowlist-eligible,
  so 24 is ample headroom.

### 3. Nine hand-picked photos swapped (6 GFDL + 3 "Attribution")

Each replacement is the same aircraft type, verified against the Commons
API on 2026-12-15 (search, then a direct by-title re-query): thumbnail
URL, file page, artist and licence copied verbatim from the API answer.
All nine are landscape JPEGs passing the page's own quality filters.
**No entry had to be removed** — a clean same-type replacement was
verified for every one.

| Code | Type | Old licence (old file / artist) | New file (artist, licence) |
|---|---|---|---|
| MD11 | McDonnell Douglas MD-11 | GFDL 1.2 — [Air_Namibia_MD-11_V5-NMD_ZRH_2005-6-4.png](https://commons.wikimedia.org/wiki/File:Air_Namibia_MD-11_V5-NMD_ZRH_2005-6-4.png) / Rolf Wallner | [Finnair McDonnell Douglas MD-11 OH-LGD Helsinki 2006 (01).jpg](https://commons.wikimedia.org/wiki/File:Finnair_McDonnell_Douglas_MD-11_OH-LGD_Helsinki_2006_(01).jpg) — Bahnfrend, **CC BY-SA 4.0** |
| B733 | Boeing 737-300 | GFDL 1.2 — [JetConnect_Boeing_737-300_MEL_Finney.jpg](https://commons.wikimedia.org/wiki/File:JetConnect_Boeing_737-300_MEL_Finney.jpg) / Chris Finney | [TNT Airways - OO-TNA - Boeing 737-300 - Airport Budapest (9440-42).jpg](https://commons.wikimedia.org/wiki/File:TNT_Airways_-_OO-TNA_-_Boeing_737-300_-_Airport_Budapest_(9440-42).jpg) — Raimond Spekking, **CC BY-SA 4.0** |
| A342 | Airbus A340-200 | GFDL 1.2 — [South_African_Airways_Airbus_A340-200_Monty.jpg](https://commons.wikimedia.org/wiki/File:South_African_Airways_Airbus_A340-200_Monty.jpg) / Montague Smith | [261af - South African Airways Airbus A340-200; ZS-SLD@ZRH;27.09.2003 (8231491971).jpg](https://commons.wikimedia.org/wiki/File:261af_-_South_African_Airways_Airbus_A340-200;_ZS-SLD@ZRH;27.09.2003_(8231491971).jpg) — Aero Icarus from Zürich, Switzerland, **CC BY-SA 2.0** |
| C750 | Cessna Citation X | GFDL 1.2 — [Vienna_Jet_Cessna_750_Citation_X_DRW_Butler.jpg](https://commons.wikimedia.org/wiki/File:Vienna_Jet_Cessna_750_Citation_X_DRW_Butler.jpg) / Eugene Butler | [N675CS 2001 Cessna 750 Citation X s-n 750-0163 (26055438891).jpg](https://commons.wikimedia.org/wiki/File:N675CS_2001_Cessna_750_Citation_X_s-n_750-0163_(26055438891).jpg) — Tomás Del Coro from Las Vegas, Nevada, USA, **CC BY-SA 2.0** |
| GLEX | Bombardier Global Express | GFDL — [Bombardier_BD-700-1A10_Global_Express_AN1304980.jpg](https://commons.wikimedia.org/wiki/File:Bombardier_BD-700-1A10_Global_Express_AN1304980.jpg) / Roland Nussbaumer | [Bombardier BD-700-1A10 Global Express (N98WG, cn 4005) (10-20-2022).jpg](https://commons.wikimedia.org/wiki/File:Bombardier_BD-700-1A10_Global_Express_(N98WG,_cn_4005)_(10-20-2022).jpg) — ZLEA, **CC BY-SA 4.0** |
| IL76 | Ilyushin Il-76 | GFDL 1.2 — [Aeroflot_Ilyushin_Il-76_Volpati-1.jpg](https://commons.wikimedia.org/wiki/File:Aeroflot_Ilyushin_Il-76_Volpati-1.jpg) / Christian Volpati | [Ilyushin Il-76 of Indian Air Force 1.jpg](https://commons.wikimedia.org/wiki/File:Ilyushin_Il-76_of_Indian_Air_Force_1.jpg) — Tajul H, **CC BY 4.0** |
| B734 | Boeing 737-400 | Attribution — [Boeing_737-400_Centralwings_2.JPG](https://commons.wikimedia.org/wiki/File:Boeing_737-400_Centralwings_2.JPG) / Łukasz Golowanow , Maciej Hypś, Konflikty.pl | [RA-73068 Boeing 737-400 UTair VKO 2022-08-03 2027.jpg](https://commons.wikimedia.org/wiki/File:RA-73068_Boeing_737-400_UTair_VKO_2022-08-03_2027.jpg) — Mike1979 Russia, **CC BY-SA 4.0** |
| R44 | Robinson R44 | Attribution — [Robinson_R44_Raven_II_Bakoma.JPG](https://commons.wikimedia.org/wiki/File:Robinson_R44_Raven_II_Bakoma.JPG) / Łukasz Golowanow & Maciek Hypś, Konflikty.pl | [Vanuatu Helicopters Robinson R44 YJ-VHL + Tasman Provider Port Vila 2007 (01).jpg](https://commons.wikimedia.org/wiki/File:Vanuatu_Helicopters_Robinson_R44_YJ-VHL_%2B_Tasman_Provider_Port_Vila_2007_(01).jpg) — Bahnfrend, **CC BY-SA 4.0** |
| F16 | Lockheed Martin F-16 Fighting Falcon | Attribution — [F-16_Demo_Team_2722.jpg](https://commons.wikimedia.org/wiki/File:F-16_Demo_Team_2722.jpg) / Łukasz Golowanow | [RDAF General Dynamics F-16AM Fighting Falcon E-006 Royal International Air Tattoo 2024 01.jpg](https://commons.wikimedia.org/wiki/File:RDAF_General_Dynamics_F-16AM_Fighting_Falcon_E-006_Royal_International_Air_Tattoo_2024_01.jpg) — Julian Herzog (Website), **CC BY 4.0** |

Comments in the photo section were updated to describe the allowlist, the
removal of the fallback, and the Dec 15 swaps. Nothing else in the file
changed: ranking, feed, relay calls, styles and sample data are untouched
(see the diff — 248 lines, almost all of it the nine one-line swaps, the
allowlist block, and the deleted fallback).

### Licence distribution, hand-picked entries (101 type codes)

| Licence | Before | After |
|---|---|---|
| CC BY-SA 4.0 | 56 | 61 |
| CC BY 4.0 | 9 | 11 |
| CC BY-SA 3.0 | 9 | 9 |
| CC0 | 7 | 7 |
| CC BY-SA 2.0 | 4 | 6 |
| CC BY 3.0 | 2 | 2 |
| Public domain | 2 | 2 |
| CC BY 2.0 | 1 | 1 |
| CC BY-SA 2.5 | 1 | 1 |
| CC BY-SA 2.0 fr | 1 | 1 |
| GFDL 1.2 | 5 | **0** |
| GFDL | 1 | **0** |
| Attribution | 3 | **0** |

(H60/UH60 counted as two codes sharing one CC BY-SA 4.0 photo.)

## What a visitor sees differently

- The nine types above show a different (same-type) photo with its new
  credit line.
- A rare type with no hand-picked photo may now show "No photo available
  for this aircraft type." where it previously sometimes showed a
  Wikipedia lead image with a blank licence — or a different Commons
  photo than before, if the previous best result was GFDL/vague/unlicensed
  and is now skipped for the next eligible one.
- Every photo caption now always carries a named artist, a licence, and a
  "Wikimedia Commons" link to the file page. No caption can show a blank
  licence or a generic credit.
- Nothing else: list, ranking, live feed and detail layout are identical.

## Verification done (offline, 2026-12-15)

- JS syntax: extracted the page's single script block, `node --check` —
  passes.
- Grep proof: no `searchWikipediaPhoto`, no `en.wikipedia.org`, no
  `gsrlimit=12`, no `license: "GFDL…"` / `license: "Attribution"` remain;
  `gsrlimit=24` and the allowlist gate are present.
- Entry audit: 101/101 hand-picked entries have thumb + Commons file page
  + artist + licence; after-distribution above (zero GFDL, zero
  Attribution-only).
- Allowlist unit tests: 22/22 sample strings behave as specified
  (CC0/Public domain/CC BY/CC BY-SA incl. `2.0 fr` accepted; GFDL,
  Attribution, BY-NC, BY-ND, BY-NC-SA, FAL, blank licence, blank/Unknown/
  generic artist rejected).
- Simulated live search (stubbed Commons responses): a pool whose best
  results were GFDL and "Attribution" correctly selected the eligible
  CC BY-SA photo with named artist; a pool with nothing eligible returned
  `null` (no-photo line); both fetches went only to
  `commons.wikimedia.org` with `gsrlimit=24`.

## Residual risks (reduced to near zero, not zero)

- **Commons metadata can be wrong.** The allowlist trusts the
  `LicenseShortName` and `Artist` fields; an uploader can mislabel a file
  or upload work they do not own. This is the irreducible risk of using
  Commons at all, and it is now the main one left. The nine new entries
  and the allowlist both rely on it; the other 92 hand-picked entries
  were not re-verified tonight (their licence strings are all allowlisted;
  they were checked to exist on 2026-11-29 per the source comments).
- **Attribution wording.** Captions read "Photo: <artist> (<licence>), via
  Wikimedia Commons" with a link to the file page. CC BY / BY-SA ideally
  also want a link to the licence deed and a note of any changes; the
  images are hotlinked thumbnails, unmodified, and the file page carries
  the full licence terms, which is the common practice — but a stricter
  caption (licence name linked to creativecommons.org) would close even
  that gap. Not changed tonight; it is a one-line follow-up if wanted.
  (This pack is risk-reduction prep, not legal advice.)
- **Share-alike scope.** BY-SA obligations attach to adaptations of the
  photo; displaying an unmodified hotlinked thumbnail with credit is not
  generally treated as creating one. Cropping/recolouring photos into
  site artwork would be a different question — don't, without thinking
  about it.
- **og-image origin unknown.** `index.html` points `og:image` at
  `https://skyfollow.tech/og-image.png` (1200×630). The source pack
  contains that PNG but nothing in the pack records where the image came
  from or under what licence, and this pack does not touch it. If it is
  original/AI-generated site artwork, fine; if it embeds a third-party
  photo, it is now the largest remaining unknown. Worth one check of its
  provenance before or alongside tomorrow's upload.
- **Type accuracy of live search** is unchanged: a Commons search can
  still return a sibling subtype or a mislabelled file. The caption's
  "this aircraft type, not this exact aircraft" wording already covers
  the honest version of that.

## Deploy-tomorrow checklist (when Timmay says go)

1. Send the Sky email first (per Dec 15 plan), then deploy — order
   matters only so the deadline-night submission story stays clean.
2. Diff this `index.html` against the current GitHub `sky-check`
   `index.html` (see source assumption above). Expect only this pack's
   changes; if the repo is ahead, apply the diff on top instead of
   overwriting.
3. Upload/commit `index.html` to the `sky-check` repo (Netlify deploys
   from it). No other file changes; `og-image.png`, `netlify.toml` and
   the relay function are untouched.
4. Verify https://skyfollow.tech loads, the banner reaches "Live feed
   connected", and the ranked list renders.
5. Tap a card and check the detail photo + caption (named artist,
   licence, Commons link). If an F-16, MD-11, 737-300/400, A340-200,
   Citation X, Global Express, Il-76 or R44 is in range, confirm it shows
   the new photo/credit from the table above.
6. Spot-check a type with no hand-picked photo (e.g. a 737 MAX 7 / B37M
   if one appears): either an eligible Commons photo with full credit, or
   the no-photo line — never a blank-licence Wikipedia image.
7. Check the browser console for errors; confirm no request goes to
   `en.wikipedia.org`.
8. **Revert path:** re-upload the previous `index.html` (or `git revert`
   the commit) — the change is one static file, no data or config, so
   reverting is instant and complete.

## Step 3, not included: top-200 expansion

Hand-picked coverage stays at 101 type codes. Reaching ~200 means adding
roughly 99 more verified entries. Likely candidates, by family (to be
ranked against actual feed traffic before doing the work): more GA types
(C206/C210, PA32/PA34/PA44, BE20/BE35, SR20, DA20), more bizjets
(C25A/C25B/C25C, E55P, LJ45/LJ60, CL35/CL60, G280, FA50/FA900), regional
types (E135/E145, DH8A/B/C, AT43/AT45/AT75), remaining airliners
(B735/B736, A306 already in, MD80s), and military (F15/F18/F22, A10, C5,
KC-46, B52, H47, V22, T6/T38). Each addition needs the same treatment as
the nine swaps above — Commons search, allowlist filter, by-title
re-verification, verbatim metadata — which the preparation for this pack
shows is fast when batched through the API (nine types took one search
round plus one verification round). The live allowlisted search already
covers these types in the meantime, so expansion is a quality/consistency
upgrade, not a legal-risk one.
