# Ironhold Active Task Brief

Branch: `master` with short-lived `codex/*` feature branches.

This brief converts the current creative direction into implementation tasks. Agents may propose creative details inside their ownership area, but implementation choices must preserve the approved direction below.

## Task Status System

Use this file as the single source of truth for implementation status.

Status legend:
- `[x] Done` means the task is implemented in repo code/docs, has passed the relevant local checks for its risk level, and has no known blocker.
- `[~] Active` means a usable slice exists, but the task still has known gaps, missing verification, or follow-up work.
- `[ ] Todo` means approved and ready to pick up.
- `[?] Needs decision` means the product/design/technical direction is not settled enough for implementation.
- `[!] Blocked` means implementation cannot continue until a named dependency changes.

Completion rules:
- Agents may propose completion, but the Game Director / Integrator marks `[x] Done`.
- A task is not done only because its acceptance criteria were written; it needs implementation evidence.
- Done evidence should be a short note such as a commit, shipped slice, smoke test, or code location.
- If a task is partially shipped, keep it `[~] Active` and list the exact remaining work.

## Approved Direction

- Exploration is the primary frame of the game.
- Crownring trials use the same exploration save. Players can enter through Steward Bryn, a safe solo travel stop or the title shortcut.
- The host chooses one team sigil at entry and can keep or replace it every five waves. The countdown waits for that choice. A mid-wave withdrawal forfeits bonuses.
- Fallen players rise in a churchyard. Visiting a settlement changes the valley checkpoint. A trial or dungeon uses the churchyard nearest its exit.
- Arena rewards support Exploration with XP, supplies, future reputation, and unlock hooks. Keep exploration quest rewards distinct.
- Model proportions should be normalized around the player as the scale anchor.

## Camera and navigation

- [x] The Field Journal opens on Loadout. Skills, Buffs, Mounts, Attire and Familiars have dedicated pages. Checked equipment changes, class effects, controller and touch controls, and live room updates.

- [x] Controller play covers menus, text entry, combat, the journal, interiors and flight. Chrome checks used simulated Xbox and PlayStation pads and two local room clients. See `tests/gamepadInput.test.mjs`.
- [x] PC controls use WASD and mouse, Q/F/C for class skills and 1/2/3 for potion, kit and mount. M opens the map. How to play shows the active layout.
- [x] A perfect Moonwake flight unlocks the Starwhale. It and the Skyhatched Drake can climb above the clouds, fight airborne guardians and land at three islands for personal chimes.
- [x] Mark Moonwake Observatory in Places, restore three constellations and ride the starwhale. Chart progress, records and first-time rewards belong to each player.
- [x] Players choose what to track after accepting or discovering a quest and can switch in the journal. Verified both choices, touch controls, background progress and offline resume in Chrome.
- [x] The larger minimap turns with the view and keeps compass labels upright. Checked valley and vault bearings in Chrome and touch layouts down to 568×320.
- [x] Switch views with V or P, the handheld toolbar or the pause menu. The device remembers the choice. Checked all four classes, riding, revival and offline resume in Chrome. Touch emulation covered simultaneous movement and aim, riding and layouts down to 568×320. Guest combat tests cover aim across views.

## Dungeon roads and the Valley Market

- [x] Roads lead to all five deep gates. Winding passages climb, descend and fork between distinct chambers. Checked the entrances in Chrome and tested navigation in both directions across nine caves, three layouts and parties of one to eight.
- [x] Four caverns appear in Places at recommended levels 5, 11, 18 and 25. Verified entrances, fragments, guardians and rewards in Chrome. Tests cover walking routes, saves and co-op attack warnings.
- [x] Bellwater, Siltwell and Rimehorn connect directly to the valley. Checked their routes, puzzles, guardians, separate co-op loot and saved gear in Chrome and the vault tests.
- [x] Fallen enemies leave personal crown drops. Verified automatic pickup, saves and co-op credit in Chrome and the crown and guest tests.
- [x] Call the Giltwing Moth to reveal ten personal treasure caches. Gear tracks the set and gives a landmark clue. Checked placement across eight valley seeds and separate player saves.
- [x] Repeat dungeon clears add reinforcements and extra altar crowns. Checked Bellwater at ranks 1 and 3 in Chrome.
- [x] All 32 residents have spoken lines. Verified dialogue controls on touch and decoded each clip in Chrome.

## Combat and class balance

- [x] Valley patrols respond to nearby attacks. Level gains heal 15% and preserve cooldowns. Crownring scales through wave 30. Checked pursuit at 30, 60 and 120 FPS and wave one in Chrome.
- [x] Market apparel unlocks at levels 5 and 25. Purchase tests cover both level boundaries.
- [x] Each hero learns abilities at levels 3, 8 and 15 and improves them through level 30. Quest kits work on receipt and gain a second bonus at 5, 13 or 20. Frost kits improve at 26. Quest perks reach rank four at 27 and 29.
- [x] Ten Crownring waves without bonuses earn 95 crowns, enough for the first kit at 85. Kits enter the market through level 28. Check the cost of switching classes against the shared purse when tuning prices in `marketKits.js`. The market and class balance tests cover purchases, training and combat through the cap.

- [x] Each class has five original kits and ten market weapons. Verified all 40 purchases and combat effects in the market kit tests.
- [x] A precision strike gives an ally 2.5 seconds to follow up for a shared resource refund. Verified with a Knight and Sentinel in Chrome and the class balance tests.
- [x] Rooms use anonymous Firebase sessions and switch from Realtime Database to WebRTC when possible. The host resolves shared combat. Saves stay local. Run `npm run test:rooms` for emulator checks.
- [x] Added the hillside chimes, Kingswater lanterns and silver stag. Completed all three and checked saved rewards after reloading.
- [x] Added first arrival, falling and revival poses. Checked the valley, Crownring and Bellwater exits in Chrome.

- [x] Added ripostes, lightning marks, full draws, long thrusts, guard breaks and shared punish windows. Checked all four classes in Chrome and the Wizard on touch.
- [x] Matched enemy warnings to committed strikes and spread out vault arrivals. Checked both vaults and six trial waves in the browser simulation. Offline co-op tests cover contact timing, guest defenses and rewards.

## Suncrest art, motion and sound

- [x] Spaced out all eight towns, extended the rivers and opened four passes with chimes and optional timed rides. See `tests/windTrails.test.mjs` and `tests/valleyRoads.test.mjs`.
- [x] Matched the distance haze in both modes and added clustered woodland and close foliage. See `tests/suncrest.test.mjs` and `tests/woodland.test.mjs`.

- [x] Added 42 interiors, five valley boons, map presses and saved exploration. Checked a new journey, printing, a reload and beacon travel in Chrome.
- [x] Graded the roads through the passes and linked signs to the map and compass. Rode all ten bridges and checked both city routes. See `tests/valleyRoads.test.mjs`.

- [x] Rescaled towns, trees, landmarks and props around people and mounts. Both cities have continuous walls, one road gate and compass guidance. See `tests/houseModels.test.mjs` and the scale tests.

