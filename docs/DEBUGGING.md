# Debugging Ironhold

## Finding world generation code

- Start with the [module guide](AGENT_EDITING_GUIDE.md). Geometry and material factories live in `src/systems`. Placement, collision and activity transitions are connected in `src/main.js`.
- When comparing fog, keep the seed, time of day, view distance and camera pose fixed. Turn off anti-aliasing, sharpening and ambient occlusion, then toggle ink outlines to compare direct rendering with the ink pass.
- Top-level world assembly is `setupExplorationWorld()` — read it to learn build ORDER (this matters, see flat zones below). Biome centers are seeded-random: `setupExplorationBiomes` places e.g. swamp at `x: -218 - random() * 10`.
- Solo resumes reuse the saved seed. Online sessions derive it from the host’s room code. Use `?sandbox=1` on loopback to check unlocks without changing a regular save.

## Terrain sampler contract

`paintValley` blends all four regions into the ground vertices. After the build, `groundHeight` samples the exact triangles for roads, props, actors and collisions. Register the beacon overlooks and other flat zones before baking the mesh. The five landmarks and their routes live in `src/systems/beacons.js`.

- `explorationTerrainHeight(localX, localZ)` is the single source of truth for ground height. Wrappers: `explorationGroundLocalY(x, z, offset)` (local/group coords), `explorationGroundWorldY(worldX, worldZ, offset)` (world coords; exploration group origin is `game.exploration.origin`, currently (180, 0, 0)), `setExplorationLocalGroundPosition(object, x, z, offset)`.
- NEVER hardcode a Y for anything that touches the ground. The terrain shaping (`explorationRawTerrainHeight`) gets retuned periodically (amplitudes raised twice recently; swamp basins deepened); every hardcoded Y silently breaks. The swamp boardwalk posts were at absolute `y = 0.43` from when swamp ground was ~0 — after the retune the ground was anywhere from -3.4 to +0.8 depending on seed, leaving posts floating meters in the air.
- Long objects must sample per-piece, not once at the center: sample each segment/post/ramp end at its own (x, z). Roads do this per-vertex (`createRoadRibbonGeometry`, `densifyRoadPoints`); decor should at least do it per-segment. A single 19-unit box sampled at its center floats/buries at the ends on sloped ground.
- Flat zones: `registerExplorationFlatZone(x, z, radius, blend, height, strength)` entries in `game.exploration.terrainFlatZones` lerp the sampler toward a target height. CONVENTION (T-025): ALL flat zones are registered BEFORE the terrain vertices bake. Presets come from `setupExplorationFlatZones()`; lake and village zones are registered up front in `setupExplorationWorld` from precomputed `lakeSpecs`/`villageSpecs` (seeded positions drawn once, then passed to `addExplorationLake`/`addExplorationVillage`, which no longer register zones themselves). Do NOT call `registerExplorationFlatZone` after the ground mesh bakes — a post-bake zone shifts the walk-height sampler away from the rendered mesh and characters sink/float (this was the historical villages/lakes bug, fixed the same way Crownford/Crownring were). If a new structure needs a flat zone, add its spec to that pre-bake block.
- Register lakes before roads and reserve routes before scattering obstacles. `paveRoad` splits faces along each edge and diagonal of the 2 m terrain grid. Keep the small lift above the sampled ground.
- There is no walkable-platform physics: the player's Y is always the terrain sampler. A "walkable" deck must keep its top within ~0.25 of the sampler or the player visibly clips/floats. Colliders (`addExplorationCollider(x, z, radius, kind)`) are 2D radial blockers only — use them to block movement, never to support standing.

## Browser smoke testing

