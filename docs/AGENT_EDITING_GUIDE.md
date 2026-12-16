# Ironhold Agent Editing Guide

Use these file boundaries when splitting future work across agents. Keep edits scoped to the most specific owner file first, and touch `src/main.js` only for integration glue or behavior that still has no extracted module.

## Current Boundaries

- `src/main.js`: game loop, Three.js scene assembly, runtime state, combat integration, multiplayer integration, and still-unextracted legacy systems.
- `src/config/gameplay.js`: shared gameplay, audio, minimap, Wilds Director, dungeon, arena, and visibility tuning constants.
- `src/core/math.js`: pure math, interpolation, hashing, deterministic random, and geometry-cache sizing helpers.
- `src/content/rpg.js`: RPG progression data, equipment, perks, XP thresholds, and combat tuning tables.
- `src/content/dialogue.js` resolves local questions. `villagerLeads.js` supplies roles and referrals. `localHelp.js` matches task summaries to rewards and picks reachable work.
- `src/systems/conversation.js` owns the conversation sheet and input. `miniature.js` renders portraits. Keep game actions and persistence in `src/main.js` and layout in `styles/conversation.css`.
- `src/content/help.js`: help-panel class guide, reward list, tuning labels, and formatting.
- `src/systems/townRespawn.js`: town checkpoint persistence and exploration death respawn resolution.
- `src/systems/handheldInput.js`: touch detection, analog thumbstick math, independent pointer ownership, swipe look, held combat buttons, and cancellation/reset handling. Game actions, HUD, and camera integration stay in `src/main.js`.
- `src/systems/dayNight.js`: transient valley clock, phase labels, outdoor light palettes, celestial visuals, and bounded fireflies. Host snapshots and session lifecycle stay in `src/main.js`.
- `src/systems/staticWorldBatch.js`: reversible spatial batching of static opaque art. Exclude every subtree whose transforms, visibility, geometry, material assignment, or live raycast references change; dispose generated batches before rebuilding a world.
- `src/systems/enemySeparation.js`: sequential crowd broad phase, with a direct scan for small populations. Preserve force arithmetic, simulation order, and activity membership.
- `src/systems/projectileResources.js`: idempotent disposal of explicitly factory-owned resources. Cached primitive geometry and shared materials must never enter ownership lists.
- `src/systems/combat.js` resolves hero techniques, reach and openings. `enemyTactics.js` supplies attack profiles to both the host and the visible warnings.
- `src/systems/heroMotion.js` and `enemyMotion.js` share pose clocks and contact timing between local and remote actors. `valleyMotion.js` animates villagers, mounts and crowds.
- `src/systems/brushwork.js` draws trails and contact effects. `valleyWind.js` handles wind, water and the flock.
- `src/systems/characterGrip.js`: articulated arm placement against a held weapon handle after authored animations. Only rig child transforms change; weapon paths and shared geometry stay intact.
- `src/systems/rangerBowPose.js`: shared local/remote bow lift, drawn string contact, and idle recovery. Combat timing and aim stay in `src/main.js`.
- `src/systems/crownring.js` and `crownringArt.js` own the drafts, encounters, payouts and stadium art.
- `src/systems/settlementScale.js` keeps building dimensions, village plots, rotated footprints and city gate guidance in sync.
- `src/systems/watershed.js` and `roadGrade.js` shape the terrain before placement. Reuse the same planned curves for the ribbons, navigation and scenery clearance. `terrain.js` samples the rendered triangles.
- `townSites.js` handles town offsets and legacy saves. `windTrails.js` defines the passes, timing and chimes. `windArt.js` builds their landmarks. `woodland.js` streams nearby stands and ground cover.
- `beacons.js`, `wayfinding.js`, `roadGuide.js`, `signReader.js` and `atlas.js` handle travel, directions and map discovery. Only a visit unlocks travel.
- `lodgings.js`, `houseVisit.js` and `roomArt.js` handle doors, house stamps and indoor scenes. Keep the saved and networked player at the outdoor doorway.
- `src/systems/woodcut.js`, `printShop.js`, `skyline.js`, `hedgerows.js`, `sightlines.js` and `contactShadows.js` handle rendering, terrain detail and camera clearance.
- `src/systems/woodcraft.js` shares model helpers with `architecture.js`, `bestiary.js`, `fieldGoods.js`, `suncrestHeroes.js`, `valleyFolk.js` and `vaults.js`. Keep local and remote silhouettes consistent.
- `src/content/songbook.js` and `src/systems/soundscape.js` own melodies, instruments, musical transitions and ambience. Gameplay selects the scene and owns the volume controls.

## Suggested Future Extractions

- Move quest definitions and reward tables out of `setupExplorationQuests()` into a content module.
- Move online room, chat, and world snapshot helpers into a `systems/networking` module.
- Move Crownring/Bellwater shared activity state and rewards into a `systems/activities` module.
- Move enemy factories and Wilds Director behavior into a `systems/enemies` module.

## Coordination Rules

- Give each agent one extracted module or one clearly bounded region of `src/main.js`.
- If an agent needs a new shared constant, add it to `src/config/gameplay.js` instead of duplicating values.
- If a new helper has no DOM, Three.js object mutation, or global state dependency, prefer `src/core/`.
- Preserve existing quest IDs, progression keys, and online message shapes unless a migration is explicitly planned.

## Model Verification

Run `npm run check` and `npm test` offline. Model tests use the same pinned Three.js as the browser. Run `npm run serve` and open the loopback URL for a normal playthrough. Only add `?sandbox=1` for unlock testing. The sandbox uses a separate save.

Model QA must include all nine enemy factories: Barbarian, Dragon, Spider, Wisp, Bandit Archer, Sand Viper, Bonewarden, Bog Lurker, and Briar Beast. Check rest, movement, and attack poses; retain the Wisp's intended hover and the Dragon's flight clearance. Also compare all four local/remote heroes, NPC faces, and the seven house/stable styles. Browser checks complement the focused builder/pose tests; the tests do not execute a complete hosted session.
