# Ironhold

Ironhold is a browser-based fantasy action game with arena waves, online rooms, open-world exploration, quests, mounts, and procedural Three.js visuals.

Run `npm run serve` and open [Ironhold locally](http://127.0.0.1:8765/). Start a new journey or choose Crownring for a trial with saved progress. Retire between waves to bank bonus XP. Every five waves, keep your sigil or replace it. Tab or Journal opens your loadout. Use the Field Journal tabs to check skills and buffs, change mounts and attire, or call a familiar. M opens the map. Speaking to villagers adds quests. Follow directions to learn routes and visit places to unlock fast travel. Read a roadside sign to follow a route, or enter a house on foot to rest and print a map.

The valley now moves through daylight, golden dusk, moonlit nights, and morning over twelve minutes of play. Stars and fireflies emerge after dusk, and online players share the host's sky.

Scenery is spatially batched, shadows follow the player, and combat effects have bounded or explicitly released GPU resources. Press `-` during play for FPS, frame CPU time, draw calls, geometry buffers, and network counters. See [performance notes](docs/PERFORMANCE.md) for measurements and tuning limits.

Press a controller button to play. Use the left stick to move, the right stick to aim and the D-pad to navigate menus. Click the PlayStation touchpad for the Field Journal and press Create or Share for the map. Without a touchpad button, Create, Share or Xbox View opens the journal. Triangle or Y is the dedicated ride button. If the browser misidentifies your controller, change **Controller prompts** in the pause menu. **How to play → Controls** shows the current layout.

Phones and tablets use a left thumbstick, swipes on the world to look/aim, and labeled combat buttons. Hold the primary attack to repeat or hold Guard as a knight. Use the nearby interaction button to talk, read signs, enter houses, brew or ride. Tap the minimap to open the Map page in the Field Journal. Open Menu → Field journal for your loadout and quests. Camera and full screen are in Settings. Phone and tablet play supports landscape. Rotating upright pauses the game and shows a rotate prompt. Touch devices use a smaller rendering and shadow budget.

Choose Install on the title screen in supported browsers. On iPhone or iPad, use Safari’s Share → Add to Home Screen. Open the app online once to download the game for offline solo play and Crownring. Multiplayer requires a connection.

[Play Ironhold](https://ironhold-game.web.app/) or [open the Fable version](https://ironhold-game.web.app/fable). The new game imports an existing Fable save once. Progress and online rooms are separate after that.

Run `npm run firebase:serve` to preview both versions and `npm run firebase:deploy` to publish them together. The Hosting build needs Git history through `86ced42` to reproduce Fable. The old GitHub Pages URL redirects to Firebase.
