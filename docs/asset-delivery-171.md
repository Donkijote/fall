# Asset delivery investigation — #171

## Evidence and current conclusion (2026-12-03)

The production browser reports v0.3.0, commit
`c825380d18fe03a78d98839bbad0a9fb3e163ad5`, from `/release.json`.
The browser was Chromium 152 on macOS, 1280 × 800. The sanitized
[Resource Timing capture](asset-delivery-171.json) records initiators, response
status, relative timings and encoded/transfer sizes. This is **not a HAR**:
response bodies, request headers and server event correlation are unavailable.

Hall → Tavern → Duel reproduced the report. Hall initially transferred its
artwork successfully. The capture has 156 HTTP 429 responses during the match
visit, including cards, audio, score art and Sing art. Of these, 119 are CSS
requests for the same primary-button illustration in about 3.68 seconds.
Peak overlapping resource requests in the recorded match interval was 44.
The initial document's resource buffer was not cleared between routes.

The captured stages contain 19 Hall entries (including a manual release metadata
fetch), 10 additional Tavern entries (8 images and 2 sounds), and 208 subsequent
entries. Transfer sizes total 958,519, 1,457,368 and 7,830,456 bytes respectively.
The final interval includes manual diagnostic fetches for the primary image and
an intentionally missing image; it is not a clean match-entry transfer benchmark.
Initial Hall resources all transferred bytes; a controlled cache reset and warm
cache comparison still need to be recorded.

The button CSS used the same `border-image` URL on two pseudo-elements while
GSAP continuously changed inherited custom properties for its glint. Its failed
image was repeatedly requested with CSS as initiator at approximately frame
intervals. There is no JavaScript HTTP retry loop in that component. This is a
confirmed request amplification pattern after failure; the exact browser
invalidation mechanism and the server rule producing the **first** 429 remain
unconfirmed. The old match preload also requested every selected face at once
without awaiting readiness, followed by separate DOM/Three consumers.

A subsequent explicit browser fetch of the primary image succeeded, with
`Content-Type: image/webp`, `Cache-Control: public, max-age=0, must-revalidate`,
`CF-Cache-Status: HIT`, ETag `bade01dde6c1fb10cbc9da6d5d6d5103`, and Ray
`a642ffa5c9c5b6ba-MAD` (13:43:08 UTC). Explicit probes of two failed card/HUD
URLs also subsequently succeeded. Those successful responses do not establish
the headers/body of the earlier 429s or their recovery interval.
An intentionally missing `/assets/fall-171-missing.webp` returned status 200,
`text/html` (the SPA fallback), Ray `a642feaa4f59b6ba-MAD`.

Separately, command-line GET `/` received 403 with `cf-mitigated: challenge`, Ray
`a642f1799b551ba1-MAD` at 13:33:27 UTC; `/release.json` was also challenged.
These are distinct from the browser's reproduced 429 responses.
Wrangler reports no authentication, and the browser dashboard opens the login
page. No private Cloudflare rules/events were accessible and no dashboard or
production configuration was changed.

## Implementation and loading decision

Use staged readiness instead of a global startup download:

- Hall: its background, default portrait and the three visible activities/frames.
- Tavern: its eight current illustration/frame/backdrop/ribbon images, when open.
- Match: only the chosen deck's 40 faces and back plus the table background.
  Random resolves once to one concrete deck before readiness begins.
- Button skins: shared managed optional loads, with solid semantic color fallbacks.
  Failed image URLs never enter animated button CSS. Successful CSS skins use
  retained local object URLs, so style invalidation cannot generate HTTP retries.
- Audio, particles, celebration scenes and other routes/decks are not readiness
  dependencies. Existing bounded Sing playback remains responsible for its own
  optional presentation. Text choices and controls remain available without art.

The shared adapter deduplicates in-flight and successful decoded images and
limits managed fetch/decode operations to four across callers. It validates
image MIME and decode, rejects SPA HTML, limits attempts to two for transient
network/5xx failures with jittered backoff, and does not automatically retry
403/404/429. A shared cooldown honors numeric/date `Retry-After` for 429/503
(default five seconds when unavailable); explicit retries cannot bypass it.
Individual work has a 12-second deadline and queued work expires after a minute.
The UI has a 60-second batch deadline, stops scheduling after failure/unmount,
reports decoded image counts, and offers Retry/Back. Only four current operations
may finish after exit; stale subscribers cannot update the unmounted screen.

Critical DOM consumers reuse retained decoded object URLs. Three's actual
`ImageLoader` cache is seeded using its `image:<url>` keys, eliminating the old
parallel preload. Stable original URLs remain the manifest/cache identities.
Reduced motion and no-WebGL match entry use the same gate. Leave confirmation
and the waiting sign switch to opaque semantic surfaces on illustration failure.
No runtime artwork or attribution changed.

## Verification and remaining work

Automated checks cover in-flight/success caching, global concurrency, HTTP and
network failures, bounded stalled decode, MIME rejection, numeric/date
`Retry-After`, explicit recovery, Strict Mode, accessible progress, batch deadline,
all three decks and Random in the composed reduced-motion/no-WebGL match, failed
button artwork without rerender retries, and reuse through Three's real loader.
Existing composed navigation/match suites retain readiness-isolated fixtures.

The issue remains **in progress** until the delivery investigation and deployed
verification are complete. Required next evidence:

1. Capture the reproduced 429 response bodies/headers and sanitized HAR, then
   correlate timestamp/Ray ID with Cloudflare Security Events, rate-limit rules,
   Worker request analytics and account quotas. Identify the first failing
   request and rule/action. Do not equate the separate 403 challenge with a 429.
2. If a security rule is responsible, adjust only its applicable static-asset
   scope/threshold using authenticated account access; preserve unrelated rules.
   No speculative security bypass is included in this branch.
3. Evaluate cache policy for content-hashed assets after checking missing-asset
   behavior. Do not blindly give SPA fallback HTML an immutable asset lifetime.
4. Deploy the draft's fix through the normal develop → release workflow; verify
   its actual `/release.json` commit. A develop PR does not deploy production.
5. Record clean cold/warm runs for all three formats and direct-route reloads,
   all decks/Random, repeated navigation, mobile/desktop, reduced motion and
   unavailable WebGL. Measure request concurrency, duplicate URLs and transfer
   sizes. Exercise slow/offline, persistent/transient 429, Retry-After, missing
   assets, and retry/exit. Validate settings, Sing choices and leave confirmation.

Do not mark these deployment/private-event checks passed based on unit tests or
this baseline production reproduction.