- [x] Rebuilt [villager interactions](LORE_BIBLE.md#villager-interactions) with 32 portraits, direct services and journal tracking. Checked keyboard, touch, quest states and save recovery in Chrome. See `tests/conversation.test.mjs` and `tests/dialogue.test.mjs`.

- [x] Applied the [woodcut art direction](ASSET_POLICY.md#suncrest) to the interface, heroes, villagers, mounts, enemies, settlements and both dungeon chambers.
- [x] Checked the camera, terrain, roads and gate entrances in Chrome. Six seeded worlds had clear beacon paths and arrival spots. See `tests/suncrest.test.mjs` and the model tests.
- [x] Reviewed all 21 themes and checked controls, dialogue, transitions and pause behavior in Web Audio.
- [x] Timed hero and enemy poses, trails and warning marks to combat. Added gestures, riding transitions, spectators, weather and interface motion. Pause and select **Reduce motion** to quiet decorative effects while keeping combat cues.

## Newly Specced Tasks From Roadmap

These are ready-to-delegate tasks extracted from `docs/ROADMAP.md`.

### T-035: Phones And Tablets

Primary owner: Game Director / Integrator

Review hats: UI / UX, Gameplay Systems, Rendering / Performance

Status: `[x] Done`

Scope: user reopened handheld support and specified phones/tablets. Support landscape touch play with an upright rotate/pause guard, retain desktop controls, and make every existing action reachable without a keyboard.

Done evidence:
- Independent analog thumbstick, world swipes for camera/aim, all five class ability buttons, held primary attacks/knight guard, potion drinking, and nearby Talk/Brew/Ride/Dismount.
- Compact health/resource/level/activity HUD; World & Gear opens map, active quests, kit, potion pouch, buffs, and party roster. Menu exposes kit/mount changes, audio, activity yield, help, and normal session management. Online chat has explicit Send/Close.
- Safe-area/dynamic-height layouts, scrollable short-screen menus/dialogue, 64px combat buttons and other action targets of at least 44px, landscape-only play with an upright rotate/pause guard, and touch-aware rendering capped at DPR 1.25/1.2 million pixels with a 1024px sun shadow map.
- All 77 tests pass without skips, including eight focused pointer tests for analog movement, independent simultaneous gestures, held guard/attack, compatibility clicks, missing capture support, and cancellation on pause/resize/blur. Syntax and diff checks pass.
- Browser QA covered landscape phones at 568×320, 667×375, and 844×390 and tablets at 1024×768 and 1366×1024. Controls fit without horizontal overflow; short menus scroll. Rotating upright pauses and clears input, prevents resume behind the rotate notice, and leaves play paused until Resume after returning to landscape.
- All 20 class ability buttons dispatched their existing game actions. Simultaneous movement/look/attack, quest acceptance, map/gear, brewing/drinking, riding/dismounting, kit/mount changes, help, Crownring/dungeon entry and yield, and completion continuation passed. A phone host and tablet joiner exchanged chat and appeared together in the journal roster. Desktop movement, attacks, pause/resume, and first-touch conversion retained their expected behavior.
- Full screen/Exit full screen is available in the touch toolbar and session menu. The integration supports standard and prefixed browser APIs, updates both buttons on browser exit, resets touch input, and resizes rendering. Browser enter/exit checks passed; unavailable and rejected requests showed usable guidance without console errors. iPhone Home Screen launches use web-app metadata for browser-free play.
- Published to https://ironhold-game.web.app/ on 2026-10-01. All 16 deployed files match the working tree and the live game initializes without warnings/errors. Entry-page caching now uses no-cache while asset caching remains intact. Temporary QA fixtures use memory-only saves, live outside the repository, and are excluded from the release.

Verification limit: browser layouts and game flows are checked; frame rates on physical phones/tablets have not been measured.

### T-034: Character And House Model Cleanup

Primary owner: Game Director / Integrator

Reviewers: Rendering / Performance and Model QA

Status: `[x] Done`

Done evidence:
- Local and remote heroes now have grounded boots, aligned knees/cuffs, and attached ranger limb details. Open ranger hoods and a lower collar expose the face; knight shield rims no longer cover the shield face.
- Shared arm grip solving connects held weapons/shields after existing attack, walk, and mount poses. Barbarian bracers move with the arms; the Bonewarden has an articulated shoulder-to-sword arm and a neck connecting its head to the spine. Humanoid enemy feet meet the neutral ground plane; the barbarian axe spike points upward.
- NPC hair caps and hood openings leave faces visible, and NPC boots meet the ground. Existing NPC palettes, names, markers, quests, and movement remain intact.
- Ranger draws lift the bow to the chest, pull a two-part string to a reachable hand anchor, and return the arm/string to rest. All three kits share the same local/remote pose helper; regular remote arrow poses use existing replicated actions.
- The full nine-enemy roster is covered: Barbarian, Dragon, Spider, Wisp, Bandit Archer, Sand Viper, Bonewarden, Bog Lurker, and Briar Beast. Dragon neck/tail taper directions and the downward-opening jaw are corrected; Spider legs stay joined through their gait. Viper eyes, bead overlap, ground contact, and moving tail attachment are fixed. Bog eyes clear the brow; Briar horns, rooted thorns, and a rounded moss mantle replace inverted/floating details. Wisp hover geometry passed its audit without changes.
- Meadow, mountain, desert, swamp, briar, city, and stable models have supported roofs with matching wall/ridge/gable joins. Door leaves match their openings and adult scale; meadow steps, porch framing, shutters, side windows, and flower boxes attach correctly. Meadow corner braces join posts/top plates and clear every window/shutter by at least 0.23 units; swamp access and stable rails meet their supports.
- Browser gallery QA covered all seven structures, local/remote hero poses, NPC faces, and all nine enemies with individual and labeled group views. The full game initialized and entered Crownring without warnings/errors. All 69 tests pass with no skips, including actual Three.js 0.160 checks for face sightlines, creature joint/skin continuity, moving limbs, weapon contact through attack poses, string reach/reset, and immutable geometry. Syntax and diff checks pass. A separate regression review found no actionable model hierarchy, replication, or shared-resource issues.
- Performance: cached geometry and existing material/texture palettes are reused; small limb/string meshes add no lights or textures. Static world batches still operate, and grip/string scratch state is reused. An isolated fixed-valley 240-frame smoke sample averaged 1,025 draw calls. Temporary galleries and QA controls live outside the repository.

### T-033: Desktop And Hosting Performance

Primary owner: Game Director / Integrator

Reviewers: Rendering / Performance and Gameplay Systems

Status: `[x] Done`

Done evidence:
- Exploration, arena, and dungeon static opaque scenery uses reversible material/spatial batches. The fixed test valley batches 12,910 source meshes into 1,448 batches; animated NPCs, herbs, quest items, mounts, and waterfall pieces retain their live hierarchy.
- One 2048px sun shadow map follows the player across terrain instead of covering the whole valley. Arena point lights retain their illumination without six-face shadow passes. Rendering is capped at DPR 1.5 and three million pixels.
- Local enemy/health-bar and pickup visibility reduces rendering without gating authoritative host simulation or remote-player targeting. Enemy separation uses an exact sequential grid for large populations and a direct scan for small waves.
- Impacts use one shared geometry and a reusable pool capped at 256 particles. Projectile factories track and dispose only private resources on every removal path; telegraphs and Frostbind reuse their materials. HUD updates run at 15 Hz, and unchanged inventory DOM is cached.
- Controlled 240-frame starting-area sample: average frame CPU 14.87 → 5.17 ms; rendering submission 14.16 → 4.55 ms; draw calls 2,685 → 1,009. Dungeon CPU 3.58 → 2.49 ms. A real hosted session measured 5.39 ms frame CPU before adding a second client. Conditions and limits are in `docs/PERFORMANCE.md`.
- Browser checks: two-client hosting, remote combat damage, herb collection, night/elevated terrain, dungeon entry, arena entry/pause/resume/yield, and the ordinary preview's performance overlay. No browser warnings/errors in these checks. Ten warmed-up particle/projectile stress cycles kept geometry buffers at 1,412, with each particle burst capped at 256 and returning to zero.
- `npm run check`, all nineteen tests, batching tests with the actual Three.js 0.160 runtime, and `git diff --check` pass. QA controls and fixed-seed instrumentation are confined to `/private/tmp`; no debugging hooks were added to production gameplay.

### T-032: The Valley After Dusk

Primary owner: Game Director / Integrator

Reviewers: Gameplay Systems and Rendering / Performance

Status: `[x] Done`

Done evidence:
- `src/systems/dayNight.js` owns a twelve-minute clock and a smooth daylight, golden dusk, blue moonlight, and morning palette. Rooms begin in daylight. Time remains transient and uses elapsed active-play time independently of combat's clamped frame delta.
- The host sends one additive `dayPhase` value through existing world snapshots; joiners reconcile and predict for at most one second without a fresh snapshot. The host's pause freezes the clock. Existing saves and quest/reward state are unchanged.
- Existing hemisphere, sun, and rim lights are reused. Dungeon entry immediately restores their original light colors and intensities; exiting restores the current outdoor phase. The sky follows the player across the valley and elevated terrain.
- Stars and a low-poly moon emerge after dusk. A bounded firefly field appears in meadow, swamp, and briar terrain; arena/dungeon encounters and desert/mountain terrain suppress fireflies. A phase label with sun/moon/horizon icons sits above the minimap and is hidden indoors and outside active sessions.
- Browser smoke checks: daylight/dusk/night/morning; night dungeon entry and yield; elevated traversal; host pause/resume. Two clients joined room 2425 on separate localhost origins: a late joiner received the night sky, and a host change to dusk updated both HUDs. No browser errors in these checks.
- `npm run check`, five clock tests via `npm test`, and `git diff --check` pass. Tests cover frame-rate-independent pace, wraparound, configured reset, host synchronization, invalid inputs, and phase labels. Temporary QA controls were served from `/private/tmp`, never added to game source.

Performance:
- At most three additional draw calls: one field of 230 stars, one moon, and one field of 28 fireflies. Fixed geometry buffers and materials; no additional lights, shadow maps, textures, or gameplay particles. Firefly terrain heights are sampled at 2 Hz or after moving three units. Phase text changes only when the phase label changes.
- Game entry, styles, and changed module imports carry a release cache key so an existing browser loads the update. Test files remain excluded from Firebase Hosting.

### T-001: Combat Event Pipeline Prep

Primary owner: Gameplay Systems Agent

Reviewer: Multiplayer / Netcode Agent

Status: `[ ] Todo`

Scope:
- Define a compact event shape for `input intent -> validation -> hit resolution -> damage/status -> XP/loot -> replicated result`.
- Start by documenting the event names and payloads before moving code.
- Identify the first two call sites to migrate: player melee/projectile hit and enemy death reward.

Acceptance:
- Event names cover player attacks, enemy attacks, projectile hits, enemy death, item collection, wave clear, and quest reward.
- Host-authoritative online behavior is preserved.
- The first migration can be done without rewriting all combat at once.

### T-002: Quest Definitions Extraction

Primary owner: Creative / Narrative Agent

Reviewer: World & Content Agent

Status: `[ ] Todo`

Scope:
- Move quest definition data toward a structured table or module while leaving quest runtime state in progression.
- Preserve current quest IDs and local saves.
- Add explicit dialogue states for unavailable, available, active, ready, and done.

Acceptance:
- No local save migration breakage.
- Existing herbs, villages, horse, biome, city, Roadwarden Tack, and Crownring quests still work.
- Future AI-assisted NPC work can use `conversationTags` and authored lines as lore packets.

### T-003: Audio Manager And Ambience Slice

Status: `[x] Done`

- Pause to adjust master, effects, ambience and music independently. The title button and U toggle mute. The browser remembers all settings.
- Regional melodies share a palette of seven synthesized instruments. Transitions sustain a common pitch, delay short boundary crossings and lower music under dialogue and important cues.
- Wind, water and distant crowds use three filtered noise loops with changing levels. Keep them quiet under footsteps and combat tells. The instrument bank caps simultaneous scheduled voices at 64, including at most 38 active score voices.
- Chrome checks covered the start screen, journey, night, bell and Blood Oath. Separate renders sampled every theme and measured the mix across transitions.

### T-004: Room Phases And Rejoin Behavior

Primary owner: Multiplayer / Netcode Agent

Reviewer: UI / UX Agent

Status: `[~] Active`

Done evidence:
- Host messages and world snapshots now include room phase labels.
- Four digit room codes and stable local member ids are remembered in local storage for refresh/rejoin continuity.
- Active Crownring late joiners queue at the infirmary and are admitted at intermission instead of entering mid-wave.

Remaining work:
- Document host disconnect, kicked-user, and stale retained-room edge cases in one concise flow table.
- Run a two-client refresh/rejoin smoke test.

Scope:
- Formalize room phases: lobby, loading, exploration, arena-active, arena-intermission, closing, abandoned.
- Define browser refresh/rejoin behavior for host and joiner.
- Keep first implementation fail-closed for host disconnect; no host migration yet.

Acceptance:
- Pause menu copy and buttons match the room phase.
- Joiners can rejoin a still-open room with the remembered four digit code.
- Host disconnect and kicked-user behavior are predictable and documented.

### T-005: First Lightweight Inventory Boundary

Primary owner: RPG Mechanics / Economy Agent

Reviewer: UI / UX Agent

Status: `[?] Needs decision`

Scope:
- Propose the smallest useful inventory: stackable consumables/materials only, or equipment plus consumables.
- Define persistence, UI surface, online authority, and reward sources.
- Avoid random loot spam until comparison/equipment UI exists.

Acceptance:
- The proposal names concrete first items and where they come from.
- The player benefit is obvious without opening a large menu system.
- Multiplayer double-claim risks are addressed.

### T-006: Next POI Slice

Primary owner: World & Content Agent

Reviewer: Creative / Narrative Agent

Status: `[ ] Todo`

Scope:
- Add one compact POI from the roadmap: bandit roadblock, abandoned watchtower, cave/micro-dungeon, or mount corral challenge.
- Include a small quest hook or reward.
- Keep collision, roads, terrain, and performance budgets in scope.

Acceptance:
- The POI has a readable silhouette from travel distance.
- It connects to a nearby road/trail naturally.
- It adds either combat, traversal, discovery, or reward variety.

### T-007: Firebase Anonymous Identity Design

Primary owner: Firebase / Platform Agent

Reviewer: Multiplayer / Netcode Agent

Status: `[ ] Todo`

Scope:
- Draft the anonymous Auth and Firestore profile plan without implementing writes yet.
- Document collections, security rules assumptions, and migration from local saves.
- Keep real-time simulation out of Firestore.

Acceptance:
- Schema plan covers users, characters, quest state, rooms, members, and content versions.
- The plan distinguishes local saves from live room state.
- No secrets or production rule changes are committed in this design slice.

### T-008: Internal Performance Overlay

Primary owner: Rendering / Performance Agent

Reviewer: QA / Playtest Agent

Status: `[ ] Todo`

Scope:
- Add a developer-only overlay or toggle for FPS-ish frame timing, active enemies, particles, projectiles, potions, remote players, and draw-risk notes.
- Keep it hidden by default.

Acceptance:
- The overlay can be enabled without changing gameplay.
- It helps compare Crownford traversal, mounted exploration, and active Crownring waves.
- It does not create meaningful overhead when hidden.

### T-009: AI-Assisted NPC Communication (Phase 1 Canon + Phase 2/3 Scaffolding)

The current game uses [scripted villager interactions](LORE_BIBLE.md#villager-interactions). The implementation notes below describe earlier prototypes. The shipped question form neither logs typed text nor calls a generator.

Primary owner: Creative / Narrative Agent (Claude session)

Reviewer: Game Director / Integrator

Status: `[~] Active`

Done evidence:
- `src/content/dialogue.js` ships Phase 1 scripted canon: NPC voice sheets for all 14 named NPCs, a machine-readable lore bible with factions, authored dialogue packs (available/active/ready/done + status lines + `conversationTags`) for the nine quests that lacked dialogue states (`herbs`, `raiders`, `spiders`, `dragons`, `wisps`, `bogRelics`, `horse`, `cityWrits`, `citySanctuary`), tagged ambient barks per biome/mood/availability, and deterministic fallback lines for every quest state.
- Phase 2/3 scaffolding: `buildLorePacket()` (bounded packets, secrets excluded), `validateAssistedLine()` (canon/mechanics/meta guardrails with deterministic fallback), and a bounded `logAssistedConversation()` review log. No live generation is wired in.
- `docs/LORE_BIBLE.md` documents canon, voice sheets, tagging scheme, hard content rules, and the Phase 2 review workflow / Phase 3 preconditions.
- Verified with `node --check` plus a module smoke test covering pack completeness, merge precedence, deterministic bark selection, packet secrecy, validation failures, and log bounds.
- Existing authored dialogue in `src/main.js` (`villages`, Roadwarden Tack, `crownringTrial`) is untouched and always wins over pack lines via `mergeQuestDialogueOptions()`.

Integration status: the three `src/main.js` hooks landed once the arena netcode (50e3361) and weapon kit (ac0a627) slices were committed and the file was free:
1. `import { ambientLineFor, mergeQuestDialogueOptions } from "./content/dialogue.js";` added to the imports.
2. `createQuest()` now calls `options = mergeQuestDialogueOptions(id, options);` first, so the nine quests pick up their authored dialogue states and tags. Call-site authored dialogue always wins.
3. `refreshQuestDialog()` now uses `ambientLineFor({ npcName: npc.name, biome: npc.biome })` for quest-less NPCs. The previous per-biome lines are preserved verbatim in the bark pool, and selection is deterministic per NPC.

Remaining work:
- Quest-state-aware barks (`when: "questActive"`) are authored but not yet driven by live quest state in `refreshQuestDialog()`.
- Phase 2 assisted authoring has not produced its first reviewed batch yet; the workflow is documented in `docs/LORE_BIBLE.md`.
- Phase 3 bounded generation stays disabled until the Game Director signs off the preconditions in `docs/LORE_BIBLE.md`.

### T-009 system state report (Cursor agent, branch `feat/npc-input-dialogue`)

State of the AI dialogue system as found on master HEAD `f922a96`:
- WORKS (wired & live): Phase 1 scripted canon. `mergeQuestDialogueOptions()` feeds authored dialogue/tags into `createQuest()`; `refreshQuestDialog()` shows authored quest lines per state and uses `ambientLineFor()` for quest-less NPCs. Deterministic, multiplayer-safe (no messages), keyboard-driven dialog UI.
- SCAFFOLDING ONLY (defined, not called by the game before this slice): `buildLorePacket()` (bounded, secrets excluded), `validateAssistedLine()` (canon/mechanics/meta guardrails + deterministic fallback), and the bounded `logAssistedConversation()` review log. These were complete and unit-tested but had no caller — nothing consumed player input, so NPCs could not respond to free input.
- MISSING for player-input dialogue: (a) any UI to enter/select input in a conversation, (b) a responder that turns input into an approved line through the packet/validation path, (c) a call site that logs the exchange. The "assisted/generated" path was always intended to flow input -> lore packet -> validation -> safe line, with NO live LLM in the shipped client.

### What this slice wired (player-input-driven dialogue, local & offline)

- `src/content/dialogue.js` (additive routing only — NO canon data changed): added `respondToPlayerInput(input, context)`, a LOCAL deterministic responder. It builds the bounded lore packet, scores the player's input against approved canon (authored quest line for the live state, public lore facts by tag/keyword, tagged ambient barks by mood via `ambientLineFor`, and the NPC voice-sheet role), runs the chosen candidate through `validateAssistedLine()`, and falls back to the packet's deterministic line on no-match or validation failure. Every exchange is recorded via `logAssistedConversation()`. Also added `suggestedTopicsFor(context)` (intent chips) and a config-gated, inert-by-default future-generator hook (`assistedDialogueConfig.enableExternalGenerator` + `setAssistedDialogueGenerator()`) — no network, no secrets; the shipped default is the local responder.
- `src/main.js`: imported `respondToPlayerInput`/`suggestedTopicsFor`; added `dialogContextForNpc()`, `renderDialogTopics()`, `setDialogAskActive()`, and `askDialogueQuestion()`; rendered topic chips in `finishQuestDialogRefresh()`; extended `handleQuestDialogKey()` with a typing mode (input focused: Enter sends, Esc cancels typing), a `T` shortcut to open the free-text box, and `1`-`4` to quick-ask a suggested topic; reset the ask box on open/close; and closed the dialog from `openSessionMenu()` so a pointer-lock Esc never leaves the dialog behind the pause menu.
- `index.html` / `styles/app.css`: added a compact keyboard-first ask block inside `#questDialog` (topic chips `#dialogueTopics`, text input `#dialogueInput`, hint `#dialogueHint`) styled to match the quest dialog.

Player input -> response mapping (deterministic): task/quest words -> live authored quest line; specific lore nouns (spiders, dragons, Crownford, roads...) -> matching public lore fact; greeting/rumor/danger/advice -> the biome's greeting/rumor/warning bark; "where/place" -> the world canon line; "who are you" -> the voice-sheet role; anything off-canon, meta, or unmatched -> the safe deterministic fallback. The player's words are NEVER echoed into a response; only validated canon lines are emitted.

UX: keyboard-first (pointer lock stays engaged during dialog, so the box is focused via `T`, not the mouse); typing suppresses all gameplay/movement keys because an open dialog already routes every key into `handleQuestDialogKey`; Esc cancels typing then closes the dialog cleanly. Desktop-first; the ask block shares the existing quest-dialog panel.

Verification: `npm run check` green; module smoke test of the responder; in-browser smoke (talk to Mira -> topic chips, free-text, off-canon fallback, conversation log in localStorage, Esc layering) with no console errors.

FLAGGED FOR CREATIVE / NARRATIVE AGENT (canon owner): the `dialogue.js` change is routing logic only and leaves all voice sheets, lore facts, barks, packs, and fallbacks untouched — please review the matching/keyword heuristics, intent buckets, and the `suggestedTopicsFor` labels, and consider whether some intents (e.g. "who are you") should template richer voice-sheet text (kept to the public `role` only here to stay inside the existing guardrails). The optional generator hook is inert and needs a backend; see follow-ups.

COORDINATION NOTE for Codex and Cursor: `src/content/dialogue.js` and `docs/LORE_BIBLE.md` are owned by the Creative / Narrative (Claude) session — please keep them out of your write scopes and route canon/dialogue changes through that ownership. The `src/main.js` hooks in this slice touch only the `createQuest` options line, one import line, the quest-less NPC branch of `refreshQuestDialog`, and the new dialogue-ask helpers/key handling; they do not overlap with the netcode or weapon-kit changes. Nothing in this slice touches `src/content/rpg.js` or networking. The chat feature (separate worktree) also adds a text input + MQTT message kind — this dialogue ask box is local-only and adds NO message kind, so the two should merge without protocol collision; just reconcile any shared input-focus / key-suppression helpers.

Acceptance:
- Every quest has authored lines for available, active, ready, and done flows with deterministic fallbacks, plus prerequisite-unavailable handling.
- Dialogue is tagged by NPC, biome, quest state, faction, mood, and availability.
- Future assisted/generated dialogue can only consume lore packets, must pass validation, falls back deterministically, and is logged for review.
- No AI generation runs in the shipped game until Phase 3 preconditions in `docs/LORE_BIBLE.md` are signed off.

### T-010: Briarfall Woods Biome And Gear Slice

Primary owner: World & Content Agent

Reviewer: RPG Mechanics / Economy Agent, Multiplayer / Netcode Agent

Status: `[x] Done`

Done evidence:
- Briarfall Woods now generates as a fourth exploration biome with mossy terrain texture, low basin/ridge shaping, flat village pads, a winding woodland lane, minimap biome color, and collision-enabled oaks/brambles/charcoal/standing-stone props in `src/main.js`.
- A Briarfall timber village spawns with timber/moss house architecture, Briarfall-styled NPCs, and the quest giver Edda Thorn.
- The new quest `briarStalkers` gives map hints, quest tracker progress, XP, boons, a field potion, Briarfall class kits, and the Briarfall Pathcraft perk.
- Briarback rootmaws (`briarBeast`) are a distinct non-humanoid monster type with Briarfall visuals, quadruped animation, XP/reward mapping, quest progress, host snapshot creation, shared damage/death path, and tier scaling compatibility.
- Gear expansion shipped in `src/content/rpg.js`: `knight_briarfall_hookblade`, `wizard_briar_focus`, `ranger_briarstring_bow`, `briarfall_pathcraft`, Crownring Recurve unlock, and ranger-relevant Crownford Drill tuning.
- Multiplayer polish: remote player combat profiles now refresh on weapon/perk changes, not only character changes.
- Verification: `/usr/local/bin/node --check src/main.js`, `/usr/local/bin/node --check src/content/rpg.js`, `/usr/local/bin/node --check src/content/dialogue.js`, `git diff --check`, and in-browser local Exploration resume smoke passed. Browser smoke confirmed active Exploration HUD and no new console errors after fixes.

Coordination note:
- `src/content/dialogue.js` received only a small Briarfall ambient-bark addition. Creative / Narrative Agent should review/adopt/refine this into the fuller canon pass.

Remaining work:
- Playtest travel to Briarfall, complete `briarStalkers`, and verify the reward loop with each class.
- Two-client smoke test for host-owned briarbacks and kit display after gear switching.

### T-011: Player Room Chat

Primary owner: UI / UX Agent (Cursor session)

Reviewer: Multiplayer / Netcode Agent

Status: `[~] Active`

Done evidence:
- Room chat travels through the host over the current gameplay connection. Every client renders the messages it receives, and the local sender echoes its own message at send time (the central `handleOnlineMessage` drops self-id messages, so the echo is added in `submitChatInput`).
- New message kind on the shared transport. `sendOnlineMessage` already stamps `id`, `mode`, `roomPhase`, and `sentAt`, so the chat payload only adds the chat-specific fields:

```js
// kind === "chat"
{
  kind: "chat",
  name,   // sanitized display name (sanitizePlayerName)
  text,   // sanitized body, trimmed, control chars/angle brackets stripped, <= 140 chars
  color,  // integer 0xRRGGBB, the speaker's remotePalette(id).glow (minimap/nametag color)
  ts      // Date.now() at send
}
```

- Handled in `handleOnlineMessage` as an early `if (message.kind === "chat")` branch (added alongside the existing kinds, no refactor of the dispatch). Incoming text is re-sanitized, dropped if empty, and lightly rate-limited per sender (`chatSenderAllowed`: max 5 messages / 5s per `id`); local sends are additionally gap-limited (700ms). Sender color falls back to `remotePalette(id).glow` if the payload color is missing/invalid; name falls back to the known remote player name then "Player".
- UX: compact transient log fixed in the UPPER-LEFT, below the status panel (`#chatPanel`/`#chatLog` in `index.html`, `.chat-panel` in `styles/app.css`). This corner is clear in both play (kit lower-left, minimap lower-right) and pause (buffs lower-left, roster lower-right), avoiding all existing HUD collisions. Shows the last 5 messages; lines fade out ~6.5s after arrival during play, and the backlog stays fully visible while the chat input is open or while paused. Panel only appears when `online.connected`, hidden in solo play, hidden on sub-720px touch layouts like the other corner panels.
- Input: `Enter` opens a one-line input during play (Enter was unbound for gameplay; quest dialogue uses Enter only when a dialogue is open, and chat is gated on `questDialog.hidden`). While the input is focused, the global keydown handler early-returns so WASD/Space/abilities are suppressed, and combat mouse + camera look are gated on `chat.open`. Enter sends, Escape cancels; closing re-grabs pointer lock and a short `suppressPauseUntil` window keeps the Escape-driven pointer-lock drop from bouncing into the pause menu (`pauseForControlLoss`). Pointer lock is kept while typing, so sending with Enter returns to play seamlessly.
- Help panel: the Movement & Controls list documents the `Enter` chat key.

COORDINATION NOTE for Codex and Claude: the `"chat"` kind is additive and host-agnostic; it does not touch host authority, world snapshots, or any existing kind. If you add roster/presence UI, incoming chat names are available via `online.remotePlayers.get(id).name`. Keep the payload shape above stable for cross-agent compatibility.

Remaining work:
- Two-client smoke test of send/receive, fade timing, rate-limit, and Escape-to-cancel pointer-lock return.
- Optional: surface a subtle "new message" cue when the log is faded, and optional roster integration.

### T-012: Bellwater Shared Dungeon Slice

Primary owner: Game Director / Integrator

Support: World & Content, Gameplay Systems, RPG Mechanics / Economy, Multiplayer / Netcode, UI / UX, Creative / Narrative, Rendering / Performance, Sound, QA / Playtest, Release

Status: `[~] Active`

Done evidence:
- Bellwater Underworks now exists as a compact shared dungeon POI near Crownford, with terrain/road support, an entrance facade, scout NPC, and Mason Vale as a Crownford service NPC.
- Entering the Underworks starts a host-authoritative shared activity modeled after the Crownring: current room members are pulled into a hidden dungeon chamber, late joiners queue outside, and `Y` rings out.
- Dungeon actors carry `activityType: "dungeon"` / activity id tags through enemy, fireball, potion, and world snapshot paths.
- Clearing the first chamber grants shared XP and a once-per-player first-clear boon (`+3` health/guard/magica-focus), using local progression state so a veteran host does not consume a new player's first clear.
- Dungeon defeat uses the normal current-level XP wipe only, restores the player at the Bellwater grate, and keeps the online room alive.
- Help and dialogue service copy now mention shared dungeons, and the former Crownring-only service button is generalized for service NPCs.

Remaining work:
- Two-client smoke test for host start, joiner start request, queued late joiner, reward idempotency, defeat, and yield.
- Visual/browser pass for Bellwater entrance readability and dungeon room framing.
- Future dungeon expansion should add multiple chambers, authored boss/loot hooks, and a clearer in-world return bell object.

Acceptance:
- A solo player can enter Bellwater Underworks, clear the chamber, receive XP/boon once, and return to the overworld.
- Online players already in the room enter together and resolve rewards from the host.
- Late joiners and defeated/yielding players do not receive the current clear reward.
- Crownring arena behavior remains unchanged.

### T-018: Siltwell Cistern Shared Dungeon

Primary owner: World & Content

Support: Game Director / Integrator, Gameplay Systems, RPG Mechanics / Economy, Multiplayer / Netcode, UI / UX, Creative / Narrative, Rendering / Performance, Sound, QA / Playtest, Release

Status: `[~] Active`

Done evidence:
- Siltwell Cistern is being added as a second shared dungeon at the northeast fringe of Amber Dunes, with its own service NPC, road spur, minimap marker, recovery point, encounter mix, clear XP, and first-clear boon.
- Dungeon activity start, clear reward, recovery, HUD, help, and multiplayer messages are being generalized by `dungeonId` so Bellwater and Siltwell share the same host-authoritative flow.

Remaining work:
- Solo browser smoke for Siltwell discovery, entry, clear, reward, and recovery.
- Bellwater regression pass after the shared dungeon path generalization.
- Two-client smoke for requested `dungeonId`, late join queue, defeat/yield, and reward idempotency.

Acceptance:
- Bellwater and Siltwell each start from the correct NPC/entrance and use their own copy, reward XP, first-clear boon, and recovery point.
- Clearing one dungeon does not consume the other dungeon's first-clear boon.
- Host/join reward messages validate dungeon id, activity id, participants, and claim id.
- Siltwell reads visually as a practical desert cistern entrance, not a village house or unannounced loot vault.

### T-013: Field Recovery, Town Checkpoints, Wilds Pressure, And Death Penalty Patch

Primary owner: Gameplay Systems Agent

Support: RPG Mechanics / Economy, Multiplayer / Netcode, QA / Playtest, Release

Status: `[x] Done`

Done evidence:
- Players slowly regenerate health while exploring out of combat. Recent damage, active attacks/projectiles, nearby enemies, and shared combat activities suppress the regen delay.
- Entering a town binds the player to its churchyard. The checkpoint persists by town id plus local fallback coordinates, and is restored when the exploration world is rebuilt.
- Wilds respawn pacing is faster: base refill delay, jitter, tier delay multipliers, and cleared-zone bonus caps were reduced so emptied areas recover sooner.
- Death now wipes only XP earned inside the current level. The player never drops a level, and unlocked stats/abilities remain stable.
- Crownring reward notes were corrected: online Crownring combat uses shared wave-clear XP, not per-kill payouts. Exploration enemy kill credit remains host-resolved by final damage source.
- Verification: `npm run check`, `git diff --check`, stale reward/death-copy grep, and local browser startup smoke passed.

Acceptance:
- Out-of-combat exploration healing occurs only after combat pressure clears.
- Entering a different town changes the checkpoint to its churchyard.
- Wilds feel busier over time without respawning directly on players.
- Dying at any level never reduces the character level.
- Online kill/reward copy matches host-authoritative behavior.

### T-014: First Multi-Agent Code Boundaries

Primary owner: Game Director / Integrator

Support: Gameplay Systems, UI / UX, World & Content, Multiplayer / Netcode, Sound, QA / Playtest

Status: `[x] Done`

Done evidence:
- Shared gameplay constants now live in `src/config/gameplay.js`.
- Pure math/random helpers now live in `src/core/math.js`.
- Help-panel data and tuning formatting now live in `src/content/help.js`.
- Town checkpoint/death-respawn logic now lives in `src/systems/townRespawn.js`.
- `docs/AGENT_EDITING_GUIDE.md` documents current file ownership and suggested future extraction targets.
- `npm run check` now syntax-checks the extracted modules as well as the legacy files.

Acceptance:
- Future agents can edit tuning, help content, and town respawn logic without touching `src/main.js`.
- The game still loads through the browser after extraction.
- The extraction preserves existing progression keys and runtime behavior.

### T-015: Local God Mode Testing Unlocks

Primary owner: Gameplay Systems Agent

Support: QA / Playtest, UI / UX

Status: `[x] Done`

Done evidence:
- Normal local runs use production progression. Add `?sandbox=1` on loopback for a separate test save with all class kits, mounts, tack and abilities available.
- The status panel identifies sandbox runs. Test grants do not unlock mounts in a regular save.

### T-016: Potion Pouch Inventory

Primary owner: RPG Mechanics / Economy Agent

Support: UI / UX, Multiplayer / Netcode, QA / Playtest

Status: `[x] Done`

Done evidence:
- Exploration progression now stores a compact three-slot potion pouch, with slots unlocking at levels 2, 11, and 21.
- Ordinary field/full potions picked up at full health are stored when an unlocked slot is open; wounded players still consume pickups immediately.
- Wizard Healing Draughts remain shared support drops that can be consumed by the caster or any wounded player, and are not pocketed at full health.
- Stored potions render in fixed HUD slots with vial icons, locked slot labels, and `H`/click use.
- Online pickup requests now support host-approved storage so shared drops are removed once and acknowledged as stored or consumed.

Acceptance:
- Full-health pickup with an unlocked empty slot stores the potion instead of wasting it.
- Wounded pickup heals immediately instead of being stored.
- Full-health pickup with no unlocked empty slot leaves the potion on the ground.
- Locked pouch slots show their unlock level and cannot be used until earned.
- Stored potions survive local save/load through exploration progression.
- Wizard support draught behavior remains immediate/shared for the caster and all players.

### T-017: NPC Reward Hint Topics

Primary owner: Creative / Narrative Agent

Support: World & Content, RPG Mechanics / Economy, UI / UX, QA / Playtest

Status: `[x] Done`

Done evidence:
- NPC dialogue now includes an authored `Rewards nearby` topic for local kits, perks, mounts, and boons.
- Typed questions about kits, gear, buffs, boons, perks, training, rewards, mounts, or tack route to mechanics-safe reward hints instead of generic quest prose.
- Named NPCs have specific hints for their reward source; unnamed villagers fall back to biome-level area guidance.
- Quest reward copy now matches actual grants for Quiet the Road and First Bell of the Crownring.
- Hints avoid unsupported economy/crafting promises and refer only to shipped quest, Crownring, shared dungeon, and mount rewards.

Acceptance:
- Asking Torren about kits points to Roadwarden Blade and Wayfinder Focus, not a nonexistent ranger road kit.
- Asking Edda Thorn about rewards points to Briarfall kits and Pathcraft.
- Asking Steward Bryn about rewards points to Crownring class kits and the first-bell training boon.
- Asking generic Briarfall or city villagers about rewards returns area-level guidance.

### T-020: Player-Count World Population Scaling

Primary owner: Gameplay Systems Agent

Reviewers: Multiplayer / Netcode Agent, Rendering / Performance Agent

Status: `[~] Active`

Scope:
- Multiplayer sessions ran out of enemies: Wilds Director refill waits (T-013 vocabulary: refill delay, jitter, tier delay multipliers, cleared-zone pushback) were fixed regardless of how many players were killing, and the director refilled at most 1 seed point per 1.25s tick. The host now scales overworld respawn pacing by the active player count.
- Player count rule (host-authoritative): 1 (the host's local player) + every remote member whose replicated state says `playing === true`, EXCLUDING arena/dungeon `participants` and `pendingParticipants` (queued late joiners) — shared activities spawn their own waves, and the overworld director is fully paused while one runs (`updateEnemies` routes to the activity loop), so the exclusion is a documented invariant rather than a hot path. Count is re-read every director tick (1.25s), so joins/leaves and players entering/leaving activities take effect immediately, including on waits already in progress (records now store `scheduledAt`; the multiplier compresses the remaining wait at check time). Joiners never run the director.
- Formula: every pending refill wait (base delay + jitter + tier multiplier + cleared-zone pushback, all unchanged at rest) is multiplied by `1 / (1 + WILDS_PLAYER_REFILL_FACTOR * (count - 1))`, count clamped to `WILDS_PLAYER_COUNT_MAX`. Per-tick spawn budget grows `+WILDS_PLAYER_SPAWNS_PER_TICK` per extra player (hard max `WILDS_SPAWNS_PER_TICK_MAX`), and the per-pocket area cap grows `+WILDS_PLAYER_AREA_CAP_BONUS` per extra player (hard max `WILDS_AREA_CAP_MAX`).
- Existing protections untouched: `WILDS_MIN_PLAYER_DISTANCE` 80 from EVERY player (local + remotes), tier bands, biome rosters, seed-point-only spawning, and road/blocked re-validation are unchanged. Cleared-zone pushback still applies; it just compresses with the same multiplier (max 180s solo -> ~124s at 2 players -> ~77s at 4+).
- Solo behavior is exactly unchanged (all knobs neutral at count 1); solo pacing was not retuned. T-013's solo pacing did not look starved in review, so no flag raised.

Tuning knobs (all in `src/config/gameplay.js` with the other Wilds Director constants):
- `WILDS_PLAYER_COUNT_MAX = 4` — extra members beyond 4 do not accelerate further.
- `WILDS_PLAYER_REFILL_FACTOR = 0.45` — wait multiplier 1.0 / 0.69 / 0.53 / 0.43 at 1/2/3/4 players (avg tier-1 wait 375s -> 258/197/159s; tier-3 208s -> 144/110/89s).
- `WILDS_PLAYER_SPAWNS_PER_TICK = 1` and `WILDS_SPAWNS_PER_TICK_MAX = 3` — refill throughput 0.8/1.6/2.4/2.4 spawns per second at 1/2/3/4 players.
- `WILDS_PLAYER_AREA_CAP_BONUS = 1` and `WILDS_AREA_CAP_MAX = 13` — pocket density 10/11/12/13 at 1/2/3/4 players.

Done evidence:
- `src/main.js`: `wildsActivePlayerCount()` + `wildsPlayerDelayMultiplier()` (new, beside the Wilds Director block), `updateWildsDirector` (scaled due time, spawn budget, area cap), `scheduleWildsRespawn` + self-heal branch + `spawnWildsEnemy` (`scheduledAt` bookkeeping), seed-point record in `seedExplorationEnemy` (`scheduledAt` field). `src/config/gameplay.js`: six knobs above.
- Performance note (Rendering / Performance review): the structural population ceiling is unchanged at any player count — enemies only respawn at the 91 build-time seed points (one live enemy per seed), under the absolute `WILDS_ENEMY_CAP = 96`. So max live enemies at 2/3/4 players = 91, identical to solo; scaling only raises how quickly steady-state occupancy recovers toward that existing budget. Worst-case world snapshot (~91 enemies x ~23 fields ~= 35-40KB JSON at the existing 0.12s host send cadence), host AI tick cost, and joiner draw calls are therefore the same worst case as before this change. Director tick overhead added: one O(remotePlayers) count + constant math per 1.25s tick.
- Verification: `npm run check` green, `git diff --check` clean, scaling math simulated via node against the exported tuning (table above), solo browser smoke on 127.0.0.1:8765 (resume -> exploration HUD, movement, multiple director ticks, `window.__errs` empty).

Remaining work:
- Two-client smoke (host + 4-digit-code joiner): confirm faster refills with 2 playing members, count dropping when the joiner enters Crownring/dungeon or returns to menus, and snapshot responsiveness during a refill burst.
- Multiplayer playtest of the pacing numbers (especially `WILDS_PLAYER_REFILL_FACTOR` and whether tier-3 waits at 4 players feel too fast) before any retune.

Acceptance:
- With 2+ players roaming, emptied areas refill noticeably faster than solo without enemies appearing on or next to any player.
- Solo refill pacing is byte-identical to T-013 behavior.
- Players in menus, queued for, or inside Crownring/dungeon activities do not raise the overworld population target.
- Live enemy count never exceeds `WILDS_ENEMY_CAP` regardless of room size.

### T-019: Potion Crafting And Herb Gathering

Primary owner: Game Director / Integrator (this slice implemented directly; RPG Mechanics owns recipe/cap tuning, World & Content owns bench/herb placement, Multiplayer / Netcode reviews the shared-draught path, UI / UX owns the bench dialog and HUD herb count)

Status: `[~] Active`

Scope (three connected potion-acquisition paths):
1. Wizard Healing Draughts shared with everyone: wounded players still consume them on contact; full-health players can now pocket a draught into a free unlocked pouch slot. Rule: a pocketed draught becomes a standard stored health potion carrying the draught's heal amount (the shared splash/radius support behavior does not carry); it is drunk later with `H` like any pouch potion. To stop the caster vacuuming a support drop the moment it lands, a draught must settle on the ground for `WIZARD_DRAUGHT_POCKET_DELAY` (2s, `src/config/gameplay.js`) before anyone may pocket it.
2. Potion benches in every settlement: all six biome villages get a brewing work table beside the well, and Crownford gets one on the beacon plaza diagonal (clear of the four waystones, the map table, and the road arms). `E` opens a keyboard-first crafting dialog (same pattern as the quest dialog: W/S or arrows select, Enter or 1-2 brews, Esc/E closes; pointer lock stays engaged; Esc layering matches).
3. Gatherable valley herbs: ~51 deterministic herb tufts seeded from the shared world random as patches of 2-3 (9 meadow patches of 2-3 tufts plus 4 patches of 2 per outer biome; meadow stays densest as the starter biome - measured 20 meadow / 8-8-8-7 outer on the live seed). Patch anchors slide toward the nearest tree/rock collider so herbs hug treelines and boulders instead of uniform open-field scatter; per-tuft `isExplorationBlocked` checks keep every node off roads, lakes, villages, and colliders. Walk-over pickup, respawn 80-115s, capped at `HERB_POUCH_CAP` (9). Stored as `progression.exploration.herbs` (+ `herbHintSeen`), normalized in `normalizeProgression`, so the count survives save/load. Herb count shows under the potion pouch HUD panel once you carry any. (Density raised from the original ~24 singles after playtest feedback.) Tuning observation: with patches of 2-3, filling the 9-cap takes ~3-4 patch stops - not trivially instant, so the cap and respawn pacing were deliberately left as shipped; revisit together if a later playtest still wants more.

Recipes (first set, deliberately small; no currency introduced):
- 3 herbs -> Field Potion (+32 health) into a free pouch slot.
- 7 herbs -> Full Recovery Potion into a free pouch slot.
- Pouch full + wounded: the brew is consumed immediately at the bench. Pouch full + unhurt: the bench refuses (herbs are never wasted, no dupe window).
- Rationale: 3:1 matches existing field-potion strength (28-34 heals); 7-of-9-cap makes the full potion a real save-up choice; gathered herbs give no XP so they stay a material, not an XP farm.

Done evidence:
- `storedPotionFromDrop` now converts wizard draughts; `potionStorableNow` enforces the settle delay on both the solo path (`updatePotions`) and the host-approval path (`handlePotionPickupRequest`). Pickups stay host-authoritative: the host removes the potion once (`removePotionById`) before acknowledging, so a second concurrent claim finds no potion and is dropped.
- Pre-existing netcode bug fixed while extending this path: the host's `potionPicked` acknowledgment had a duplicate `kind` key (`kind: "potionPicked"` then `kind: potion.kind`), so the second value clobbered the message kind and joiners never dispatched `handlePotionPicked` (no heal/storage applied on the requester). The drop type now rides an additive `potionKind` field and `storedPotionFromMessage` reads it.
- World: `addPotionBench` (biome-styled frame/top, mortar, bottles, kettle, drying rack) called from `addExplorationVillage` and `addCrownfordCity`; terrain-conforming via `makeDecorGroup`/`setExplorationLocalGroundPosition`; `addExplorationCollider(.., 1.05, "decor")` per bench. Benches register into `game.exploration.potionBenches` (cleared in `clearExplorationWorld`).
- Herbs: `createHerbNode`/`addHerbClusters`/`updateHerbNodes` in `src/main.js`; visuals are low leafy tufts with pale blossoms (shared materials, cached primitive geometry, NO point lights, no glow ring) so they read as plants, not quest items. The one-time greenfire "herbs" QUEST items are untouched and visually distinct (glowing teal bloom + ring + light).
- UI: `#benchDialog` (reuses `.quest-dialog` panel styling + new `.bench-option` rows) and a `#herbReadout` row in the potion pouch panel in `index.html`/`styles/app.css`; talk prompt shows `E Brew - Potion Bench` when no NPC is nearer; first herb pickup shows a discovery banner pointing at village benches; Help gained an "Herbs And Potion Benches" section and an updated Healing Draught line.
- Input wiring: the bench-open E hook is a dedicated `keydown` listener registered next to `handleBenchDialogKey` rather than a branch inside the main input handler (that handler is being concurrently rewritten by the T-025 session and a branch added there was clobbered twice by racing full-file writes). The listener is guarded so it cannot double-fire: it skips when any dialog is open, when an NPC outranks the bench, or when `event.defaultPrevented` is set; `handleBenchDialogKey` in turn ignores already-consumed presses so the E that opens the dialog cannot immediately close it.
- Multiplayer authority notes: brewing and herbs are pure local progression - no new message kinds, no shared drops spawned, nothing to dupe across clients (verified by code path: `brewBenchRecipe` mutates only `progression.exploration` and the local pouch, then `saveProgress`). Draught pocketing reuses the existing host-approved `potionPickup`/`potionPicked` request flow with additive fields only.
- Performance note: herb nodes are a bounded array (~51 after the density raise) scanned with cheap squared-distance checks in `updateHerbNodes` (same cost class as the existing quest-item loop; no grid needed at this size - regrid only if a future pass goes into the hundreds); the cover-nudge at seed time uses the existing collider grid (`explorationCollidersNear`) and runs once per patch during world build, not per frame; benches add ~16 shared-material meshes per settlement (7 total) and one collider each; `nearestPotionBench` scans 7 entries only inside `updateTalkPrompt`. No new lights, textures, or per-frame allocations.
- Verification: `npm run check` green, `git diff --check` clean. Full local browser smoke run on 127.0.0.1:8765: herb walk-over gather increments the HUD count and survives a reload + Resume; bench dialog opens with E at every brew branch exercised (Field brew into free slot 9->6 herbs, Full Recovery refused at 6/7 herbs with no herbs spent, pouch-full + unhurt refusal, pouch-full + wounded drinks warm at the bench, W/S + Enter on Step Away closes, Esc closes without leaking into the session menu); a settled wizard draught pocketed at full health as a stored +30 potion and a second draught healed a wounded player on contact; the greenfire herbs quest ran 1/6 -> 6/6 to "ready - return to Mira" alongside the new system with the gatherable pouch untouched at 0; `window.__errs` stayed empty throughout; temp debug hook removed after the run.

Remaining work:
- Two-client smoke of the draught pocket path (joiner requests store, host approves, `potionKind` conversion lands) - reasoned through in code, not yet run live.
- Creative / Narrative pass: fold a bench mention into Mira's `herbs` dialogue pack lines (`src/content/dialogue.js` is the Claude session's lane; the current discovery hooks are the first-pickup banner, the bench prompt, and Help).
- Balance pass on herb density/respawn and the 3/7 herb costs after playtests.

Acceptance:
- A full-health player can pocket a settled wizard draught into a free unlocked slot; wounded players still consume on contact; no double-claims solo or online.
- Every settlement and Crownford has a readable, collidable bench near the well/plaza that opens with E and brews per the recipes above.
- Herb count persists through save/load, caps at 9, and the greenfire quest still completes.

### T-024: Crownford Wall Terrain Fit

Primary owner: World & Content Agent (Game Director / Integrator session)

Reviewers: Rendering / Performance Agent, QA / Playtest Agent

Status: `[x] Done`

Diagnosis:
- `addCurtainWall` sampled terrain ONCE at each segment center, and Crownford's 30-unit wall runs sit on a ±37 ring whose corners are ~52-60 units from the preset flat-zone center (12,132) r53 — inside/past the 53→71 blend band where real slope begins. Probed in-browser: ~2.5 units of ground relief along the east wall line; the worst segment floated ~1.3 at one end while the adjacent run buried ~2 units, with a hard parapet seam at their junction. Crownring's smaller ring (corners ~38-47 from its r46 zone) only grazes its blend band but shares the same code path.

Decision: CONFORM the wall to the hill, not move the city. The relief under the ring is workable, old-world walls climbing terrain fits the civic-castle fantasy, and moving the preset flat zone would reshape the baked terrain mesh and risk everything placed relative to the city.

Done evidence:
- `addCurtainWall` now samples the ground at 5 points along each run and, where the run crosses real slope, splits into short terraced pieces (per-piece terrain sample at the piece's own (x,z), ~0.55 max height step, max 6 pieces, min 4-unit piece). Each piece's battered base course continues 1.7 below grade (boardwalk-post pattern) so downhill ends stay rooted; per-piece merlon rows make the parapet step deliberately. Flat runs stay a single piece with the old silhouette.
- `addWallTower` gained a below-grade footing cylinder so towers on blend slopes show no gap under the downhill side of the shaft.
- Colliders unchanged by design: wall plan positions did not move and `addExplorationLineColliders`/`addExplorationCollider` footprints are 2D radial. Walked the wall in-browser: blocking holds along the stepped run; the south gatehouse opening still passes.
- Gate/road alignment verified: the south gatehouse is provably inside the flat radius for all seeds (max city offset + 37 < 53) and the road runs through the arch at grade (walked through; Crownford discovery fired).
- Before/after screenshots: SE corner crossing and east wall (floating base + parapet seam before; seated terraced steps after), plus a Crownring wall check (flat under its ring this session; the shared fix covers seeds where its corners poke the blend band).
- Verification: `npm run check` green, `git diff --check` clean, `window.__errs` empty after resume + teleports, this slice's temp debug hooks removed (other in-flight workstreams' `__dbg*` hooks left untouched).
- Performance note: zero cost for flat runs (same mesh count; the deeper base course reuses one cached box geometry per wall size). Sloped runs add 2 boxes per extra terrace piece (typically 2-6 pieces on the handful of segments that cross slope — low tens of meshes worldwide); piece lengths are `length/pieces` so geometry stays cache-shared across same-size walls, and merlon totals are unchanged.

Remaining work:
- None for this slice. If a future terrain retune pushes more relief under either city ring, the walls adapt automatically; props inside the rings remain covered by the preset flat zones.

### T-025: Full Ability Kit UI And Animations

Primary owner: Game Director / Integrator (Cursor session), delegated to UI / UX Agent and Gameplay Systems Agent

Reviewers: Rendering / Performance Agent (budget rules baked into the animation ticket), QA / Playtest Agent (browser smoke by the integrator)

Status: `[~] Active`

Done evidence:
- UI slice: the action dock now shows all five ability slots. New `#utilityIcon` (F) and `#payoffIcon` (C) slots carry per-class hand-drawn SVG icons (knight: shield-rays/sweep arc; wizard: snowflake/storm crown; ranger: backward arrow/pierced heart), `title` names from `abilityDisplayNames`, locked styling with gold `LV n` badges from `abilityUnlockLevels`, ready/active classes mirroring the `startUtilityAbility`/`startPayoffAbility` gating, a `scaleY` cooldown shade with remaining-seconds text driven by `player.utilityCooldown`/`player.payoffCooldown`, and a gold `.empowered` glow with remaining seconds while Warden's Resolve is up. Touch controls untouched (deferred scope); Help already documented F/C.
- Animation slice: every level 5+ ability has a distinct local + remote animation using only existing action replication. Sweeping Cut: flat ~170-degree yaw travel with a widened horizontal slash arc and tucked shield. Warden's Resolve: shield-raise flourish plus a persistent pulsing gold ground ring (built once per knight model, local and remote, 4s remote timer from the `resolve` action). Frostbind: cold blue-white castGlow tint and staff thrust on release. Crown of Storms: arms-overhead charge, glow swell above the hat, crown-of-sparks at the hit frame (also fired remotely at the replicated t=0.45). Heartseeker: deliberate anchored 0.7s draw with aim hold, distinct from quick-shot swings. Parting Shot: new 0.3s snap-shot/kick pose (`player.partingPoseTimer`) blended with the backward spring. Hit-frame timings, damage, costs, cooldowns, message kinds, and SFX hooks unchanged.
- Integrator verification: `npm run check` green, `git diff --check` clean, browser smoke on a local server for all three classes (god mode for unlocks, plus a non-god host alias to verify real locked badges and the "unlocks at level N" banner). Mid-animation canvas captures confirmed sweep windup/travel, resolve aura ring, frostbind staff thrust with icy glow, stormcrown overhead charge with expanding ring and spark fall-off, heartseeker draw/release, parting backward spring. `window.__errs` stayed empty across all sessions.
- Performance note: per frame, the two new slots cost one transform write plus class toggles (seconds text written only on change). New meshes: +1 aura ring per local knight, +2 per remote knight, +2 per remote wizard, all built once at model build from cloned existing materials; zero per-frame allocations; no new lights.

Coordination note:
- RESOLVED with the Sentinel workstream: the Sentinel owner extended this slice's dock wiring with `hook`/`skewer` mappings in `utilityAbilityId()`/`payoffAbilityId()`, sentinel F/C dock icons, vigor affordability, hook/skewer active kinds, and cooldown durations, and added the local F/C cast branches in `startUtilityAbility`/`startPayoffAbility`. Integrator verified in god mode: five sentinel slots render (thrust/shove/moulinet/billhook/skewer), F fires Billhook Pull and C fires Skewer Charge with working cooldown shades/ready/active states, no console errors.

Remaining work:
- Two-client smoke for the remote ability poses/aura (sweep, resolve ring, frostbind, stormcrown sparks, heartseeker draw, parting) and the dock states on a joiner.
- Screenshot QA at 1366x768 and ultrawide for dock overflow with five slots.

### T-026: Ability Theme Audit And Help Descriptions

Primary owner: UI / UX Agent + Creative / Narrative Agent (one session), with Gameplay Systems / RPG Mechanics hats for the two functional fixes below

Status: `[~] Active` (descriptions shipped; functional changes await playtest sign-off)

Help descriptions:
- New `abilityDescriptions` export in `src/content/rpg.js` (co-located with `abilityDisplayNames`): one mechanics-first sentence per ability id in `abilityUnlockLevels`, all four classes covered. `buildHelpContent()` renders it in Classes & Abilities as `[key] Name - description. Unlock text.`; a guide entry's hand-written `note` in `helpClassGuide` is now the fallback for ids without a description, so existing notes were left in place.

Audit verdicts (description follows the implementation in every case):
- OK as-is: slash, block, bash, resolve, sweep, lightning, burst, potion, frostbind, stormcrown, arrow, roll, parting, heartseeker, thrust, shove, moulinet, skewer.
- `pierce` (Flaming Arrow) - FUNCTION CHANGED: the arrow pierced a line of enemies (canon identity) but "flaming" was pure tint/SFX. Added a small ember burn on each enemy the shaft passes through: new tuning keys `pierceBurnTicks` (3) / `pierceBurnTickDamage` (2) / `pierceBurnTickInterval` (0.8s) in `defaultCombatTuning`, base `pierceDamageMin` shifted 32 -> 30 to keep the hit near value-neutral (net ~+4 per enemy over 2.4s). Host-authoritative: burns are set only where pierce damage already resolves (local flaming-projectile hits in the projectile loop; the remote `pierce` branch of `applyRemoteActionToEnemies`), tick via `updateEnemyBurn` in both enemy update loops, and apply damage through `damageEnemy`, so death/rewards/replication ride the existing path. No message shape changes; burns refresh rather than stack. Playtest note: watch line-clear value vs Quick Shot spam and whether 3 burn ticks of hit feedback read as fire or as noise.
- `hook` (Billhook Pull) - FUNCTION FIXED (missing local cast): everything was wired (HUD F slot, `performSentinelHook`, hit-frame timing, remote `hook` action, sfx) but `startUtilityAbility()` had no sentinel branch, so pressing F did nothing for sentinels. Added the branch (vigor cost + `hookCooldown` from tuning, 0.55s swing matching the remote action duration). Playtest note: first time the ability is actually castable; cost/cooldown numbers are the sentinel owner's to retune.
- Flagged, not changed: the `helpClassGuide` sentinel note says Billhook Pull "hooks a lane of enemies" but the implementation hooks only the nearest enemy in the cone; the new description says "nearest enemy" and now takes precedence in Help, so the stale note no longer displays. Left the note text itself to the sentinel owner.

Verification: `npm run check` green, `git diff --check` clean, Help panel screenshots per class on the local dev server.

### T-023: Activity Outcome Presentation

Primary owner: UI / UX Agent (Game Director session)

Support: Gameplay Systems, Multiplayer / Netcode, Creative / Narrative, Sound, QA / Playtest

Status: `[~] Active` (solo verified; two-client smoke remaining)

Scope:
- Arena and shared-dungeon endings (victory, defeat, withdrawal) were presented only as transient banners and an instant teleport, so the outcome was easy to miss. This slice adds a dedicated centered outcome panel (`#activityResult` in `index.html`, `.activity-result` in `styles/app.css`) that holds ~3.4-4.2s with an outcome title, an Ironhold-voiced flavor line, and a truthful reward summary, then fades back to exploration.

Timing/teleport decision:
- The world teleport still happens immediately inside `exitLocalArenaActivity`/`exitLocalDungeonActivity`; the overlay covers the cut and holds afterwards. Delaying the transition was rejected because the host-authoritative state machine (snapshots, spectator moves, queued late joiners, room phases) keys off the transition completing; covering the cut is robust for solo, host, and joiner alike. The player is never frozen: they are already at a safe return point (infirmary / entrance / pre-entry spot) behind the panel, the panel is `pointer-events: none` and z-indexed under the pause overlay, so it can never trap input, fire world actions underneath, or block Escape/pause.

How outcomes are derived (no new message kinds or fields):
- Solo/host: `endCrownringArenaActivity`/`completeDungeonActivity`/`endDungeonActivity` -> `exitLocal*Activity(reason, endInfo)` with the live activity state.
- Joiner personal defeat/yield: the local death/Y-key path runs the same end functions before any network round trip, so a player who personally fell sees the defeat presentation even if the rest of the room later clears (the host only removes them from `participants`; reward messages already exclude them).
- Joiner pulled out by the host's end: `apply*ActivitySnapshot` captures pre-overwrite wave/phase/exitOpen and passes them to the exit. A run that ends in `defeat` while the local player is still standing presents as "The Match Is Called"/"The Bell Calls You Out" (run ended, no personal XP-loss claim) - `applyDeathLevelPenalty` floors health to 1, so a personal fall is flagged explicitly by the local end path (`endInfo.personalFall`) rather than inferred from health.
- Queued late joiners are never in `participants`, never run the exit path, and get no overlay for a run they did not fight.
- Reward truth: new local-only fields `localXpEarned` (arena + dungeon) and `localFirstClearBoon` (dungeon) accumulate exactly where grants land (`grantCrownringWaveReward`, `handleArenaReward`, `applyDungeonReward`) and survive snapshot overwrites for the same activityId. The overlay prints only captured grants, so it cannot misreport or double-claim; the redundant dungeon clear banner/chime in `applyDungeonReward` was folded into the overlay.
- Arena semantics: leaving at the intermission bell (exitOpen) presents as the victory/claim moment ("The Crowd Stands For You" + waves cleared + purse kept); mid-wave `Y` presents as withdrawal with the current wave purse forfeited; defeat presents the infirmary wake plus the current-level XP wipe when one applied. Dungeon copy is per-`dungeonId` via a `result` block in `dungeonDefinitions`.
- Audio reuses existing one-shots at presentation time: `arenaMilestone` (victory), `arenaDefeat` (personal fall), `arenaYield` (withdrawal/run ended). No new loops or drones.

Done evidence:
- Solo browser smoke on the local dev server (god-mode session): arena mid-wave yield, arena defeat at the infirmary, arena wave clear + intermission leave (victory, +26 XP purse shown from real grants), Bellwater clear (+80 XP + first-clear boon row), Bellwater second clear (boon row correctly absent), Bellwater defeat with and without the level-progress-lost row, Bellwater yield, Siltwell yield (per-dungeon copy). Overlay fades back to exploration with HUD live; pause menu opens above the overlay mid-hold. No console errors; `npm run check` and `git diff --check` green; temp debug hooks removed.

Remaining work:
- Two-client smoke: joiner personal fall while host clears (divergent overlays), host defeat pulling a surviving joiner out ("run ended" variant), queued late joiner seeing no overlay, and reward-message/snapshot ordering on a real broker.
- Optional follow-up: an explicit intermission claim/continue choice UI (this slice presents outcomes; it does not add a mid-intermission decision panel).

### T-027: Biome Ground / Sampler Unification

Primary owner: Rendering / Performance Agent (Game Director / Integrator session). Support hats: World & Content (flat-zone/world-build ordering), Gameplay Systems (ground anchoring), QA / Playtest (per-biome tour). (Task was briefed as "T-025" but that number was already taken by the ability-kit slice.)

Status: `[x] Done`

Diagnosis:
- The visible ground was baked in `setupExplorationWorld` with only the preset zones from `setupExplorationFlatZones()`, but two builders registered MORE flat zones AFTER that bake: `addExplorationLake` (6 lakes, strength 0.82) and `addExplorationVillage` (6 villages, strength 0.94) - the exact pattern the Beacon Writs slice removed from Crownford/Crownring. Post-bake zones move the walk-height sampler but not the rendered mesh, so characters sank where the mesh sat above the sampler and floated where it sat below.
- The 4 biome ground patches (Amber Dunes sand, Dragonspine, Mistfen, Briarfall overlays in `createBiomePatchGeometry`) had the same desync: they conform per-vertex via `explorationRenderedGroundLocalY`, but were built inside `setupExplorationBiomes` before any lake/village zone existed - and the mountain/desert/swamp/briar villages sit ON those patches.
- Measured in-browser pre-fix (raycast mesh vs sampler): meadow village edge +1.15 (knight waist-deep, screenshot), mountain village +1.14 (knight, NPC, and horse chest-deep on the patch, screenshot), first lake shore -1.68 (knight floating, screenshot), second meadow village +0.60, desert village +0.59.
- Not desynced (already conform after zones at build time): roads (`createRoadRibbonGeometry` per-vertex), `addCityPavement`, swamp boardwalk/bog pools/oasis/markers (all built after villages), Crownford/Crownring (preset zones only, T-024/Beacon Writs).

Decision (preset-zone over re-bake):
- All flat zones now register BEFORE the bake. `setupExplorationWorld` draws the 6 lake and 6 village positions from the seeded stream into `lakeSpecs`/`villageSpecs` right after `setupExplorationBiomes`, registers their zones (same parameters, same order: presets -> lakes -> villages, so overlap lerp order is unchanged), then adds the 4 biome patches, then bakes the ground mesh; the specs are passed to `addExplorationLake`/`addExplorationVillage`, which no longer register zones. A post-hoc re-bake was rejected: it would leave everything sampled mid-build (lake surfaces, shore rocks, herb quest items) on the stale field and keep two sources of truth. Placement logic/ranges are byte-identical; hoisting the position draws reorders the seeded stream, which only shifts the per-session jitter that already changes on every resume (seed = room code, random per session).
- Call sites fixed: `registerExplorationFlatZone` removed from `addExplorationLake` and `addExplorationVillage` (comments point at the pre-bake block); `addBiomePatch` calls moved out of `setupExplorationBiomes` into `setupExplorationWorld` after zone registration.

Done evidence:
- Post-fix in-browser scans (same raycast-vs-sampler probe): every village interior and lake shore delta is now in the 0.0001-0.04 range (was up to 1.7). Worst remaining deltas in ±30 scan boxes are 0.2-0.9 at box corners on raw steep slopes (lake-rim cliffs, preset blend seams) - verified to equal the bilinear-of-sampler mesh value, i.e. pre-existing 5.8-unit grid resolution, not a zone desync.
- After screenshots: meadow village edge and Crownford plaza (knight/horse/NPCs feet-on-ground), lake shore (standing on the shoreline), mountain village (previously chest-deep spot now grounded), Amber Dunes sand patch, Briarfall village, Mistfen marsh, Dragonspine slopes near the roost (worst local delta 0.16). No z-fighting shimmer (patch/lake/road lifts and render orders untouched).
- Crownford re-verified after the change (its preset zones and the T-024 wall are unaffected; plaza delta -0.005). `npm run check` and `git diff --check` green; `window.__errs` empty across all resumes; this slice's temp `__dbgT25` hook removed (other in-flight sessions' `__dbg*` hooks left untouched).
- Performance: zero per-frame cost - zone registration moved earlier, patch/ground vertex sampling happens once at world build exactly as before (same vertex counts; the sampler loop just sees the full zone list during the bake).

Remaining work:
- Steep-slope mid-cell residual (sampler smooth vs 5.8-unit linear mesh, worst ~0.9 on lake-rim cliffs / preset blend seams) is a separate, pre-existing resolution issue; if it ever reads badly in play, options are densifying the terrain grid locally or walking on `explorationRenderedTerrainHeight`.
- Lake/bog water discs are center-sampled single surfaces; their rims can meet sloped shores unevenly (waterline look, unchanged by this slice).

### T-028: Three-Axis Camera Look, Reticle Aiming, Over-The-Shoulder Framing

Primary owner: Gameplay Systems Agent (Game Director / Integrator session). Support hats: UI / UX (pointer-lock input, reticle, help text), Rendering / Performance (terrain clearance, no per-frame allocation).

Status: `[x] Done`

Scope shipped:
- Full mouse-look: `game.cameraPitch` driven by mouse Y under pointer lock (sensitivity 0.0022, invert-free), clamped to -1.05..0.61 rad on foot and -0.85..0.38 rad mounted (clamped at use, so dismounting restores the full range). Same gating as yaw (chat/dialog/pause/pointer-lock-drop freeze both). Pitch resets to the default -0.34 rad alongside every existing yaw reset (arena/dungeon enter+exit, resets).
- Camera rig: pitch orbits the player at the legacy-equivalent distance (8.18 on foot / 9.69 mounted); existing terrain clearance preserved and extended - the camera footprint is clamped >= ground + 0.75 and, when clamped, the look target lifts by the same amount so the requested view direction survives slopes.
- Over-the-shoulder framing: camera rig AND look target shift laterally to the player's right (`CAMERA_SHOULDER_X` 1.15, 1.45 mounted) so the character sits left of screen center with a clear sight line. Reticle raised to 38% viewport height for a natural eye-line. Single source of truth: `RETICLE_NDC_Y` (= 0.24) in main.js is authoritative - it sets the `.reticle` element's CSS `top` at startup (`top% = (1 - ndcY) * 50`) AND builds the aim ray, so the visual and the aim can never drift apart (the 38% in styles/app.css is a fallback that the JS overrides). User playtested and confirmed the framing/reticle/aim feel good.
- Aim integration (core deliverable): reticle convergence. At ranged attack start, `captureRangedAim()` raycasts from the camera through the reticle's actual screen point (analytic: enemy aim spheres + terrain-sampler march with bisection refine, flat y=0 floors in shared activities; no THREE.Raycaster) to a world aim point, then launches the projectile FROM the character's weapon (unchanged `localToWorld` muzzle offsets) TOWARD that point - renormalized, not the camera ray reused. Hits between camera and character are ignored (minT = camera-player distance - 1); degenerate aim points (behind/inside the player) fall back to muzzle-forward along the view ray. ALL ranged launches converge: ranger arrow/pierce/heartseeker and wizard lightning/frostbind. Arrows orient to their 3D velocity (YXZ order); descending projectiles expire on ground impact. No neutral band - every ranged shot, including flat ones, converges exactly on the reticle (the earlier resting-camera neutral band was removed at user request so projectiles always match the reticle).
- Replication (additive, no message-shape change): `serializePlayerState` carries `aimPitch` (the captured converged pitch, default 0). `applyRemoteAction` clamps it and feeds `spawnRemoteArrowVisual`/`spawnRemoteLightningVisual`, so remote clients render the same muzzle-origin elevated trajectory; older clients ignore the field and degrade to flat (yaw-only). Host hit approximation stays the existing horizontal yaw-cone (`pointInAttackCone`) - damage-neutral, tolerant of pitched shots.
- Help panel mouse-look line updated (vertical look + ranged aim, Q/E note).

Done evidence:
- In-browser per class, standing still: re-projecting each converged world target back to screen lands on the reticle point (NDC y 0.238-0.239 vs reticle 0.24) for ranger Quick Shot, Flaming Arrow, and Heartseeker, and wizard lightning and Frostbind Bolt - all five ranged launches use the muzzle-origin converged direction. Reticle element measured at 38.0% viewport height, horizontally centered.
- Trajectory regimes (Ranger): flat shot launches level from the bow; pitched-up shot velocity pitch == captured aim pitch (e.g. 0.572 rad); pitched-down shot converges on the terrain point and expires on ground impact; enemy-under-reticle shot converges on the enemy aim sphere.
- Over-the-shoulder: screenshots at default yaw and rotated 90 deg show the character left of center with a clear aim line over the right shoulder; offset rotates with yaw.
- Terrain clearance re-verified on Dragonspine-facing slopes (camera >= ground + 0.75 with lookLift); `npm run check` + `git diff --check` green; `window.__errs` empty across all test sessions. All temp `__dbg*` hooks for this slice removed (`__dbgCam`/`__dbgShoot`/`__dbgInfo`/`__dbgProject`/`__dbgLastAim`); other sessions' hooks left untouched.
- Performance: no per-frame allocation added (module-scoped scratch vectors); convergence raycast is analytic and runs once per ranged attack start, not per frame.

Settled tuning values: camera pitch default -0.34 rad, range -1.05..0.61 (foot) / -0.85..0.38 (mounted); aim pitch clamp -1.15..1.0; mouse-Y sensitivity 0.0022; shoulder offset 1.15 (foot) / 1.45 (mounted); orbit distance 8.18 (foot) / 9.69 (mounted); reticle RETICLE_NDC_Y 0.24 (= 38% viewport height).

Remaining work:
- Structure/tree occlusion (camera clipping through walls/canopies when orbiting) remains out of scope, as briefed - height/distance clamps only.
- Mounted shoulder offset (1.45) and mounted pitch clamps are first-pass tuned; revisit after a mounted combat playtest.
- Host-side cones stay 2D; if elevated targets (roost dragons) ever need remote-shot damage parity, carry the full 3D direction into host hit checks as a follow-up.

### T-022: Mount Expansion — Drake Hover, Brood Rebalance, Desert Mount

Primary owner: Game Director / Integrator session. Support hats: Rendering / Performance (mount models, hover/stride animation), World & Content (egg spread, desert quest placement), RPG Mechanics (difficulty/reward), Creative / Narrative (Saffa dialogue, inline pending canon-owner review), Multiplayer / Netcode (replication review), QA (browser smoke).

Status: `[x] Done` (code + local browser smoke; two-client playtest remains)

Scope shipped:
- Drake hover locomotion: new `locomotion` field on the mount contract ("hover"/"stride"/default gallop) drives shared helpers `mountRideMotion` (lift/bob for mount body + rider seat), `animateMountLimbs` (tucked legs + speed lean for hover, opposed leg swing + neck peck for stride, classic four-beat otherwise), and `mountSaddleLift`. Drake legs reworked tucked (bent shin, curled talons), wings widened (0.74 scale membranes), `hoverLift` 0.85 above the terrain sampler, group rotation order YXZ for the speed lean. Wingbeat is a constant-rate, constant-amplitude flap on the wall clock (user direction: wings always carry the hover; never speed-driven), and the hover bob is a slow low-amplitude drift (sin 1.1 Hz-ish * 0.025) so the drake is the smoothest mount. Local and remote mounts share the same animation path (`updateHorseAnimation` / `updateHorseModelLocalAnimation` both route through the helpers).
- Skyhatched Brood rebalance: 5 eggs (was 3) spread across the wider Dragonspine roost/peaks via `randomPointInBiome` with separation filtering (terrain-conform, collision-checked placements); quest copy/dialogue updated to five; reward 80 -> 90 XP. Quest id `skyDrake` preserved. Mid-quest saves reconcile via the existing clamp in `applySavedExplorationProgress` (progress N of 3 becomes N of 5; items respawn, nothing bricks; completed players keep the drake).
- Dune Courser (third mount, desert): chosen over a giant sand-beetle and a horned dune elk — a tall flightless strider bird fits Amber Dunes' practical, lived-in herding/well-rider canon, has a clearly distinct silhouette (two legs, long neck, plume tail) and adds a third locomotion flavor ("stride": springy two-beat bounce + neck peck) vs gallop and hover. Procedural model from shared cached geometry + three new cheap material variants (courserFeather/Plume/Skin). Quest "The Well-Road Courser" (`duneCourser`, giver Saffa at an oasis-edge courser camp in the desert village area): recover 5 waterskin caches spread along the dune line, 85 XP + mount. Dialogue inline per the briarStalkers/skyDrake pattern with a review note for the Creative/Narrative canon owner (`src/content/dialogue.js` untouched). Reward wiring: `courserUnlocked` + `activeMountId` in progression, normalized in `normalizeProgression`; M-cycling, god-mode test mounts (T-015), Help permanent-rewards rows, quest color/map hint (`questColor`, `questLocationHint`, `questMapAreas` desert band) all extended.
- Mount scale pass (user feedback): all mounts ~30% larger so the ~2.3u rider reads as carried (horse 1.30, drake 1.26, courser 1.32 group scale) with per-model `seatHeight` (1.65/1.6/1.72) replacing the hardcoded 1.2 rider seat locally and remotely; mounted collision radii, dismount step-off (1.45 -> 1.85), and mount reach (`mountDistance` 2.8/3.0 -> 3.2/3.4) updated to match. Tack details are group children so they scale with the model. Camera untouched (framing verified acceptable in smoke).
- Mount naming sweep (user feedback): new `activeMountDisplayName()` helper routes the R ride/dismount prompt and the mounted banner through `mountDisplayNames`; kit/status label already dynamic; static Help text stays generic/quest-specific ("your active mount"; Pell/Rowan horse-quest copy intentionally still says horse).
- Follow tuning pass (user feedback, "mounts follow too close"): per-mount follow gaps in `createHorse` scaled with body size — horse follow 7.0 / min 4.6 / mount reach 7.6 (tacked 6.4 / 4.2 / 7.0), drake 7.4 / 4.9 / 8.0, courser 7.8 / 5.2 / 8.4. Settle band widened to ~2.4-2.6 so the mount idles in range instead of micro-adjusting; `mountDistance` now exceeds `followDistance` so the resting mount always sits inside R-mount reach, and `nearestHorse()` defaults its prompt range to the mount's own reach. `updateHorse` now reads follow/min from the entity fields (hardcoded tack overrides removed — `applyMountTackToHorse` already encodes them).
- Courser neck rebuild (user bug report, visible seam): the two neck cylinders used positive `rotation.x` (tops leaning backward) while their offsets marched forward, opening a ~0.24u gap between segments. Re-chained with negative tilts so each joint tucks inside its neighbor (base buried in breast, upper tucked in lower's top, neck top inside the head sphere); head/beak/crest/eyes re-anchored to the new column.
- Replication: `serializePlayerState` mountId sanitization extended to "courser" on receipt; `upsertRemotePlayer` rebuilds remote mount models on mountId change; remote rider seat uses `seatHeight` + `mountSaddleLift`. Hover/stride audio: "hover" surface (wing-wash) for drake replaces hoofbeats, local + remote.

Done evidence:
- `npm run check` + `git diff --check` green; no linter errors; `window.__smokeErrors` empty across smoke sessions.
- Browser smoke (local god mode, resumed knight->ranger save): mount/dismount + M-cycle through all three mounts; drake hovers with tucked legs, constant wingbeat, calm drift, no leg gait (screenshots smoke2-drake-*, smoke3-drake-*); courser strides with neck peck (smoke2/3-courser-*); horse gait unchanged (smoke3-horse-mounted); scaled mounts read as carrying the rider, hooves/feet grounded when dismounted (smoke3-horse-dismounted); prompts/banners name the active mount ("Dismount Skyhatched Drake", "Mounted: Skyhatched Drake", "Ride Horse").
- Save compat: resumed save with `activeMountId: "courser"` restores the courser; old saves normalize `courserUnlocked` false; completed `duneCourser` quests backfill the unlock.
- Incident note: a parallel workstream clobbered the shared mount-animation helpers mid-task (calls survived, definitions lost -> ReferenceError froze the loop on mount). Restored and re-verified; if you edit `updateHorseAnimation` / `updateHorseModelLocalAnimation`, keep the `mountRideMotion`/`animateMountLimbs`/`mountSaddleLift` block beside `animateMountWings`.

Performance note: one new procedural model (courser) from shared cached primitives, 3 new MeshStandardMaterial variants with existing detail-texture styles, zero new lights/particles/per-frame allocations; mount animation helpers are branch-only math on existing per-frame paths.

Remaining work:
- Two-client smoke (remote hover/stride animation + scaled remote mounts reasoned through in code, not yet run live).
- Courser non-speed perk niche (currently speed 11.0, between horse and drake) flagged as an open tuning decision.
- Creative/Narrative canon owner to review Saffa's inline dialogue and optionally migrate it into `src/content/dialogue.js`.
- Mounted camera framing for the larger mounts is acceptable in smoke; revisit only if the camera workstream's shoulder-offset changes interact badly.

### T-029: Bellwater Lake Removal + Entrance Waterfall

Primary owner: World & Content Agent. Review hats: Rendering / Performance (procedural visuals, no lights, no particles), QA / Playtest (browser before/after, collision, dungeon entry).

Status: `[~] Active`

Removed:
- The shore lake beside the Bellwater Underworks entrance (the first `lakeSpecs` entry in `setupExplorationWorld`, local ~(58-68, 76-85), rx 17 / rz 10 - the largest lake in the world, and it hugged the POI apron/road). Removing the spec removes everything driven by it: pre-bake flat zone, water disc + 14 shore rocks (`addExplorationLake`), and the `game.exploration.lakes` entry (player/horse water clamp, road lake detour, minimap ellipse, herb "lake shores" map area; herb shore spawns now distribute over the remaining 5 lakes).
- `BELLWATER_UNDERWORKS_SHORE_LAKE` constant: `bellwaterUnderworksPlacement()` now uses the identical literal coordinates (x 72, z 102.2, approach x 93.5), so the POI flat zone, road spur, and dungeon return point are unchanged.

Added (Underworks drainage, at the facade's right flank):
- A grated stone culvert (rubble/darkStone boxes + 3 iron bars), a narrow two-sheet waterfall (cloned `materials.water` boxes), a foam pad, and a small terrain-conforming puddle (water disc, epsilon above ground, no collider, no flat zone, walk-through). One POI rubble spot moved (3.4,-1.9 -> 5.6,-3.2) to clear the feature and frame the puddle.
- Animation: `updateBellwaterDrainage()` in the exploration tick - waterfall sheets stretch from a fixed top so only the base churns, foam pulses scale/opacity. ~6 sine evaluations per frame, no particles, no lights, no per-frame allocation; reference nulled in `clearExplorationWorld`.

Done evidence:
- Before/after browser screenshots at the per-session seed: lake beside the facade before; clean ground, sane road, no crater after; culvert/waterfall/puddle visible at the entrance from gameplay distance.
- Walk test: puddle does not block, facade colliders still do; scout dialog opens; Enter Underworks works; ring-out returns the player at the grate beside the new drainage.
- `npm run check`, `git diff --check` green; `window.__errs` empty across resumes; temp teleport hook removed.

Remaining work:
- Sound agent follow-up: optional faint water-trickle ambience at the grate.
- Dialogue check: only generic "cold lakes" herb-quest lines reference lakes (still valid with 5 lakes); no Bellwater-specific lake line exists in `src/content/dialogue.js`, nothing to flag.

### T-031: Wizard Model Redesign (Slimmer Robe, Traveling Battle-Caster)

Primary owner: Rendering / Performance Agent. Consult hats: Creative / Narrative (class identity), Gameplay Systems (animation contract). (Briefed as "T-029" then drafted as "T-030"; both numbers were already taken by the Bellwater and quest-collectible slices, so this shipped as T-031.)

Status: `[~] Active` (user playtested the final model and accepted it - recommend `[x] Done`; Game Director to confirm.)

User complaint: the wizard's robe skirt was far too wide (bell-tent silhouette, old hem ~2.04 world units across at 1.02 bottom radius). Redesigned `createWizard` and `createRemoteWizardDetails` toward the friendly-NPC/horse quality bar: lived-in practical fantasy, readable layered silhouette at third-person distance. User confirmed the slimmer robe + redesign look good.

Design rationale ("traveling battle-caster"), final shipped numbers:
- Hem diameter more than halved: robe skirt is now a real taper (`robeUpper` 0.36->0.46, `robeLower` 0.44->0.53) plus a 0.54->0.58 weighted hem band, vs the old 0.68/0.9 + 0.94/1.02 bell. The hem band sits at y=0.4 (raised from the old y=0.12 ground ring) and the skirt was shortened so the jointed boots/shins read beneath it while walking and riding.
- Front slit implied by two hanging robe panels flanking the legs plus a longer riding-coat back panel - replaces the old hem "fold" boxes.
- Practical magic kit at the waist: dark-leather belt with gold buckle, two pouches, a scroll case across the back, and a satchel strap across the chest (replaces the wide gold sash band).
- Layered shoulder mantle (tapered cylinder + trim edge + clasp) replaces the 1.16-wide flat shoulder slab; cape narrowed 0.92->0.72.
- Hat weathered: drooping asymmetric brim (0.3->0.5 taper, slight x/z tilt), stronger crown lean, bent tip kept; gold band + star emblem kept for class read.
- Staff hand (right) got a leather grip wrap; rune trim strip + two gold studs down the chest, no neon.

Contract preserved (call sites grepped before editing): `player.body` (robeUpper, cloned material for hurt emissive), `staffPivot` rest pose (0.64, 1.02, -0.08 / 0.08, 0, -0.16 - hardcoded in `updateWizardCastAnimation`/`resetWizardCastPose` and the remote cast mirror), `leftArm`/`rightArm` shoulder pivots (+-0.58, 1.69), `leftLeg`/`rightLeg` hip pivots (+-0.22, 0.5), `castGlow` rest (-0.52, 1.05, -0.18), `burstRing`, `hitFlash`, remote return object incl. `weaponPivot`/`nameTagY` 3.36. Frostbind/lightning launch offsets (`localToWorld(0.55, 1.55, -0.72)`) left unchanged because the staff pivot and hands did not move - confirmed in-browser that bolts still leave the staff head (sampled projectile spawn sat at the staff tip).

Done evidence:
- In-browser (god mode, third-person gameplay distance): idle, walk, lightning cast (bolt at staff tip), arcane burst (ring at feet), Frostbind, mounted on horse and Skyhatched Drake (legs astride, no robe clipping); `window.__errs` empty; `npm run check` + `git diff --check` green.
- User playtested the final model and confirmed it looks good; no further changes requested.
- Remote variant mirrors the redesign with palette materials (robe/hat/trim/cape preserved per-player).
- Performance: cached primitives only (`makeBox`/`makeCylinder`/`makeSphere`), net +7 small meshes per wizard, removes 3 fold boxes and 1 sash cylinder; no new lights, particles, or textures (reuses `robe-cloth`/`hat-cloth`/leather material set).
- No debug hooks added by this slice (grepped `__dbg` in the wizard regions; the camera agent's `__dbg*` hooks were used read-only for staging and left untouched).

### T-030: Themed Quest Collectibles

Primary owner: Rendering / Performance Agent. Support hats: World & Content (biome fit, gameplay-distance readability), Creative / Narrative (models match quest copy). (Briefed as "T-028" but that number was already taken by the camera slice.)

Status: `[~] Active`

Problem: every collectible quest pickup shared one generic stem-and-orb model with a color tint. `createQuestItem` now dispatches to a per-quest-type procedural model builder (`questItemModelBuilders`); signature, options (`groundOffset`, `ringRadius`, `pickupRadius`, `requiresMounted`, `oneShot`), pickup behavior, quest logic, ids, and counts are untouched. Unknown quest ids fall back to the original generic sprout.

Per-quest models (each keeps the spinning quest-color glow ring, hover/bob, pulse, and the single per-item point light from the old model):
- `herbs` (Greenfire Remedies, Mira): leafy five-cone sprig with glowing pale-green bloom and buds - "greenfire grows beside the cold lakes".
- `horse` (Hooves for the Long Road, Rowan): leather-tied sheaf of wild-oat stalks with sun-gold glowing seed heads - "gather wild oats".
- `roadwardenTack` (Shoes for the Long Road, Pell): posted waymark - wood post, slate cap, fingerboard, glowing route diamond; keeps the large 0.36 ride-through ring.
- `bogRelics` (Relics Under Reed, Noll): moss-grown verdigris shrine bell on a stone plinth, glow spilling from the mouth - "shrine bells... still glowing".
- `cityWrits` (The Beacon Writs, Marshal Vale): sealed parchment writ leaning on a stone plaque, glowing wax seal.
- `citySanctuary` (Sanctuary Lamps, Sister Edda): gilt church lantern with pale glass and a cyan votive flame core.
- `skyDrake` (The Skyhatched Brood, Brunna): pale drake egg (cached stretched-sphere geometry) in a dark-stone wind-shadow cradle with teal glow speckles; whole shell breathes with the pulse. Spawn placement code in `addMountainRoost` untouched (mounts agent's lane - eggs were generic-shaped, themed purely via the dispatcher).
- `duneCourser` (The Well-Road Courser, Saffa): lashed pair of dark-leather waterskins with a glowing pale stopper.
- No collectible pickups exist for Briarfall (`briarStalkers` is a hunt quest) or Crownring (`crownringTrial` is an arena quest); nothing to theme there.

Performance:
- All primitives go through the cached-geometry helpers (`makeBox`/`makeCylinder`/`makeCone`/`makeSphere` + two new cached entries: `quest-egg` stretched sphere, `torus` ring per radius - the ring geometry was previously rebuilt per item).
- Glow materials are now pooled per quest color (`questItemGlowMaterial`, 8 total) instead of 2 `questGlow` clones per item (~40 clones before). One new shared material (`questBellBronzeMaterial`); everything else reuses the module `materials` object. No textures, no new lights (the per-item PointLight predates this slice and is unchanged, intensity-driven by distance as before).
- Item yaw variety derives from position (no extra draw on the shared seeded random, so world layout is byte-identical).

Done evidence:
- In-browser at the per-session seed (god mode): screenshots at gameplay distance of greenfire sprig (lakeshore), bog bell (Mistfen), beacon writ + waystone plaza (Crownford), sanctuary lamp (church district), drake egg (Dragonspine shelf), waymark (road fork), oat sheaf (meadow), waterskin cache (Amber Dunes). Collected one greenfire herb: tracker ticked 1/6, impact burst + sfx fired. `window.__errs` empty throughout; temp `__dbgTeleport`/`__dbgActivateQuest`/`__dbgQuestItems` hooks removed (other sessions' `__dbg*` hooks left untouched).
- `npm run check`, `git diff --check` green.

Remaining work:
- Optional: per-type pickup impact colors already follow `questColor`; a per-type pickup sfx variation could be a sound-agent follow-up.

Primary owner: UI / UX Agent

Support: Gameplay Systems Agent, Release Agent

Status: `[x] Done`

Done evidence:
- New journey and Continue work offline. Host a room and Join a room retain four-digit sessions. The Crownring shortcut enters the same exploration world and preserves its progress.

## Phase 2: Crownford And Crownring

Primary owner: World & Content Agent

Support: Creative / Narrative Agent, Rendering / Performance Agent

Status: `[~] Active`

Done evidence:
- `addCrownfordCity()` and `addCrownringCity()` create Crownford, Crownring, walls, houses, castle/church/stable elements, city NPCs, and city quest items.
- `crownfordInfirmaryPosition()` and arena defeat recovery are implemented.
- Steward Bryn opens the Crownring activity from world dialogue.

Remaining work:
- Resolve the design mismatch between "Marshal Rowan Vale starts the arena" and the current implementation where Steward Bryn is the Crownring service NPC.
- Add a more explicit in-world yield bell/steward/gate object if keyboard-only `Y` yield feels too abstract.

Task checklist:
- [x] Replace or evolve the current arena-city concept into Crownford.
- [x] Add a city layout that reads as a place first, not just an arena launcher.
- [x] Include castle ward, church/infirmary, stable yard, market/guild hints, houses, walls, and the Crownring at the outer edge.
- [~] Add Marshal Rowan Vale near the Crownring entrance.
- [x] Add an infirmary recovery point beside the church or arena barracks.
- [~] Add a yield bell or steward object inside the arena.
- [x] Add Crownford to discovery/progression without breaking the village discovery quest edge cases.

Creative constraints:
- Crownford should feel civic, old, and disciplined: pale stone, timber upper floors, tiled roofs, banners, fountains/gardens, and broad streets.
- The Crownring is important but not the center of the world.
- Crownford quests should send the player back into the wilds.

Acceptance:
- Crownford is discoverable in Exploration.
- The city has readable districts and collision on major structures.
- Marshal Rowan Vale can be found without relying on UI text walls.
- The Crownring and yield interaction are visible from normal camera distance.

## Phase 2B: Roads And World Decor

Primary owner: World & Content Agent

Support: Rendering / Performance Agent, QA / Playtest Agent

Status: `[x] Done`

Done evidence:
- Roads use deduped junction patches, stronger winding rules, lake detours, and deterministic roadside supply/decor stops at forks, gates, biome thresholds, villages, and Crownring/Crownford entries.
- Large trees, rocks, structures, and decor now use exploration colliders/spatial checks.

Follow-up tasks should be opened as new POI/world-decor tickets rather than keeping this first pass open.

Task checklist:
- [x] Keep the Exploration road network continuous, aligned to settlement entrances, and clear of major lakes.
- [x] Avoid overly straight wilderness roads with bends, forks, landmark turns, terrain-aware detours, and worn edges.
- [x] Let formal places be formal while wilderness/village/biome paths feel natural.
- [x] Keep later tree, rock, and clutter placement off the main roads.
- [x] Expand deterministic low-poly decor around villages, Crownford, and biome landmarks.
- [x] Add carts, buckets, brooms, barrels, crates, benches, lantern posts, market clutter, training props, and biome-specific props.
- [x] Use mostly static meshes and glow materials; reserve real lights for a small bounded list.
- [x] Add colliders only for large decor such as carts, stalls, lamp posts, racks, and piles.

Acceptance:
- Roads read as a connected travel network rather than disconnected patches.
- Wilderness roads and trails feel natural and thematic, not like ruler-straight debug geometry.
- Village and city road entries line up with gates, wells, streets, and doors.
- Decor improves lived-in readability without blocking NPCs, quest items, or main travel routes.
- Crownford decor feels civic and disciplined, while biome decor matches local architecture and threats.

## Phase 2B-R: Roadwarden Tack Slice

Status: `[x] Done`

Done evidence:
- Quartermaster Pell offers "Shoes for the Long Road" after the horse unlock only.
- Four mounted road waymarks grant the personal `roadwarden_tack` reward.

Task checklist:
- [x] The quest does not require Crownring arena completion.
- [x] The reward remains local progression while online player state carries mount tack for remote rendering.
- [x] No currency, shop, timed race, or inventory screen is introduced.

## Phase 2C: Terrain Elevation And Landforms

Primary owner: World & Content Agent

Support: Rendering / Performance Agent, Gameplay Systems Agent, QA / Playtest Agent

Status: `[x] Done`

Done evidence:
- Exploration uses rolling terrain, stronger wilderness ridges/escarpments/valleys, Dragonspine/biome landform variation, terrain-aware camera height, and flat/blended pads for the house spawn, roads, villages, Crownford, Crownring, lakes, and biome landmarks.
- `explorationTerrainHeight()` is now the shared sampler for ground placement and camera anchoring.

Future terrain work should be opened as separate biome/POI tickets.

Task checklist:
- [x] Add broad rolling hills to meadow and wilderness areas without making basic traversal tedious.
- [x] Give Dragonspine Peaks real mountain massing: foothills, ridges, passes, roost shelves, and readable silhouettes.
- [x] Keep roads believable by letting them bend around slopes, climb through passes, and avoid steep terrain where possible.
- [x] Preserve flat enough areas around Crownford, Crownring, villages, house spawn, quest items, lakes, and arena activity spaces.
- [x] Add terrain-aware placement rules so trees, rocks, mobs, NPCs, and decor sit cleanly on or above the ground.
- [x] Review camera height, horse riding, projectile aim, collision, and quest markers after elevation is introduced.

Acceptance:
- The world no longer reads as a mostly flat board.
- Mountain and hill shapes support biome identity and navigation rather than creating visual clutter.
- Roads remain readable and traversable.
- Players, mounts, enemies, NPCs, structures, herbs, and quest markers do not float or sink.
- Performance remains stable in Crownford, Crownring, and mountain traversal.

## Phase 3: Arena Activity System

Primary owner: Gameplay Systems Agent

Support: Multiplayer / Netcode Agent, UI / UX Agent

Status: `[~] Active`

Done evidence:
- `game.exploration.arenaActivity` exists and Crownring waves start from world dialogue without resetting Exploration.
- Arena actors are tagged/cleaned by activity id.
- Defeat returns the player to the infirmary and yield returns them to Exploration.
- Crownring wave XP and the first Crownring quest are implemented.
- The bell screen now offers sigils, optional Blood oaths and retirement. Each hero saves their best wave. Base XP survives defeat. The bonus is paid on retirement between waves.

Remaining work:
- Consider additional arena ranks beyond the saved wave record.

See `defaultArenaActivity()` for the current state and `serializeArenaActivityState()` for shared fields.

Task checklist:
- [x] Add a scoped arena activity state under `game.exploration`.
- [x] Start arena waves through Steward Bryn or a solo shortcut.
- [x] Do not call `resetGame()` to start arena waves.
- [x] Teleport participants into the Crownring, dismount players, and park horses outside.
- [x] Spawn arena waves from Crownring gates.
- [x] Tag arena enemies, projectiles, fireballs, effects, and potions with `activityType: "arena"` and `activityId`.
- [x] Make arena cleanup remove only matching activity actors.
- [x] Keep roaming Exploration mobs, quests, mounts, saves, and NPCs intact.
- [x] Offer retirement and optional Blood oaths at each bell. Offer sigils every five waves.
- [x] Add mid-wave yield behavior with reduced current-wave reward.
- [x] On arena defeat, stop the activity, clear arena actors, restore the player at the infirmary, and continue Exploration.

Rewards:
- [x] Wave clear XP is awarded once per eligible participant.
- [x] Crownring uses shared wave-clear XP rather than individual mid-wave kill payouts.
- [x] Dragon encounters recur every fourth wave.
- [x] Dying or yielding mid-wave does not claim the current wave clear bonus.
- [x] Save `bestWave` for each hero.

Acceptance:
- Starting arena waves does not reset the Exploration world.
- Dying in arena never opens the game-over flow.
- Leaving arena never closes the online room.
- Arena actors do not mingle with normal Exploration completion logic.
- Wizard-dropped potions in arena are shared like other online potions.

## Phase 4: Host-Authoritative Online Arena

Primary owner: Multiplayer / Netcode Agent

Support: Gameplay Systems Agent, QA / Playtest Agent

Status: `[~] Active`

Done evidence:
- Host snapshots include `arenaActivity`, enemies, fireballs, and potions.
- Joiners apply host world snapshots and render remote enemies/fireballs/potions.
- Arena start, leave, defeat, reward, potion pickup, and wizard potion drop messages exist.
- Room phase labels now ride host messages/world snapshots, remembered room codes and stable local member ids survive refresh, and late joiners are queued outside the Crownring until an intermission admits them.

Remaining work:
- Run/record a two-client host/join smoke test for Crownring waves.
- Decide if `arenaState` remains folded into world snapshots or becomes a separate message.

Task checklist:
- [x] Host owns arena activity phase, wave number, enemy spawning, enemy health/death, shared drops, fireballs, reward events, and end transitions.
- [x] Joiners send intents/requests only.
- [x] Add message kind `arenaStartRequest`.
- [x] Add message kind `arenaLeaveRequest`.
- [x] Add message kind `arenaDefeated`.
- [x] Add message kind or equivalent for `arenaState`.
- [x] Add message kind `arenaReward`.
- [x] Include arena activity state in host world snapshots or an equivalent single source of truth message.
- [x] Late joiners spawn at Crownford/infirmary as spectators or pending participants, then join at the next intermission.
- [x] If a joiner leaves mid-arena, remove that player from participants and continue if others remain.
- [x] If host closes/leaves, current room-close behavior wins. No host migration in this pass.

Acceptance:
- Two desktop clients see the same arena enemies, projectiles, fireballs, effects, and potions.
- Host can start arena; joiner can request arena start through the NPC.
- Late joiners do not break an active arena.
- Room close/leave behavior remains predictable.

## Phase 5: Model Scale And Proportion Cleanup

Primary owner: Rendering / Performance Agent

Support: World & Content Agent, QA / Playtest Agent

Status: `[~] Active`

Done evidence:
- Friendly NPCs, quest marker height, door sizes, village house scale, city wall height, Crownring houses, dragons, and spider footprint have a first normalization pass against the player scale anchor.
- Remote enemy/player snapshots carry scale/radius data for shared visuals.
- Village/city roof eaves were raised, the city church roof was rebuilt along the nave axis, and dragon horn/scale tuning was adjusted.

Remaining work:
- T-034 completed screenshot and geometry QA for heroes, NPCs, all nine enemy types (including dragon horns), and seven house/stable styles. Check the larger landmark buildings, church, towers, and city walls against the player scale anchor before closing the whole phase.

Scale targets:
- Player body reads as roughly `2.2-2.4` world units tall. Plume/hat may reach about `3.0`.
- Friendly NPCs are adult-scale, with head/hood around `2.05-2.25` and quest marker above `2.6`.
- Barbarians are near-player scale and broad, with horns angled outward/up.
- Dragons should feel dangerous, with wingspan around `6-7.5` and body length around `4.5-5.5`.
- Spiders are man-sized giants: low and wide, carapace top around `1.1-1.3`, leg span around `2.5-3.0`.
- Doors should be at least `1.75` units high; eaves should clear player head.

Task checklist:
- [~] Fix any remaining roof inversion and horn orientation issues.
- [x] Normalize friendly NPC proportions and quest marker height.
- [x] Increase village/city house scales where doors and walls look too small.
- [x] Update structure colliders after model scale changes.
- [x] Resize dragons and spiders, then update radius, health bar height, hover height, and attack ranges.
- [x] Verify remote player and enemy scale snapshots still match host state.

Acceptance:
- NPCs no longer look child-sized beside the player.
- Houses look habitable by the player/NPC scale.
- Dragons read larger and more threatening from the default camera.
- Spiders remain giant/man-sized, not tiny pests.
- Collision still feels fair around trees, rocks, houses, and city structures.

## Phase 5B: Texture And Material Pass

Primary owner: Rendering / Performance Agent

Support: World & Content Agent, Sound Design / Audio Agent, QA / Playtest Agent

Status: `[~] Active`

Done evidence:
- Shared low-cost `CanvasTexture` detail covers stone, city wall, slate/roof tile, timber, plaster/adobe, cloth banners, roads, thatch, desert sand, and Crownring arena sand without adding external assets.

Shipped slice: grassland cottages + friendly NPC model detail (owner: Cursor agent, worktree branch `feat/grassland-houses-npc-detail`)
- Grassland/meadow houses rebuilt in `src/main.js`. `addExplorationHouse`'s default (meadow) branch now delegates to a new `addMeadowHouse()` that adds: a stone foundation course, half-timbered plaster walls (corner posts, sill/top plate, mid rails, diagonal braces in dark timber over the plaster infill), a true pitched/gabled roof (overhanging eaves + filled gable ends via a new cached `makeGable()` helper + a ridge beam), a capped stone chimney, a framed plank door with stone threshold + handle, framed/shuttered windows with cross mullions + sills + flower planters (front pair + one side window), and per-variant footprint variety (front porch awning OR a side lean-to woodshed with stacked logs). Four shared style presets (`meadowHouseStyles`) mix cream/ochre/sage/rose plaster with thatch / red-tile / slate roofs. Footprint (5.2 x 4.6) and the `scale*3.4` structure collider are unchanged, so collision and the village well/decor layout are untouched. Mountain/desert/swamp/briar houses are NOT touched (the new build is gated to the meadow branch only).
- Friendly NPCs (`createFriendlyNpc`, used by ALL quest-givers/villagers incl. Marshal Rowan Vale, Steward Bryn, Quartermaster Pell, roost-keeper Brunna, Sister Edda, city/biome villagers) raised to the player/horse quality bar: hip-pivoted legs with boots, shoulder-pivoted sleeved arms with cuffs + hands, a tapered torso with flared tunic hem, belt + buckle + yoke, a head with eyes/brows/nose/ears, and per-NPC hair (short/long/bun/bald) + optional beard + optional hood or brimmed hat. Appearance is deterministic per `name+biome` (`npcAppearance`) drawing from shared palettes (garment-by-biome, skin tone, hair color, trim, leg leather, body girth), so a crowd reads as individuals without per-NPC textures. The animation/API contract is preserved exactly: returned `group`, `leftLeg`/`rightLeg` (walk swing via `rotation.x`), `leftArm`/`rightArm` (heal gesture via `rotation.z`), `questMarker` at y 2.16, `name`/`questId`/`home`/`target`/`homeRadius`/`walkTime`/`healCooldown`/`biome`/`friendly`, plus a new `head` field. `serviceType` and the quest-marker visibility logic set by callers still work. Existing biome accessories (desert scarf, city gold collar, swamp reed-wrap + satchel, briar moss-wrap + wood token) are retained and repositioned to the new body.
- Procedural textures only (per `docs/ASSET_POLICY.md`): added cheap `skin` and `linen` styles to `createMaterialDetailTexture`; new shared materials reuse the existing plaster/wood/thatch/roof/stone/leather/hide styles at 256x256. All cottage + NPC palette materials are module-level singletons reused across every instance, and all primitive geometry stays in the shared `cachedPrimitiveGeometry` cache (NPC girth varies via a frame x/z scale, not new geometry; the new `gable` geometry is cached by dimension). Performance note: with only ~10 grassland houses (2 meadow villages x 5) and ~30-40 NPCs total, mesh count per instance roughly doubled but draw calls reuse shared materials/geometry; no per-instance textures or extra lights were added. Verified with `npm run check` (green) + `git diff --check` clean + in-browser smoke (new session -> Exploration spawn): cottage, gables, chimney, planters, and individualized NPCs render with no console errors and the "E Talk" interaction prompt still aligns with NPC positions.
- COORDINATION NOTE for lore/world agents: `addExplorationVillage`, `addExplorationHouse`, and `createFriendlyNpc` signatures/return shapes are unchanged; the only additive return field is `npc.head`. Mountain/desert/swamp/briar house builders and `addVillageDecor`/`addBiomeVillageProp` are untouched.

Remaining work:
- Add a focused character/enemy readability pass only where it helps at third-person camera distance.
- Track any future external assets under `docs/ASSET_POLICY.md`.
- Screenshot QA pass for the meadow village houses and biome NPC variants from travel distance.

Policy:
- Follow `docs/ASSET_POLICY.md`.
- Prefer procedural or generated stylized textures first.
- Use external free textures only when the license is clear and the visual gain is worth the asset cost.
- CC0 sources are preferred. Mixed-license libraries require per-asset checks.

Task checklist:
- [x] Add a focused Crownford material pass after scale/proportion cleanup.
- [x] Prioritize stone, roof tile, timber, banners, roads, arena sand, church/castle accents, and shield/cape detail.
- [~] Add character/enemy texture details only where they improve recognition from the default third-person camera.
- [x] Track any committed external asset source, license, and attribution requirement. No external texture assets are currently committed.
- [x] Keep texture sizes small and reuse atlases/materials where practical.

Acceptance:
- Textures improve readability without pushing the game toward photorealism.
- Firebase load remains quick.
- Crownford and arena waves remain smooth.
- Every external asset has documented licensing.

## New Class: Ranger

Primary owner: Gameplay Systems Agent (Cursor agent)

Support: RPG Mechanics / Economy Agent, Rendering / Performance Agent, Multiplayer / Netcode Agent

Status: `[x] Done` (playtest/balance follow-up below)

Class identity (approved direction):
- Knight: melee tank. Top health plus guard, shield block/bash, holds the line in coop.
- Wizard: AoE caster and support. Homing lightning, arcane burst, drops potions the whole room shares.
- Ranger: precision skirmisher. Fast straight-flying Quick Shots (skill shots, cheaper and quicker than lightning but no homing), a Tumble Roll instead of a block, and a level-3 Flaming Arrow that punches through a line of enemies. Mid health, fast-regenerating small Focus pool, no heals, no block: strongest at range and mobility, weakest when swarmed in melee.

Balance numbers as shipped (tuning knobs in `src/content/rpg.js`):
- Health 68 +5/level (knight 78 +6, wizard 62 +5). Focus 64 +6/level, regen ~18/s (reuses the mana fields/meter; HUD label says "Focus").
- Quick Shot: focus-powered straight arrow (LMB/Space). Lightning stays the heavier homing option.
- Flaming Arrow (level 3, J/MMB; internal id `pierce`): focus-powered ember arrow that damages everything along a narrow corridor; the projectile pierces (per-enemy hit set, no consume).
- Tumble Roll (RMB/K): 22 focus, 0.95s cooldown, stronger impulse toward movement input (falls back to facing).

Done evidence (shipped by Cursor agent):
- `src/content/rpg.js`: ranger weapon defs (Ash Bow default, Crownring Recurve sidegrade), combat tuning, focus costs, ability unlocks (arrow/roll at 1, pierce at 3), display names.
- `index.html`: Ranger character card. `styles/app.css`: ranger HUD tint (green).
- `src/main.js`: `characterKey()` helper replaces all binary knight/wizard idioms; progression defaults + save normalization cover ranger; `progressionStatsFor` ranger branch; `createRanger` local model (hood, mantle, cloak, quiver with arrows, recurve bow with string) and `createRemoteRangerDetails` palette variant; Quick Shot/Flaming Arrow projectiles share the player-projectile pipeline (no homing, Flaming Arrow keeps the internal `pierce` id and uses a hit-set); roll/Flaming Arrow host-side remote handling in `applyRemoteAction*`; HUD icons/labels/ready-states, roster + resume labels; `arrow`/`flamingArrow`/`roll` procedural SFX; touch buttons mapped (block slot = roll, potion slot = Flaming Arrow).
- Ranger readability tuning (Codex, user request): Tumble Roll impulse increased from 13.5 to 16.5 with a 0.38s active window, while cost/cooldown stay unchanged. The level-3 `pierce` ability is now presented as Flaming Arrow across labels, help, touch aria text, and HUD iconography; local/remote projectiles get a warm fire head, ember impact, and lightweight launch/impact audio without changing the online action id.
- Model polish pass (user request): new `leather` and `metal` procedural texture styles in `createMaterialDetailTexture`; texture maps added to steel/iron/blue/wizardRobe/wizardHat/leather/darkLeather plus ranger cloak/hood/jerkin materials; knight gained tassets, wizard a sash pouch. Local and remote models share the same material upgrades. Follows `docs/ASSET_POLICY.md` (procedural CanvasTexture only).

Remaining follow-up:
- Playtest pass on ranger numbers vs Crownring waves (arrow DPS vs wizard at range, pierce value vs burst, roll cost vs knight block) and remote-ranger PvP cone tuning in legacy waves mode.
- Ranger has no Crownring quest-reward kit hook yet; the Recurve is defined but only obtainable via the same trial claim if added to `grantRpgRewardForQuest` in a future slice.

## New Class: Sentinel

Primary owner: Game Director / Integrator (Cursor agent)

Support profiles applied: RPG Mechanics / Economy, Creative / Narrative, Gameplay Systems, Rendering / Performance, UI / UX, Multiplayer / Netcode, Sound

Status: `[x] Done` (implementation complete; playtest/balance follow-up below)

Design decision (candidates considered, one chosen):
- Candidate A - Sentinel (halberd wall-guard, sustained melee damage + crowd control): CHOSEN. Fills the real gap in the trio - nothing does melee damage-dealing or melee disruption (the knight tanks, the others shoot). Mechanically cheapest and safest: every ability reuses the existing instant melee-cone/radius pipeline (no new projectile or actor types), so host authority is preserved by construction. Lore fit is direct: Crownford's civic order and wall-watch are established canon, and a polearm reads at low-poly silhouette range.
- Candidate B - Friar (non-healing support with banner/chant buffs): rejected. Buff auras would need new replicated timed state on every player (new message fields), and "support that does not heal" overlaps the wizard's room-share potion identity anyway.
- Candidate C - Houndmaster (summon-light skirmisher with a hound): rejected. A persistent companion actor must live in the host snapshot, pathfind, and survive activity scoping - the highest-risk netcode footprint of the three for the least roster clarity.

Class identity:
- Sentinel: halberd-armed wall-guard of the civic watch. Sustained melee damage and crowd control - long-reach pokes, shoves, a spinning clear, a hook that drags a target out of formation, and a charging skewer. Strong where the knight is weak (damage, control), weak where the knight is strong (no block, no dodge, mid-speed); strong where the ranged classes are weak (melee), weak where they are strong (zero ranged options).
- Resource: Vigor (reuses the mana fields like Focus/Magica; HUD label "Vigor", steel blue-gray meter via `#hud.sentinel-mode`). Slow regen is the brake on the control loop.

Balance numbers as shipped (tuning in `src/content/rpg.js`):
- Health 68 +5/level (between knight 78 +6 and ranger 54 +4). Vigor 58 +5/level, regen 10.5 +0.4/level (slowest resource in the game). Move 6.25 (knight 5.8, ranger 6.9).
- Thrust (LMB/Space, lvl 1): free, narrow cone (dot 0.82) at range 3.6 - longest melee reach in the game - 24+1d6, light knockback, 0.6s cooldown.
- Haft Shove (RMB/K, lvl 1): 16 vigor, short wide cone (2.4, dot 0.2), 8+1d4 + 0.35s stun + strong push (7.5). The sentinel's "block substitute" is making space, not negating damage.
- Moulinet (J/MMB, lvl 3): 26 vigor, full 360-degree sweep radius 3.0, 18+1d6, small radial knockback, 1.15s cooldown.
- Billhook Pull (F, lvl 5): 22 vigor, 7s cd, single target in a narrow lane up to 7.5 - 8+1d4, 0.7s stun, drags the target toward the sentinel (pull 6.5).
- Skewer Charge (C, lvl 8): 34 vigor, 8s cd, forward lunge impulse + corridor hit (range 6.0, dot 0.6), 34+1d9, knockback.
- Kits: Ironshod Halberd (default, balanced) and Crownring Partisan sidegrade (+4 thrust dmg, reach 3.9, +6 HP / shove costs 20, 0.97x speed), granted without auto-equip by the Crownring trial claim. `crownford_drill` perk reduces shove cost to 12 (from cityWrits claim), `briarfall_pathcraft` reduces moulinet to 21 (briarStalkers claim).

Done evidence (shipped by Cursor agent):
- `src/content/rpg.js`: both weapon defs + tuning, all `thrust*`/`shove*`/`moulinet*`/`hook*`/`skewer*` combat tuning keys, vigor costs, `abilityUnlockLevels` (thrust/shove 1, moulinet 3, hook 5, skewer 8), `abilityDisplayNames`, `defaultWeaponByCharacter.sentinel`, perk hooks on `crownford_drill` and `briarfall_pathcraft`.
- `src/content/help.js`: `helpClassGuide.sentinel` (tagline + 5 abilities), tuning labels for every new key, kit source labels. The data-driven Help lists pick the rest up from rpg.js (verified: class guide, kit list, unlock levels all render from data).
- `index.html`: Sentinel character card (kettle-helm + halberd SVG glyph). `styles/app.css`: `#hud.sentinel-mode` steel blue-gray meter + crest tint.
- `src/main.js`: `characterKey()` accepts sentinel; progression defaults + `normalizeProgression` backfill (existing knight/wizard/ranger saves load untouched, sentinel added additively); `progressionStatsFor` branch; `createSentinel` local model (kettle helm with brim/band/crest, breastplate over a slate coat, civic surcoat stripe, pauldrons, jointed hip/shoulder limbs) and `createRemoteSentinelDetails` palette variant; `buildSentinelWeapon` in the `buildWeaponModel` factory (halberd: spike/axe blade/back hook; partisan: broad point/gold lugs/tassel); all five abilities through the attack-kind pipeline (`thrust`/`shove`/`moulinet`/`hook`/`skewer` hit-frames in `updatePlayer`, perform functions mirroring the knight's host-authority pattern); `updateSentinelPolearmAnimation`/`resetSentinelPose` choreography (upright rest pose, leveled jabs, full-turn moulinet with slash-arc ring); input dispatch (J/MMB third slot, F utility, C payoff, touch buttons relabeled); replication - `sendOnlineAction` for all five, `applyRemoteAction` SFX/poses, `triggerRemoteActionPose` + `updateRemoteActionPose` sentinel branches, `applyRemoteActionToEnemies` host handling for all five (including single-target hook pull), `applyRemoteActionToPlayer` ranges/damages; HUD icons for all five slots with lock/ready/active/cooldown states wired into the F/C cooldown sweeps; roster/resume labels via `characterDisplayName`; five procedural SFX (`thrust`, `shove`, `moulinet`, `hook`, `skewer`); G kit cycling works unchanged (data-driven via `equipmentDefs`).
- Concurrency: built while the Ability HUD/animations and Potion crafting workstreams were editing the same `src/main.js` regions; integrated with their shipped patterns (abilityCooldownMarkup F/C sweeps, per-kind animation choreography, `benchDialog` input guard) rather than duplicating, re-reading each region before edit.
- Reconciled with the ability theme/description audit agent: the `startUtilityAbility` sentinel branch they landed matches this design exactly (hookVigorCost/hookCooldown from tuning, 0.55s swing, `hook` SFX/action id) - verified single branch, no duplicate. Billhook Pull decision: stays SINGLE-TARGET (nearest enemy in the narrow lane), as designed here and as `performSentinelHook` implements - a multi-target lane pull would stack enemies into Moulinet for free AoE and complicate the host-side pull replication. The stale "hooks a lane of enemies" note in `helpClassGuide` was corrected to single-target; the new data-driven `abilityDescriptions.hook` in rpg.js already followed the code and needed no change.

Remaining follow-up (flagged for playtest):
- Numbers pass vs Crownring waves: thrust DPS vs knight slash sustain, moulinet clear value vs wizard burst, whether 10.5 vigor regen starves the kit at low levels, hook pull strength vs dread-tier enemy mass.
- Real two-client smoke of the five actions (replication reasoned through in code; not yet exercised over the wire).
- Touch layout only relabels the three existing buttons (F/C utility/payoff stay desktop-only, same as the other classes).

## RPG Mechanics Backlog

Primary owner: RPG Mechanics / Economy Agent

Support: Gameplay Systems Agent, Creative / Narrative Agent, UI / UX Agent, Multiplayer / Netcode Agent

Status: `[~] Active`

Done evidence:
- Levels, XP, lower starting stats, level-based ability unlocks, equipment definitions, perks, Roadwarden Tack, and quest reward hooks exist.

Shipped slice: Crownring sidegrade weapon kits (owner: Cursor agent / RPG Mechanics, reviewer: Gameplay Systems)
- `knight_crownring_maul` and `wizard_stormcall_rod` are defined in `src/content/rpg.js` as sidegrades, not upgrades: the maul trades reach and guard sustain for damage and knockback; the rod trades mana cost and homing for heavier lightning and burst.
- Acquisition: the Crownring trial quest claim unlocks both kits without auto-equip, so switching stays a player choice.
- `G` cycles the equipped weapon among unlocked kits during exploration, with banner + kit HUD feedback. Persistence reuses `equipment.weapon`/`unlockedEquipment`; multiplayer reuses the existing `weaponId` in player state, so no new messages or storage.
- Balance note: maul/rod tuning values live in `src/content/rpg.js` and should be revisited after a Crownring playtest.
- Balance pass (user feedback): baseline wizard lightning nerfed in `defaultCombatTuning` — `lightningDamageMin` 31 -> 28 and `lightningTurnRate` 0.85 -> 0.7, so homing is more forgiving than auto-tracking and DPS sits closer to the ranger's arrow. Cost stays 42 mana. Stormcall Rod still reads as the low-homing/heavy-hit sidegrade at 0.55 turn rate.

Shipped slice: enemy tiers + class kit expansion to 5 abilities (owner: Cursor agent)
- Distance-based exploration enemy tiers in `src/main.js` (`applyEnemyTier`, hooked into `seedExplorationEnemy`): tier 1 near the homestead spawn, tier 2 "veteran" past 34% of the map radius (1.45x HP, 1.4x damage, 1.12x speed, amber HP bar, +8% scale, 1.6x XP), tier 3 "dread" past 62% (2.1x HP, 1.85x damage, 1.22x speed, red HP bar, +16% scale, 2.4x XP). Tier replicates to joiners via the enemy snapshot `tier` field. Baseline enemy contact damage was also raised ~15-20% (barbarian 20/38, spider 19, wisp 18, dragon fireball base 26).
- Ranger DPS reined in after playtest feedback: arrow 18+1d6 at 16 focus, 0.55s cooldown; pierce cooldown 1.1s; focus regen 13.5 +0.5/level.
- Every class now has 5 abilities. Two shared keybind slots: F = utility (level 5-6), C = payoff (level 7-9). All tuning in `src/content/rpg.js` (`resolve*`, `sweep*`, `frostbind*`, `stormcrown*`, `parting*`, `heartseeker*`), all replicate via the existing single-action broadcast:
  - Knight: Warden's Resolve (F, lvl 5: 4s of 35% damage reduction + guard regen while blocking, 16s cd) and Sweeping Cut (C, lvl 8: 24 guard, 150-degree cone, 22+1d6, 0.45s stun + shove, 6s cd).
  - Wizard: Frostbind Bolt (F, lvl 6: 36 mana, straight piercing bolt, 12+1d4, 1.5s stun corridor, 5s cd) and Crown of Storms (C, lvl 9: 56 mana, radius 5.2 nuke, 36+1d8, 0.6s stun + knockback, 9s cd).
  - Ranger: Parting Shot (F, lvl 5: 24 focus, point-blank cone 14+1d4 with heavy shove + backward spring, 5s cd) and Heartseeker (C, lvl 7: 40 focus, 0.7s draw, single arrow 48+2d6, 4s cd).
- Help panel: `helpClassGuide` and the controls list now include the F/C slots (the ability names/levels flow in automatically from `rpg.js`).
- Design rationale captured by the creative-design pass: each class got one defensive/utility tool and one offensive payoff; the level 1-3 kit stays the bread and butter.

Shipped slice: visible kit identity + sword tip geometry fix (owner: Cursor agent)
- Every weapon kit now has a distinct held model, built procedurally by a shared factory in `src/main.js` (`buildWeaponModel` -> `buildKnightWeapon` / `buildWizardWeapon` / `buildRangerWeapon`). Local models, remote player models, and kit swaps all use it:
  - Knight: Arming Sword (classic), Roadwarden Blade (longer slim blade, blue fuller), Crownring Maul (haft + banded iron head), Briarfall Hookblade (short blade with a hook, green fittings).
  - Wizard: Oak Staff (classic), Wayfinder Focus (pale staff, double gold rings, warm light), Briar Focus (thorned staff with a green wisp orb), Stormcall Rod (short iron rod, storm orb + spikes).
  - Ranger: Ash Bow (classic), Crownring Recurve (dark thicker limbs, gold tips), Briarstring Bow (green limbs, rope string, thorn studs).
- Swapping with G rebuilds the local mesh (`refreshLocalWeaponModel`, called from `cycleEquippedWeapon` and auto-equip quest rewards). Remote players swap via the existing `weaponId` in the replicated state (`upsertRemotePlayer` rebuilds `remote.weaponPivot` when it changes); no new message types.
- Kit stat identity: each non-starter kit carries 1-2 small sidegrade stat modifiers in `src/content/rpg.js` via new tuning keys `kitHealthBonus`, `kitGuardBonus`, `kitManaBonus`, `kitManaRegenMul`, `kitMoveSpeedMul` (defaults in `defaultCombatTuning`). Applied in `progressionStatsFor`/`applyProgressionStats`; move speed multiplier is cached on `player.kitMoveSpeedMul` and skipped while mounted. Numbers are deliberately small (6-10 flat resource, 1.07-1.08x regen, 0.96-1.04x speed).
- UI: the lower-left kit panel got a second muted line with the kit's `summary` tag string (e.g. "+dmg +HP / -reach -speed") and a hover tooltip listing the kit's exact tuning overrides vs base values. Panel is now hoverable (combat mouse input is on `window`, so it does not eat clicks); still hidden sub-720px. The Help panel kit list shows the same summary tags.
- Geometry fix: the knight sword `bladeTip` cone was both inverted (apex pointed at the hilt) and mis-rotated 45 degrees off-axis, reading as a floating diamond. `buildSwordTip` now spins the 4-sided cone about its own axis first (`rotation.y = PI/4`), points the apex forward (`rotation.x = -PI/2`), sizes the base to the blade cross-section (radius = halfWidth * sqrt2), and joins flush at the blade end z. Same fix applied to the arrow projectile head, which had the same inversion.

Shipped slice: wizard/ranger health nerf + minimap allies + Help audit (owner: Cursor agent)
- Balance: wizard base health cut from 62 +5/level to 48 +4/level, ranger from 68 +5/level to 54 +4/level in `progressionStatsFor` (`src/main.js`). Knight unchanged at 78 +6/level. Kit `kitHealthBonus` and exploration health boons still stack on top, so Crownring Maul / Briar Focus remain meaningful picks. Rationale: both ranged classes were too durable for their damage output after the earlier DPS nerfs.
- Minimap: the dynamic blit pass in `updateQuestMap` now draws one palette-tinted dot (the remote's `remotePalette(id).glow` color, dark outline) per connected remote player, skipping non-playing remotes and clamping far-away allies to the map rim. Cheap per-frame cost: a couple of arcs every 0.16s tick.
- Help panel audit vs tonight's shipped state: added a minimap paragraph (terrain/quests/compass/ally dots), "lightly built/armored" warnings to the wizard and ranger taglines, an expanded Weapon Kits paragraph covering visible weapon swaps + stat sidegrades + the hover tooltip, and a new "Dangers Of The Valley" section explaining the enemy tier system (white prowler / amber veteran 1.6x XP / red dread 2.4x XP, tougher farther from the homestead). Class ability lists and kit summaries were already data-driven and correct.
- Help panel progression audit (Codex, user-requested): Help now includes a "Leveling And Upgrades" section with XP thresholds and per-class stat growth, expands every weapon kit row with exact tuning/stat overrides from `equipmentDefs`, and adds "Perks And Permanent Buffs" with every shipped perk plus all permanent quest boons, horse/tack rewards, field/full potion rewards, and Crownring/Briarfall/Roadwarden kit sources. Keep future progression rewards reflected in this section when adding new quest reward hooks.
- Multiplayer readability slice (Codex, user-requested): remote player name tags now render a compact health bar and current/max HP in the same hovering billboard. The bar updates from synced player state, host-side predicted enemy/player damage, and host-approved shared potion pickups.

Shipped slice: Beacon Writs world bug fixes (owner: Cursor agent)
- North waystone unblocked: the wayfinder map table in `addWayfinderBeacon` moved from (x, z-5.9) to the east flank (x+5.8, z-3.8) and its collider shrank 2.8 -> 1.35, so the path to the north `cityWrits` pickup at (x, z-7.6) is clear. Verified in-browser: walked straight from the plaza edge to the north waystone.
- Ground conforming: the beacon plaza/cross/dais/shaft/beacon, all four waystones + feet, the map table, `addCityPavement` paving, and Crownring's court/ring/sand/pennant posts/stands now use `explorationGroundLocalY` instead of hardcoded Y, so cobble and carved stones sit on the rendered terrain.
- Root cause of the castle-yard hover: `addCrownfordCity`/`addCrownringCity` registered runtime `registerExplorationFlatZone`s AFTER the terrain mesh was baked, desyncing ground queries from the rendered mesh (conformed props floated). Removed both duplicates - the preset landmark zones at (12,132) r53 and (158,48) r46 in `setupExplorationFlatZones` fully cover both city footprints incl. spawn randomization (verified: max offset + city radius < flat radius). Do NOT re-add runtime flat zones after the bake at world build; villages/lakes still do this (smaller strength/deltas) and could get the same treatment later.
- `createQuestItem` accepts a `groundOffset` option (default 0.12); `cityWrits` sigils use 0.22 so the bloom sits above the plaza cobble top (~ground+0.0775).
- Verified in-browser at Crownford: plaza + waystones grounded and visible, north arm walkable, castle-yard slab and paving flush with terrain. Crownring pieces conform with the same pattern.

Shipped slice: horse model polish + Skyhatched Drake mount quest + M mount cycling (owner: Cursor agent)
- Horse model rework in `createHorseModel` (`src/main.js`), same API/animation contract (`group`, `body`, `legs[]`, `tail`, `saddle`, `tackDetails`, `walkTime`): rounded cylinder barrel with shaped chest/hindquarters, tapered neck with boxier head/muzzle/jaw/blaze/nostrils, crest mane segments + forelock, arched tail root + falling skirt, and jointed legs (upper, knee, dark cannon "sock", fetlock, cylindrical hoof). New procedural detail styles in `createMaterialDetailTexture`: `hide` (dappled patches + short brush strokes, applied to `horseCoat`/`horseMane`/`horseSock`) and `scales` (overlapping arc rows). `saddle` now uses the leather detail map. Local mount, remote ally mounts, and Roadwarden tack visuals all share the rework.
- New quest `skyDrake` ("The Skyhatched Brood", giver Brunna): a roost-keeper NPC and three teal egg pickups spawn around the Dragonspine roost in `addMountainRoost` (eggs placed inside the spire ring radius so colliders can't trap them). Collect 3 warm drake eggs -> reward unlocks the Skyhatched Drake mount (`drakeUnlocked` + `activeMountId` in `progression.exploration`), 80 XP. Quest colors/hints/map area wired (`questColor`, `questLocationHint`, `questMapAreas` -> mountain biome). Dialogue is inline in the quest def per the `briarStalkers` pattern - LORE/DIALOGUE AGENT: please review Brunna's voice lines and migrate/extend into `questDialoguePacks` + voice sheets if desired (Hearthfolk, Dragonspine Peaks, wind-and-rock pragmatic register; no new factions introduced).
- Drake mount: `createDrakeMountModel` reuses the dragon look (drakeScale/drakeBelly materials, `makeWing` membranes folded along the flanks, spine spikes, talon feet, saddle + girth straps) in the horse contract, so all riding plumbing (follow AI, mount/dismount on R, camera, footstep audio) is untouched. Wings flutter with speed via `animateMountWings` (local + remote). Drake rides marginally faster: `mountedMoveSpeed()` 11.6 vs horse 10.4 / tacked 11.2, same handling.
- M cycles owned mounts during exploration (not in dialogue/menus; M was unbound before): swaps the live mount in place (preserves position/yaw/mounted state via `rebuildActiveMount`), banner "Mount: Skyhatched Drake", persists `activeMountId`, replicates immediately. Single-mount owners get a "No other mount to switch to" banner.
- Replication: `serializePlayerState` now carries `mountId` (sanitized to horse/drake on receipt); `upsertRemotePlayer` rebuilds the remote mount model when a teammate swaps. Persistence: `drakeUnlocked`/`activeMountId` normalized in `normalizeProgression`; `captureExplorationProgress` no longer back-fills `horseUnlocked` while a drake is the live mount; spawn-on-load handles drake-only saves.
- Help panel: controls list updated (R text generalized, new M row). NOTE: the in-flight Codex Help expansion (`helpPermanentRewardItems`, kit tuning rows) was uncommitted foreign work, so the quest-rewards list does NOT yet mention the Skyhatched Brood - whoever owns that block should add: "The Skyhatched Brood: Skyhatched Drake mount, slightly faster than a horse, and XP."
- Verified: `npm run check` green; user playtested live - quest completes, drake is granted and rides, M swaps mounts.

Shipped slice: difficulty tuning pass + pause-menu Active Effects panel (owner: Cursor agent)
- Difficulty pass (user: "still too easy", explicitly no enemy-count increases). All changes are tuning values in `src/main.js`:
  - Tier bands moved inward in `applyEnemyTier`: veteran now starts at 25% of the map radius (was 34%), dread at 50% (was 62%). Tier damage multipliers now COMPOSE with any base `damageMul` (`(enemy.damageMul || 1) * 1.4/1.85`) instead of overwriting it.
  - Awareness radii on seeded exploration enemies (in the world-build `seedExplorationEnemy` calls): barbarians 11+0-7 -> 14+0-8, spiders 10+0-5 -> 13+0-6, dragons 18+0-7 -> 21+0-8, wisps 12+0-5 -> 15+0-6, briarbeasts 11+0-6 -> 14+0-7.
  - Lock-on: chase-drop ranges widened — humanoid 1.65x -> 2.0x awareness, spider 1.55x -> 1.9x, wisp 1.7x -> 2.0x, dragon 1.75x -> 2.1x.
  - Post-attack cooldowns shortened: humanoid heavy 1.2+0-0.7 -> 0.95+0-0.55, slash 0.72+0-0.55 -> 0.55+0-0.45; spider lunge 1.05+0-0.75 -> 0.8+0-0.6; wisp pulse 1.35+0-0.9 -> 1.05+0-0.7; dragon fire 1.8+0-1.3 -> 1.4+0-1.0.
  - Fewer freebies: exploration kill-drop chance 0.3/0.24/0.2 -> 0.2 (humanoid) / 0.16 (wisp) / 0.13 (spider); small-potion heal 18 -> 14. Open-world dragon potion drop is no longer guaranteed (60% chance); arena dragons still always drop (wave sustain), but at 14 heal.
  - Arena wave scaling: barbarian HP 70+12/wave -> 70+16/wave, dragon 92+14/wave -> 92+19/wave; per-wave speed growth 0.035 (cap 0.4/0.44) -> 0.05 (cap 0.55/0.6); both now gain a wave damage multiplier (barbarian 1+0.045/wave cap 1.65, dragon 1+0.04/wave cap 1.6). Arena intermission 6.0s -> 4.5s.
  - Knight sanity check: a blocked veteran heavy still chunks guard (52 base guard damage x 1.4+), so guard breaks fast under tier pressure; Warden's Resolve remains a 4s window, not a permanent buff. Wizard 48HP / ranger 54HP means unblocked dread heavies are near-lethal — intended.
- Active Effects panel (user request): the pause menu now shows a compact lower-left `.buffs-panel` (`#buffsPanel` in `index.html`) listing: timed buffs with remaining seconds (Warden's Resolve damage reduction), the equipped kit's sidegrade summary tag (skipped for "Balanced" starter kits), exploration boon totals (+HP/+guard/+magica), potion-cooldown training, perk names, and the active mount bonus while mounted. Built by `activeEffectEntries()`/`updateActiveBuffsPanel()` in `src/main.js`, refreshed only from `updateSessionMenu` when the pause phase opens (no per-frame cost), hidden when empty, on other menu phases, and sub-720px (same pattern as the kit/minimap panels). It sits opposite the bottom-right room roster, so no collision.

Shipped slice: two creatures per biome + biome distance attackers (owner: Codex agent, branch `codex/biome-creature-roster`)
- Goal: every wilderness biome now has two distinct hostile creatures, at least one of which engages from range with a replicated projectile. All four new creatures match the recently reworked horse model quality (jointed/animated parts, layered silhouette, shared procedural `createMaterialDetailTexture` maps — no new texture style was needed; reused cloth/leather/scales/hide/metal). All changes are in `src/main.js`; no external assets (follows `docs/ASSET_POLICY.md`).
- Shared projectile pipeline: `createFireballVisual`/`serializeFireballState` now carry a `variant` field (`fire` | `arrow` | `venom` | `hex`) plus a per-variant impact color/sfx. `arrow` is a non-glowing shaft oriented to its velocity; `venom`/`hex` are colored orbs (hex adds a ring). A new `launchEnemyOrb(enemy, config)` helper reuses the exact host-authoritative, MQTT-replicated fire-orb path the drake uses, so all new distance attacks sync in co-op. `updateFireballs`/`updateRemoteWorldActors` were made variant-safe (guard `shell`/`core`, orient arrows).
- MEADOW — **Bandit Archer** (`banditArcher`, ranged): hooded leather road-raider that kites at ~9.5u and looses straight arrows. Tuning: arrow speed 20, turnRate 0 (straight), life 1.7, 16 dmg / 22 guard (x damageMul x tier), draw 0.92s, cadence 1.6-2.5s, fire window 3.2-16u. HP 50 +8/wave, speed ~2.55. Brawler (`barbarian`) kept.
- DESERT — **Sand Viper** (`sandViper`, ranged): low slithering serpent that rears and spits a slightly-homing venom orb. Tuning: orb speed 11, turnRate 0.5, life 2.8, 18 dmg / 24 guard, telegraph 0.86s, cadence 1.3-2.1s, fire window 2.6-14u, kite ~8u. HP 44 +7/wave, speed ~2.95. Spider kept.
- MOUNTAIN — **Bonewarden** (`bonewarden`, close): reanimated bone soldier with a notched falchion; reuses the humanoid melee state machine (slash/heavy via `beginEnemyAttack`/`updateEnemyAttack`). HP 72 +12/wave (tanky), speed ~2.0, damageMul 1.05. Drake kept.
- SWAMP — wisp distance attack: the existing `wisp` gained a `hex` ranged state that launches a homing teal hex orb (variant `hex`, speed 8.5, turnRate 1.1, life 3.4, 16 dmg / 24 guard) at 4.2-16u; the close pulse is retained for <2.7u. **DESIGN DECISION (flagged):** the user only explicitly requested the wisp's distance attack for swamp. To satisfy the "two creatures per biome" goal I also added a second, close-range swamp creature, the **Bog Lurker** (`bogLurker`): a hunched mossy mire beast with grasping clawed arms, reusing the humanoid melee state machine. HP 78 +12/wave, speed ~1.95, damageMul 1.1. This swamp close-range addition is the one creature beyond the literal wisp-only request — revert just the Bog Lurker seeding/model if a swamp second-creature is unwanted.
- Counts kept roughly flat by converting existing spawns (the user said overall count is good): meadow 34 -> 22 barbarian + 12 archer; desert 13 -> 8 spider + 5 viper; swamp 11 -> 6 wisp + 5 bog lurker; mountain 5 -> 3 drake + 4 bonewarden (the only net change, +2, since mountain was very sparse and bonewardens are low-threat melee).
- Quests/rewards: new creatures advance only the general `raiders` "Defeat roaming threats" quest (like the barbarian); the biome hunt quests (`spiders` 5, `dragons` 2, `wisps` 4) intentionally still require their named creature and remain completable (8 spiders / 3 drakes / 6 wisps still spawn). XP: archer 14, viper 13, bonewarden 16, bog lurker 15 (x tier `xpMul`). All scale via `applyEnemyTier`.
- Registered at every dispatch/switch point: `createX` factories + model builders, `modelScale`, `updateExplorationEnemies` dispatch, `createEnemyFromSnapshot`, `updateRemoteWorldActors` (animation + telegraph states `draw`/`spit`/`hex`), `serializeEnemyState`/`applyEnemySnapshot` (generic, already type-driven), `damageEnemy` impact color/pos, `explorationRewardForEnemy`, `getEnemyAimPosition`, `playEnemyStateSound`.
- Coordination note for Codex/Cursor/Claude: this slice is confined to `src/main.js` (one materials block, the fireball pipeline, four model+factory blocks before `createBarbarian`, the new behavior fns before `updateExplorationNpcs`, the wisp-hex hook, and the seeding loops). It does not touch `index.html`, `styles/app.css`, `src/content/rpg.js`, or `src/content/dialogue.js`, so it should not collide with the name/health-bar, help-panel, or creature-variant-rework branches.
- Performance note: new creatures reuse shared materials (a handful of cloned `MeshStandard`/`MeshBasic` mats) and the existing pooled `game.fireballs`/`game.enemies` arrays and per-enemy detail/separation gating; no new per-frame scans, lights (the wisp keeps its one existing PointLight), or network message kinds. Projectile count is bounded by enemy cadence as before.
- Verification: `npm run check` (node --check on all three JS files) green; no linter errors. In-browser/two-client smoke still TODO.

Remaining work:
- Playtest the new difficulty numbers, especially wizard/ranger survival in veteran bands that now start at 25% radius.
- Playtest kit balance (maul vs blade, rod vs focus) in Crownring waves, now including the new kit stat modifiers.
- Playtest wizard/ranger survivability after the health cut, especially against tier 2/3 packs and dragon fireballs.
- Two-client smoke test: remote weapon model swap when a teammate presses G mid-session, ally dots on the minimap, and the remote drake model after a teammate presses M.
- Playtest tier thresholds/multipliers and the six new abilities (especially Frostbind stun duration and Crown of Storms cost) against tier 2/3 packs.
- Decide and implement the first inventory boundary.
- Add temporary buffs/debuffs once UI and persistence surfaces are clear.

Purpose:
- Turn Ironhold from a set of activities into a satisfying RPG loop with meaningful choices, rewards, and character growth.

Candidate systems:
- [~] Equipment slots: weapon, offhand or focus, armor or robe, trinket, mount tack, consumables.
- [~] Weapon identities: sword, axe, mace, spear, staff, wand, spell focus, and future rare variants.
- [x] Passive perks: class-specific and general upgrades unlocked through levels, trainers, quests, arena rank, or biome discoveries.
- [ ] Buffs and debuffs: food, potions, shrine blessings, NPC blessings, arena boons, poison, burn, slow, guard break, storm charge.
- [ ] Inventory: lightweight stackable consumables/materials first, then equipment once UI and persistence are ready.
- [~] Loot sources: quests, POIs, arena milestones, chests, merchants, elite mobs, and future dungeons.
- [ ] Economy: small coin/material model only when there are clear sinks such as repairs, upgrades, shops, crafting, stables, or training.
- [~] Buildcraft: knight and wizard should have distinct choices without requiring complicated menus.

Design rules:
- A reward should usually give one of: more power, a new option, better survival, faster traversal, access to a place/activity, or world recognition.
- Avoid random loot spam until inventory and comparison UI exist.
- Prefer a small number of memorable items over many tiny stat sticks.
- Keep early leveling fast: one or two quests should noticeably improve the character.
- Do not add a new item type, currency, or upgrade material without a clear first use.
- Online rewards must be host-authoritative and safe from double-claiming.

Acceptance:
- Proposed mechanics include player benefit, acquisition source, UI implications, persistence needs, multiplayer authority, and tuning knobs.
- First versions are small enough to ship and playtest.
- RPG systems support Exploration and Crownford arena instead of turning into a separate menu game.

## Phase 6: UI, Audio, And QA Polish

Primary owner: UI / UX Agent

Support: Sound Design / Audio Agent, QA / Playtest Agent

Status: `[~] Active`

Done evidence:
- Desktop-first scope was explicit for this historical slice; T-035 reopens phones/tablets.
- Ability boxes show desktop key labels.
- Keyboard-first quest/dialogue controls exist.
- Procedural Web Audio covers player attacks, blocks, hits, potions, quest moments, level-ups, louder master mix, and light compression.
- In the current worktree, additional arena/dialogue cues cover Crownring open, wave entering, wave clear, every-third-wave milestone fanfare, yield, infirmary defeat, dialogue selection movement, and dialogue cancel/close.
- Current audio pass adds bounded biome/city/water/arena ambience, procedural background music, footsteps/hooves, enemy movement sounds, enemy attack tells, fireball launch/impact cues, and remote potion/impact sounds.
- T-003 covers current mixing rules, volume controls and bounded ambient layers.
- NPC dialogue audio should stay in the short console-style blip lane: quiet, synthetic, and readable as personality, not full speech.
- Minimap slice (Claude session): the map canvas moved out of the quest log into a fixed bottom-right circular minimap (`#minimapPanel` in `index.html`, `.minimap-panel`/`.minimap-canvas` in `styles/app.css`). It now shows the actual world — biome regions, lakes, the road network, discovered settlements (Crownford square, Crownring ring, village dots), a home marker — plus a N/E/S/W compass ring and a heading-rotated player arrow. Quest area overlays and the per-quest colors are unchanged. Visible while playing/paused in Exploration (including during Crownring activity), hidden on menu/landing and on sub-720px layouts so deferred touch controls stay unobstructed. Performance note: the static world layer renders once into an offscreen canvas keyed by seed/roads/villages/discovered-count; the 0.16s refresh only blits it and draws quest areas, the player arrow, and the compass. Verified in-browser: world render, arrow movement, pause/menu visibility transitions, no console errors.
- HUD readout slice (Claude session, user-requested): the KOs kill-count readout is removed entirely (`#koText` no longer exists; `game.kills` is still tracked internally). The XP readout in the top-right is now a progress bar toward the next level (`#xpFill` inside a `.meter`, same fill pattern as HP/Guard, exact numbers available via tooltip `title`) instead of a number. The Kit readout moved out of the top-right panel into a fixed lower-left `#kitReadout` panel (`.kit-panel` in `styles/app.css`); its element ids are unchanged so `kitReadout.hidden`/`kitText` logic in `src/main.js` still applies. Both the kit panel and minimap hide on sub-720px layouts to keep deferred touch controls unobstructed. COORDINATION NOTE for Codex and Cursor: `#koText` and `#xpText` are gone from `index.html` and `src/main.js` — do not reference them in new HUD work; use `#xpFill` (scaleX transform) for XP and the relocated `#kitReadout` for kit display. Verified in-browser with a fresh session: bar at 0/65 XP, kit panel lower-left, no console errors.
- Pause-menu Help slice (Claude session, user-requested): the pause menu now has a Help button that opens a scrollable "How Ironhold Works" panel (`#helpPanel`/`#helpBody`/`#helpButton`/`#helpBackButton` in `index.html`, `.help-card`/`.help-body`/`.help-key` in `styles/app.css`). Sections: The Game, Movement & Controls, Classes & Abilities, Weapon Kits, The Crownring Arena. The Classes and Kits sections are generated at open time from `abilityDisplayNames`/`abilityUnlockLevels`/`equipmentDefs`/`defaultWeaponByCharacter` in `src/content/rpg.js`, so new kits and unlock-level changes appear automatically (the just-added Briar kits already show). COORDINATION NOTE for Codex and Cursor: when adding kits or abilities, keep `equipmentDefs[*].name`/`.character` and the `abilityDisplayNames`/`abilityUnlockLevels` entries accurate — the Help panel reads them directly. Hand-written key bindings live in `helpClassGuide` and the controls list inside `buildHelpContent()` in `src/main.js`; update those if bindings change. Escape layering: Esc closes Help back to the pause card before resuming play; leaving the pause phase auto-closes Help. Verified in-browser: open/close via button and Esc, all five sections render, 11 kits listed across three classes, no console errors.

Remaining work:
- Confirm arena status belongs in quest tracker, wave pill, or both.

Task checklist:
- [x] Keep desktop controls first-class.
- [x] Handheld support was deferred for this slice; T-035 adds phone/tablet landscape play.
- [x] Add keyboard-first arena service dialogue: `E` interact/advance, `Up/Down` or `W/S` select, `Enter` choose, `Esc` or `Backspace` close.
- [~] Add contextual prompts: `E Talk`, `Hold E Leave Arena`, `Hold R Yield`, `Enter Select`.
- [~] During arena activity, temporarily show arena wave/status in the quest tracker area.
- [x] Keep ability boxes and desktop key labels visible.
- [x] Cover arena starts and results, crowd and town ambience, and menu cues.
- [x] Ensure audio hooks respect mute/volume settings.

Acceptance:
- Dialogue can be completed without mouse interaction.
- Escape closes the correct layer in dialogue, arena, pause, and normal exploration.
- Arena status is visible without hiding core health/resource information.
- Desktop SFX works after a user gesture and fails silently when muted or unsupported.

## Performance Stewardship

Performance does not need to become a separate decision-making agent yet, but it is a required review concern for every implementation slice.

Specialist owner: Rendering / Performance Agent

Status: `[~] Active`

Done evidence:
- First structural pass shipped. Exploration colliders now register into a spatial grid so player, horse, and procedural placement checks query nearby obstacles instead of scanning every tree, rock, structure, and decor item.

Remaining work:
- Add the internal performance overlay from task `T-008`.
- Record performance notes in every feature branch summary.

Feature owner duties:
- [ ] Call out expected performance impact before implementation.
- [~] Prefer pooled/reused objects for projectiles, particles, potions, markers, and short-lived effects.
- [x] Avoid adding per-frame scans over large arrays unless the list is bounded or spatially filtered.
- [~] Keep lights, shadow casters, particles, and animated props intentional in Crownford and the Crownring.
- [x] Keep texture count, resolution, and material variety intentional.
- [x] Keep multiplayer snapshots compact when adding arena activity state.
- [x] Preserve low-poly procedural style before adding geometry detail.

Review triggers:
- New city districts or many repeated structures.
- New enemies, arena waves, projectiles, particles, fireballs, or potion drops.
- More NPCs, quest markers, minimap markers, or interactables.
- Any additional shadow-casting lights, spatial audio voices, or retained network messages.
- Any new loop that runs every frame.

Acceptance:
- Feature branches include at least one performance note in their final summary.
- Crownford traversal remains smooth from the default camera.
- Active arena waves do not cause obvious frame drops compared with current exploration combat.
- Host snapshots stay small enough that two-player sessions remain responsive.

## Exploration Terrain Elevation

Primary owner: World Design Agent

Support: Rendering / Performance Agent, QA / Playtest Agent

Status: `[x] Done`

Done evidence:
- Superseded by Phase 2C. Exploration terrain uses a shared sampler for rolling meadow ground, raised Dragonspine mountain mass, dunes, swamp pockets, roads, flat pads, camera anchoring, props, NPCs, enemies, potions, horses, and remote player visuals.

Do not add new work here. Open future terrain requests under Phase 2C follow-up or `T-006` POI/world tasks.

Acceptance:
- Exploration starts from the menu with no console errors.
- The starter area, roads, props, NPCs, player, horse, potions, and enemies do not obviously float or sink.
- Mountain and biome regions read as terrain, not only decorative objects.
- Multiplayer visuals derive height deterministically from the shared world seed and `x/z` positions.
- Local desktop traversal remains smooth from the default camera.

## Verification Plan

- `node --check` on the module script.
- `git diff --check`.
- Browser smoke test on Firebase/local server with no console errors.
- Fresh session: start Exploration, reach the Crownring, talk to Steward Bryn, start arena waves.
- Leave between waves and confirm Exploration resumes.
- Yield mid-wave and confirm arena actors clear while session continues.
- Die in arena and confirm infirmary recovery.
- Host/join smoke: both players see same arena enemies, fireballs, effects, and wizard potions.
- Visual screenshots: starter house, Crownford street, Crownring, infirmary, NPC beside player, meadow village, desert spider, mountain dragon.
- Phone/tablet checks are active under T-035: landscape sizes, upright rotate/pause behavior, multi-touch, menus, dialogue, mounts, and online chat.
- Performance check during Crownford traversal and active arena waves.

## Implementation Policy

- Keep the feature branch approach.
- Avoid parallel code edits to `index.html` unless write scopes are very clear.
- Prefer a first implementation slice that makes local single-player Crownford arena work, then harden multiplayer.
- Preserve Firebase Hosting as the supported deployment target.
