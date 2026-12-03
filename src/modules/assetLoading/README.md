# Asset loading

Public entry point: `index.ts` exports `ArtworkGate` and the shared loader.
The UI composition owns progress, deadline, retry/exit and subscriber cleanup;
it has no game rules. Hall, Tavern and Match supply their own critical URL sets.
The shared browser adapter lives in
`infrastructure/adapters/assets/artworkLoader.ts`, below React and feature modules.
It owns global concurrency, decoded image identity, bounded retries and cooldown.
Shared components use that adapter directly rather than depending on a feature.

Successful decoded object URLs live for the document's lifetime alongside the
cache. Critical DOM consumers use `artworkSource`; Three seeds its image cache
from the same decoded objects. Assets retain original URL identities for lookup.
Gate workers stop scheduling after failure/unmount. At most four current image
operations finish after exit; stale completion cannot update UI.

Verification: `ArtworkGate.test.tsx`, `artworkLoader.test.ts`, composed
`TavernMatch.test.tsx`, and the shared ActionButton/CardArtwork tests. The
[investigation](../../../docs/asset-delivery-171.md) records production evidence,
loading decisions and outstanding deployment/Cloudflare checks.
