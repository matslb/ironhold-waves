# Ironhold Lore Bible And NPC Voice Guide

Owner: Creative / Narrative Agent.

This is the human-readable companion to `src/content/dialogue.js`, which holds the machine-readable canon. If the two disagree, fix the module — it is what the game and future AI systems actually consume. Canon changes require Creative / Narrative review before merging.

## How This Maps To The Roadmap

`docs/ROADMAP.md` section "AI-Assisted NPC Communication":

- **Phase 1, Scripted Canon** — shipped by `src/content/dialogue.js`: authored quest dialogue states for every quest, NPC voice sheets, this lore bible, tagged ambient barks, and deterministic fallback lines for every quest state.
- **Phase 2, Assisted Authoring** — supported, not yet in use: `buildLorePacket()` produces the only approved input bundle for drafting variant lines. Drafts must pass `validateAssistedLine()` and human review before being added to `questDialoguePacks` or `ambientBarks` as scripted content.
- **Phase 3, Bounded Generation** — scaffolded, not enabled: lore packets carry voice guide, public lore, quest state, allowed topics, and forbidden topics; `validateAssistedLine()` falls back deterministically; `logAssistedConversation()` records exchanges for review and promotion into authored canon. No live generation is wired into the game.

## World Canon

Ironhold is a low-poly, grounded-fantasy valley. Travel, weather, and danger are practical concerns, not spectacle. Magic exists but behaves like a trade skill.

- The valley's heart is open **meadow**: farmsteads, hearth-villages, lakes, and tree lines that hide raiders at dusk.
- **Old roads** connect the settlements. Carved waymarks and roadside supply stops keep travelers honest and alive.
- **Crownford** is a civic river-and-castle city — pale stone, timber upper floors, tiled roofs, broad disciplined streets. It runs on stone, bell, and writ rather than promise.
- The **Crownring** stands east of Crownford. Fighters may retire between waves and keep their bonus. The fallen wake in a churchyard outside the walls.
- The **dunes** northwest of the homestead hold buried cisterns and well-stones; man-sized dune spiders web the water paths shut.
- **Bellwater Underworks** lies northeast of Crownford. **Siltwell Cistern** lies southeast of Amber Dunes. **Rimehorn Sanctum** lies west of Dragonspine village. Each holds an altar and a sealed cache.
- **Merchants** sell kits, outfits, apparel, mount coats and armor for crowns. Track Tilda in East Meadow, Farid in Amber Dunes, Pippa in Crownford or Quartermaster Pell in Crownring under Map → Merchants.
- The **Dragonspine Peaks** rise in ridges and passes; dragons roost on the high shelves.
- **Mistfen** is a plank-road swamp where pale wisps drift against the wind to lure travelers off the boards. Old shrine bells glow in its sunken pools.
- Travelers fight as knights, wizards, rangers or sentinels. A good **horse** makes the valley small.

## Factions

| Faction | Identity |
| --- | --- |
| Hearthfolk | Village families: farmers, herders, herbalists, well-keepers. Safety means open roads and full cisterns. |
| Roadwardens | Riders, quartermasters, and waymark-keepers who keep the long roads passable. |
| Crownford Civic Order | Marshals, masons, and clerks who run Crownford by stone, bell, and writ. |
| Crownring Stewards | Arena keepers. They honor courage but respect the yield bell more than the purse. |
| Sanctuary of the Lamps | Church and infirmary folk. Lamps lit, beds ready, the defeated breathing. |

## Villager interactions

Lead with a task, its reward and the next action. Players can accept and track work immediately. A locked task points to its prerequisite. Local services let players mark destinations, gather herbs for a brew, call an owned mount or change kits. Party entry names the shared activity.

**Ask a question** offers short prompts and a local text field. Answers use the current task, available jobs and actual destinations. Questions stay out of saves and party chat. **World & Gear → People & services** remembers villagers met or tracked.

The full roster lives in [villagerLeads.js](../src/content/villagerLeads.js). [localHelp.js](../src/content/localHelp.js) contains the task and reward summaries. Keep these in sync with the live quest grants.