- Run `npm run serve` and open [the game](http://127.0.0.1:8765/). Reload after edits.
- Guest play restores `ironholdProgressV3` from local storage. The saved position uses local coordinates. Use a fresh browser profile for destructive save checks.
- Error hooking before clicking Resume: `window.__errs = []; window.addEventListener('error', e => __errs.push(e.message));` plus wrapping `console.error`. Init failures log `"Ironhold init failed"`.
- Screenshot workflow: screenshot after every navigation/teleport; the scene is dark in swamp/night — judge geometry by silhouettes and shadows.
- rAF throttling gotcha: in a background/IDE browser tab, `requestAnimationFrame` is throttled or suspended, and `tick()` clamps `dt` to 0.1s. Anything time-based (camera turn via Z/X, walking via WASD, FPS measurements) crawls or stalls — FPS numbers from a backgrounded tab are meaningless, and "hold key for N ms" automation does almost nothing. Screenshots force a frame, which is often the only reason the sim advances at all.
- Synthetic input works: the game reads `event.code` from `window` keydown/keyup, so `window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }))` moves the player — but see the throttling gotcha. The game pauses on window blur/visibility-hidden (`pauseForControlLoss`), though the IDE browser tab doesn't seem to trigger it.

## Online rooms

- Use separate browser sessions. Hosting and the development server load the public Firebase configuration on demand. Room identities are anonymous, including for Google players.
- Cloud saves use a separate Firebase app and private records for the Google owner. Slot 1 uses `saves/<uid>` and slots 2–5 use `saveSlots/<uid>/<slot>`. Enable Google in Firebase Authentication and authorize the hosting domain. Changes save immediately on the device. During play, the first change uploads immediately and later changes sync at most once per minute. Unsynced progress stays on the device across restarts. Manage saves deletes the selected slot at the confirmed revision. Firebase keeps only a deletion marker and the next revision so an older device cannot restore the deleted checkpoint. Sandbox saves never sync.
- Press `-` to see the route and update rate. Direct uses WebRTC. Firebase carries signals and takes over gameplay traffic if the connection fails. A host with both types shows Mixed.
- Under `coop/<code>`, the host owns the room and heartbeat. Each guest claims one of seven seats and writes its membership. Each link has separate host and guest inboxes for signals, frames and events. Only the receiver can read its inbox. Room codes are invitations, so share them privately.
- With the Firebase CLI and Java installed, run `npm run test:rooms` for isolated rules tests. Deploy rules separately from Hosting when they change.

## Traveling to a biome for verification

- Biomes (minimap shows them): Mistfen swamp ≈ local (-220, 170), Dragonspine mountain ≈ (200, 160), desert and briar in the other quadrants; Crownford ≈ (12, 132); homestead at (0, 0). Local coords = world coords minus `game.exploration.origin`.
- There is NO built-in teleport/debug console (gap worth adding behind a flag). Two workarounds:
  1. Save-position teleport: rewrite `exploration.position` in `ironholdProgressV3` and resume. Must beat the `beforeunload` save — patch `Storage.prototype.getItem` to override the position at read time, then reload and click Resume.
  2. Temporary code hook (faster iteration): drop `window.__dbgTeleport = (x, z, yaw) => { player.position.copy(explorationToWorld(x, z)); player.group.position.copy(player.position); if (Number.isFinite(yaw)) game.cameraYaw = yaw; }` inside any module-scope setup function (e.g. the biome marker function you're already editing), call it from the console, REMOVE IT before finishing.
- Because the seed changes per session, find structures at runtime: log their computed position from the construction code into `localStorage` (temp line), read it from the console, teleport there. Camera: `forwardFromYaw(yaw)` is `(-sin yaw, -cos yaw)` (yaw 0 looks toward -z); to face a target, set `game.cameraYaw = atan2(-dx, -dz)` where (dx, dz) is the direction you want to look.

## Verification baseline

- `npm run check` — syntax-checks the three JS entry files. Run before finishing, after removing temp debug code.
- `git diff --check` — whitespace errors.
- Visual check in browser (see above) + confirm `window.__errs` stays empty on resume.
- Collision: colliders are registered with `addExplorationCollider` next to the mesh code; if you move/resize a structure, update its collider call (radius/kind) in the same function. Walk into the structure in-browser to confirm blocking; walk over low decor to confirm it does NOT block.

## Multi-agent etiquette

- The working tree usually has UNCOMMITTED changes from other agents working in parallel. `git status` being dirty is normal — never revert, stash, or `checkout --` anything you didn't author.
- Re-read the exact code region immediately before every edit (another agent may have changed it since your last read). Keep `StrReplace` anchors tight.
- Stay in your assigned scope (e.g. one structure/system); read shared code freely but don't edit enemy/audio/terrain/etc. if it's someone else's lane.
- Don't commit, don't deploy, don't run destructive git commands. Leave the tree dirty for the coordinator.
- Remove every temporary debug hook (`window.__dbg*`, `localStorage.setItem("debug*")`, extra logging) before finishing; grep for `__dbg|debug` in your touched files to confirm.