## Casting and delivery

Play the exchange as a traveller stopping beside someone at work. Let the first line give them a reason to help. On a return visit, give one practical clue. Let the reward line land while the player reads the receipt.

The [portraits](../src/systems/valleyFolk.js) guide the performances. The table gives each [Kokoro](ASSET_POLICY.md#dialogue-audio) preset and speed multiplier. The public voice sheets in [dialogue.js](../src/content/dialogue.js) supply motives and speech patterns.

| Quest giver | Voice | Direction |
| --- | --- | --- |
| Sella | `bf_emma` ×0.97 | Braids under a beret, map in hand. Bright, precise. A little delight when the traveller is ahead of her. |
| Mira | `af_heart` ×0.96 | Flowers and spectacles. Warm and brisk, as if examining a patient while she talks. |
| Torren | `am_eric` ×0.98 | Beard, cap and ledger. Count the carts under his breath, then look up to name the price. |
| Rowan | `am_fenrir` ×0.98 | Broad hat, tack in hand. Low, even and patient. Leave the mare time to sniff the oats. |
| Amara | `af_sarah` ×0.99 | Veil and flask. Save breath in the heat. A full bucket is cause for quiet celebration. |
| Saffa | `af_aoede` ×0.97 | Riding veil and tack. Keep a loose, rolling rhythm. Smile when she mentions her fastest courser. |
| Kael | `am_onyx` ×0.95 | Fur cap, heavy beard. A low lookout’s call with a clean pause before each warning. |
| Brunna | `af_kore` ×0.92 | Fur and braids, egg tucked close. Start softly. Let the excitement build from the first tap to the race. |
| Mirel | `af_nicole` ×1.13 | Hood and lantern. A close whisper on the planks. Give the words “lantern” and “wisp” space. |
| Noll | `bm_daniel` ×0.93 | Grey beard and a bell. Wry, weathered, unexpectedly tender when the bells come back. |
| Edda Thorn | `bf_isabella` ×0.925 | Grey hair and a woodland garland. Dry humour. Pause to listen for the missing saws. |
| Watchkeeper Linn | `bf_lily` ×0.97 | Braids and a handbell. Carry across the square. Give each post its own beat. |
| Marshal Rowan Vale | `bm_george` ×0.92 | Grey beard, circlet and ledger. Measured parade voice. Make praise sound earned. |
| Sister Edda | `bf_alice` ×0.93 | Hood and lantern. Gentle and steady. Speak to a lone traveller at the door. |
| Quartermaster Pell | `am_michael` ×0.95 | Cap, beard and leather straps. Inspect each buckle as he speaks. Satisfaction slips out at the end. |
| Captain Orrin | `bm_lewis` ×1.04 | Circlet and measuring rule. Crisp calls at a runner’s pace. Grin between drills. |
| Steward Bryn | `bm_fable` ×1.04 | Beret and arena bell. Project to the back row, then lean in to explain when to retire. |

| Supporting cast | Voice | Direction |
| --- | --- | --- |
| Borin | `bm_daniel` ×0.91 | Bearded farmer. Slow, protective of the crop. |
| Nessa | `bm_fable` ×0.94 | Hooded, bearded baker. Count off the shortages in a warm, low grumble. |
| Tilda | `bf_alice` ×0.98 | A brisk welcome from the cart, one eye on the riders. |
| Calder | `am_echo` ×0.98 | Hat tipped back. A carter’s dry complaint about a heavy load. |
| Ira | `af_bella` ×0.96 | Apron and long hair. Laugh at her own grumbling, then soften for Amara. |
| Pavel | `am_michael` ×0.98 | Easy and conversational. Draw a careful distinction between the flowers. |
| Lina | `bf_alice` ×1 | A quick aside from a courier already on the move. |
| Ingrid | `bf_isabella` ×0.98 | A shepherd’s clear warning across a windy slope. |
| Sten | `am_eric` ×0.97 | Matter of fact. Stress the short time between braziers. |
| Zala | `af_nova` ×1.01 | Light, observant. Point out the herd’s ears with a smile. |
| Farid | `bm_daniel` ×0.96 | Offer shade first, then a quiet invitation to browse. |
| Omid | `am_liam` ×0.99 | Broad hat and beard. Count the waterskins with a generous lilt. |
| Ilyas | `bm_lewis` ×0.96 | Veil, grey beard and lantern. Give the order of the seals very distinctly. |
| Vessa | `am_fenrir` ×0.93 | Beard and work apron. A reed cutter’s low, practical caution. |
| Hollis | `am_adam` ×0.94 | Smoke in the voice. Casual pride in the kiln. |
| Wren | `am_liam` ×1.04 | Bearded roofer in an apron. Look up at the pass, then laugh at the height. |
| Pippa | `af_bella` ×1.01 | Bright market call from behind the ledger. |
| Mason Vale | `am_echo` ×0.95 | Bearded mason with a measuring rule. Weigh the stonework before giving directions. |
| Bellwater Scout | `af_jessica` ×0.98 | Hood and folded map. A sharp field briefing, eyes already on the sluices. |
| Physicker Maud | `af_kore` ×0.97 | Garland, spectacles and flask. Dry triage humour with a firm finish. |

## Dialogue Tagging Scheme

- **Spoken lines** come from [villagerLeads.js](../src/content/villagerLeads.js), [localHelp.js](../src/content/localHelp.js) and [npcVoices.js](../src/systems/npcVoices.js). `questSpeech` selects the offer, reminder or hand-in. Brunna follows the five trials of one egg. Pell checks horse ownership. Sella recognizes prior journeys. After a claim, the next visit opens with a greeting or service.
- **Questions** use the current quest, route and reward. Keep changing numbers and free-text answers in the interface. Re-record a changed spoken line with the same cast and check its caption.
- **Ambient barks** carry `biome` (meadow/desert/mountain/swamp/city), `mood` (`greeting`, `smalltalk`, `rumor`, `warning`), and `when` (`always` or `questActive`).
- **Lore facts** carry tags matched against voice-sheet biome + quest `conversationTags` when building packets.
- Selection is deterministic (`ambientLineFor` hashes npc/biome/mood/seed), so host and joiner render identical barks without extra network messages.

## Hard Rules For All NPC Lines (Authored Or Assisted)

NPC lines must never introduce:

- Invented prices or items, selling gear or trading between players.
- Crafting, forging, or upgrade materials.
- Unannounced dungeons or locations.
- New rewards, items, weapons, spells, or mounts outside the [market](../src/systems/market.js), quests and caches.
- New factions, gods, kingdoms, or wars without canon review.
- Implementation details (servers, spawning, saves, versions) or meta game talk.

These rules are encoded in `loreBible.forbiddenTopics` and enforced mechanically by `validateAssistedLine()`.

## Phase 2 Workflow: Assisted Authoring

1. Build the packet: `buildLorePacket({ npcName, questId, questState })`.
2. Draft variants with AI using **only** the packet contents as context.
3. Run each draft through `validateAssistedLine(draft, packet)`; discard failures.
4. Creative / Narrative reviews survivors for voice, tone, and canon fit.
5. Accepted lines are committed into `questDialoguePacks` / `ambientBarks` — they become ordinary scripted content. Nothing ships unreviewed.

## Phase 3 Preconditions: Bounded Generation

Live generated dialogue stays out of the game until all of these hold:

- Only selected NPCs, only within curated contexts (packet-provided topics).
- Every quest state keeps its deterministic fallback (`stateFallbackLines`); validation failure or low confidence always returns the fallback.
- Every exchange is recorded via `logAssistedConversation()` (bounded local log) and periodically reviewed for promotion into authored canon.
- Approved constraints, logging, and fallback behavior are signed off by the Game Director — per `docs/AGENTS.md`, Creative / Narrative does not enable this unilaterally.
