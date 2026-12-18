// Ironhold NPC communication content and helpers.
//
// This module implements the AI-Assisted NPC Communication roadmap:
// - Phase 1, Scripted Canon: authored quest dialogue states, voice sheets,
//   a compact machine-readable lore bible, tagged ambient barks, and
//   deterministic fallback lines for every quest state.
// - Phase 2/3 scaffolding: bounded lore packet builder, assisted-line
//   validation against canon/mechanics rules, and a reviewable conversation
//   log. No live generation happens here; this module only defines the
//   approved inputs, guardrails, and fallbacks that future assisted or
//   generated dialogue must flow through.
//
// Human-readable companion: docs/LORE_BIBLE.md
// Owner: Creative / Narrative Agent. Keep canon changes reviewed.

import { villagerLeads } from "./villagerLeads.js";
import { requests } from "./localHelp.js";
import { delves } from "../systems/delves.js";

const [bellwater, siltwell, rimehorn] = delves;

export const dialogueContentVersion = 2;

// ---------------------------------------------------------------------------
// Factions
// ---------------------------------------------------------------------------

export const factions = {
  hearthfolk: {
    name: "Hearthfolk",
    summary: "Village families of the valley: farmers, herders, herbalists, and well-keepers who measure safety in open roads and full cisterns."
  },
  roadwardens: {
    name: "Roadwardens",
    summary: "Loose order of riders, quartermasters, and waymark-keepers who keep the long roads passable between settlements."
  },
  crownfordCivic: {
    name: "Crownford Civic Order",
    summary: "The marshals, masons, and clerks who run Crownford by stone, bell, and writ rather than by promise."
  },
  crownringStewards: {
    name: "Crownring Stewards",
    summary: "Keepers of the Crownring arena. They honor courage but respect the yield bell more than the purse."
  },
  sanctuary: {
    name: "Sanctuary of the Lamps",
    summary: "Crownford's church and infirmary folk. They keep lamps lit, beds ready, and the defeated breathing."
  }
};

// ---------------------------------------------------------------------------
// Lore bible (public canon, machine-readable)
// ---------------------------------------------------------------------------
// Facts tagged for lore packet filtering. Everything here is public canon an
// NPC may speak about. Secrets live only in voice sheets and are never
// exported into lore packets.

export const loreBible = {
  world: "Ironhold is a valley of hearths, old roads and hard climbs. Here, learning a little magic is much like learning a trade.",
  facts: [
    { id: "valley", tags: ["world", "meadow", "starter"], text: "The valley's heart is open meadow with farmsteads, hearth-villages, lakes, and tree lines that hide raiders at dusk." },
    { id: "roads", tags: ["world", "roads", "travel"], text: "Old roads connect the settlements. Carved waymarks and roadside supply stops keep travelers honest and alive." },
    { id: "crownford", tags: ["city", "crownford"], text: "Crownford is a civic river-and-castle city of pale stone, timber upper floors, tiled roofs, and broad disciplined streets." },
    { id: "crownring", tags: ["city", "arena", "crownring"], text: "The Crownring stands east of Crownford. Steward Bryn takes names at the arena. Retire between waves to keep your bonus." },
    { id: "infirmary", tags: ["city", "arena", "sanctuary"], text: "Fall in the Crownring and you wake in the churchyard outside the walls. Yield at the bell to keep your purse." },
    { id: "marshal", tags: ["city", "crownford", "arena"], text: "Marshal Rowan Vale, a former knight, keeps Crownford's roads and writs. He measures people by what they read and ride, not what they boast." },
    { id: "desert", tags: ["desert", "spiders"], text: "Take the northwest road from the homestead to Amber Dunes. The spiders there can web a well shut overnight." },
    { id: "siltwell", tags: ["desert", "cistern", "siltwell", "dungeon"], text: "Walk into Siltwell Cistern southeast of Amber Dunes village. The sun seals hide a cache." },
    { id: "rimehorn", tags: ["mountain", "sanctum", "rimehorn", "dungeon"], text: "Two frost harts guard Rimehorn Sanctum west of Dragonspine village. Light both braziers before the first one goes dark." },
    { id: "mountains", tags: ["mountain", "dragons", "dragonspine"], text: "The Dragonspine Peaks rise in ridges and passes. Dragons roost on the high shelves and circle the passes when their nests stir." },
    { id: "swamp", tags: ["swamp", "mistfen", "wisps"], text: "Mistfen is a plank-road swamp. Pale fen wisps drift against the wind and lure travelers off the boards into black water." },
    { id: "relics", tags: ["swamp", "relics", "shrines"], text: "Old shrine bells sank into Mistfen's pools long ago. Some still glow with leftover blessing when the mist is right." },
    { id: "briar", tags: ["briar", "woods", "rootmaws"], text: "Briarfall Woods smell of charcoal. Watch the low branches along the timber road. Rootmaws wait there." },
    { id: "bellwater", tags: ["city", "dungeon", "underworks"], text: "Walk northeast from Crownford into Bellwater Underworks. Defeat the guardians and claim the altar to find Siltwell." },
    { id: "brewing", tags: ["herbalism", "medicine", "potions"], text: "Bring valley herbs to a healer or a potion bench near a village well. Three brew a field potion for 32 HP. Seven restore full health." },
    { id: "beacons", tags: ["travel", "beacons"], text: "Discover Goldsail Mill near home. Travel solo from home, town or a beacon to one you’ve found. Dismount and get clear of danger first." },
    { id: "market", tags: ["crowns", "market", "treasure"], text: "Look for gold shop signs. Valley Market traders include Tilda in East Meadow, Farid in Amber Dunes, Pippa in Crownford or Quartermaster Pell in Crownring. Collect crowns near fallen foes and earn bonuses for treasure sets." },
    { id: "mounts", tags: ["mount", "travel", "roads"], text: "A good horse makes the valley small. Riders prove their tack on the posted road waymarks before the Roadwardens trust it." },
    { id: "classes", tags: ["world", "combat"], text: "Knights guard, wizards mend wounds, rangers dodge and sentinels hold the line. Travel together and look after one another." },
    { id: "villages", tags: ["meadow", "settlements", "starter"], text: "Hearth-villages mark themselves by chimney smoke, bells, and well-stones. Mapping them makes every later journey shorter." }
  ],
  // Topics no NPC line, authored or assisted, may introduce.
  forbiddenTopics: [
    "invented prices or items, selling gear, or trading between players",
    "crafting, forging, or upgrade materials",
    "unannounced dungeons or unauthored locations",
    "new rewards, items, weapons, or spells outside authored quests, markets and caches",
    "new factions, gods, kingdoms, or wars (canon additions require review)",
    "implementation details: servers, code, spawning, snapshots, saves, versions",
    "the real world, the player as a player, or the game as a game"
  ]
};

// Patterns that fail assisted-line validation. Kept conservative: these catch
// promises and meta-talk, not ordinary fantasy vocabulary.
const forbiddenLinePatterns = [
  { reason: "unsupported trade", pattern: /\b(gold coins?|silver pieces|sell|barter|trade with players)\b/i },
  { reason: "crafting is not shipped", pattern: /\b(craft|crafting|forge (you|it|one)|smith (you|it|one)|upgrade material)\b/i },
  { reason: "unannounced dungeons require review", pattern: /\b(secret|hidden|unannounced|future)\s+dungeons?\b/i },
  { reason: "implementation details are hidden", pattern: /\b(server|netcode|snapshot|spawn(?:ed|ing)?|respawn|hitbox|save file|localstorage|version \d|patch notes|prompt|token)\b/i },
  { reason: "meta game talk breaks character", pattern: /\b(player|game over|main menu|keyboard|press [a-z] to|fps|lag)\b/i },
  { reason: "unsupported promise of new rewards", pattern: /\b(new (?:reward|item|weapon|spell|mount))|(?:i (?:will|can) (?:give|grant) you (?:a|an|the) (?:legendary|unique|special) )/i }
];

// ---------------------------------------------------------------------------
// NPC voice sheets
// ---------------------------------------------------------------------------
// `secret` is writer-facing canon only. buildLorePacket() never exports it.

export const npcVoiceSheets = {
  "Mira": {
    name: "Mira",
    role: "Homestead herbalist",
    questId: "herbs",
    biome: "meadow",
    faction: "hearthfolk",
    personality: ["warm", "practical", "quietly stubborn"],
    speechPattern: "Short kitchen-table sentences. Plant names come before pleasantries.",
    motives: "Keep travelers patched up with greenfire and teach them to brew field medicine.",
    fears: "A bad season killing the lakeside greenfire for good.",
    secret: "She learned brewing from a Mistfen shrine keeper and still owes that order a debt.",
    ties: ["Trades remedies to Torren's road traders", "Respects Physicker Maud's infirmary work"]
  },
  "Torren": {
    name: "Torren",
    role: "Meadow trade-road organizer",
    questId: "raiders",
    biome: "meadow",
    faction: "hearthfolk",
    personality: ["blunt", "fair", "tired of burying carters"],
    speechPattern: "Talks in cargo and casualties. Counts things out loud.",
    motives: "Open trade roads so villages argue about prices instead of funerals.",
    fears: "The raiders getting organized under one banner.",
    secret: "He rode with a raider band as a boy and recognizes some of their knots.",
    ties: ["Coordinates with Quartermaster Pell on road supplies", "Buys remedies from Mira"]
  },
  "Sella": {
    name: "Sella",
    role: "Hearth-map cartographer",
    questId: "villages",
    biome: "meadow",
    faction: "hearthfolk",
    personality: ["curious", "precise", "optimistic"],
    speechPattern: "Speaks in routes and landmarks. Loves giving names to nameless places.",
    motives: "Put every settlement on one trustworthy map so the valley feels smaller.",
    fears: "Her maps sending someone down a road that no longer exists.",
    secret: "Whole stretches of her old maps are educated guesses she has never walked.",
    ties: ["Sells route notes to the Roadwardens", "Marks Crownford's waystones as fixed points"]
  },
  "Rowan": {
    name: "Rowan",
    role: "Meadow horse trainer",
    questId: "horse",
    biome: "meadow",
    faction: "hearthfolk",
    personality: ["patient", "dry-humored", "horse-first"],
    speechPattern: "Talks to people the way he talks to horses: calm, brief, no sudden moves.",
    motives: "Match good horses with riders who will not waste them.",
    fears: "Seeing one of his horses ridden lame by a careless rider.",
    secret: "He names every horse after someone he misses and tells no one.",
    ties: ["Sends proven riders to Quartermaster Pell for tack", "No relation to Marshal Rowan Vale, which both find tiresome"]
  },
  "Amara": {
    name: "Amara",
    role: "Desert well-keeper",
    questId: "spiders",
    biome: "desert",
    faction: "hearthfolk",
    personality: ["steady", "economical", "dune-wise"],
    speechPattern: "Measures words like water. Speaks of the dunes as a living neighbor.",
    motives: "Keep the cistern paths open so the dune villages drink.",
    fears: "A webbed-over season turning her village into a ruin on Sella's map.",
    secret: "She keeps a spider's fang from the year the wells failed, as a reminder.",
    ties: ["Trades water rights news with passing Roadwardens"]
  },
  "Ilyas": {
    name: "Ilyas",
    role: "Siltwell cistern-keeper",
    biome: "desert",
    faction: "hearthfolk",
    personality: ["spare", "watchful", "infrastructure-minded"],
    speechPattern: "Counts water, shade, steps, and risk. Sentences are dry, practical, and a little anxious.",
    motives: "Keep Siltwell open enough that road travelers and fringe wells do not fail together.",
    fears: "Sun scorpions overrunning the wells.",
    secret: "He sleeps badly when the well bell is quiet too long.",
    ties: ["Respects Amara's village cistern work", "Warns road travelers before they mistake shade for safety"]
  },
  "Kael": {
    name: "Kael",
    role: "Mountain herder and pass-watcher",
    questId: "dragons",
    biome: "mountain",
    faction: "hearthfolk",
    personality: ["watchful", "terse", "weather-reading"],
    speechPattern: "Reads wind and smoke first, talks second. Sentences arrive like reports.",
    motives: "Keep the high passes safe enough to drive flocks through.",
    fears: "A roost shelf above the village going active in lambing season.",
    secret: "He once watched a dragon pass him by at arm's length and never told the village how close it was.",
    ties: ["Sends ridge-smoke warnings down to the valley roads"]
  },
  "Mirel": {
    name: "Mirel",
    role: "Mistfen plank-road warden",
    questId: "wisps",
    biome: "swamp",
    faction: "hearthfolk",
    personality: ["calm", "superstition-proof", "protective"],
    speechPattern: "Quiet, even voice. Gives survival rules as gifts, not warnings.",
    motives: "Keep the dusk crossings honest so travelers arrive where they meant to.",
    fears: "A night when the wisps learn to hold still like true lanterns.",
    secret: "She lost her brother to the lights and walks the planks every dusk because of it.",
    ties: ["Works the same crossings Noll fishes for relics"]
  },
  "Noll": {
    name: "Noll",
    role: "Mistfen relic-fisher and trader of favors",
    questId: "bogRelics",
    biome: "swamp",
    faction: "hearthfolk",
    personality: ["wry", "debt-keeping", "older than he acts"],
    speechPattern: "Talks in trades and owed favors. Jokes to cover reverence.",
    motives: "Raise the sunken shrine bells and settle old debts with their blessing.",
    fears: "Pulling up a bell that has gone dark and angry.",
    secret: "One of the sunken shrines was his family's, and the debt he repays is his own.",
    ties: ["Pays Mirel in field medicine for safe crossings"]
  },
  "Quartermaster Pell": {
    name: "Quartermaster Pell",
    role: "Crownring roadwarden quartermaster",
    questId: "roadwardenTack",
    biome: "city",
    faction: "roadwardens",
    personality: ["exacting", "dry", "secretly proud of good riders"],
    speechPattern: "Inspects while talking. Compliments arrive disguised as inventory notes.",
    motives: "Make sure no rider leaves Crownring on straps that will fail in the hills.",
    fears: "Hearing that tack he fitted gave out on a mountain road.",
    secret: "He keeps a ledger of every rider he has fitted and checks the road reports for their names.",
    ties: ["Reports road conditions to Marshal Rowan Vale", "Receives Rowan's proven riders"]
  },
  "Marshal Rowan Vale": {
    name: "Marshal Rowan Vale",
    role: "Marshal of Crownford, former knight, keeper of the writs",
    questId: "cityWrits",
    biome: "city",
    faction: "crownfordCivic",
    personality: ["disciplined", "fair", "unimpressed by boasting"],
    speechPattern: "Measured and formal, with a soldier's economy. Quotes the waystones from memory.",
    motives: "Keep Crownford's roads honest with stone, bell, and sworn guides.",
    fears: "The city trusting promises over stone the way the old kingdoms did.",
    secret: "His knighthood ended over a refusal to follow an order he still believes was wrong.",
    ties: ["Commands the civic order", "Respects the Crownring stewards' yield bell", "Receives Pell's road reports"]
  },
  "Sister Edda": {
    name: "Sister Edda",
    role: "Keeper of the sanctuary lamps",
    questId: "citySanctuary",
    biome: "city",
    faction: "sanctuary",
    personality: ["gentle", "unhurried", "immovable on hospitality"],
    speechPattern: "Soft, deliberate sentences. Speaks of light the way masons speak of stone.",
    motives: "Keep the sanctuary lit so no traveler stops knocking on a dark door.",
    fears: "A storm season long enough to outlast the lamp oil.",
    secret: "She shelters arena fighters who are too proud to be seen resting.",
    ties: ["Works beside Physicker Maud in the infirmary", "Hosts Crownring fighters after defeats"]
  },
  "Steward Bryn": {
    name: "Steward Bryn",
    role: "Steward of the Crownring",
    questId: "crownringTrial",
    biome: "city",
    faction: "crownringStewards",
    personality: ["seasoned", "wry", "protective behind the gruffness"],
    speechPattern: "Arena cadence: short rules, long pauses, the occasional grim joke.",
    motives: "Send fighters home tired instead of carried. The bell matters more than the purse.",
    fears: "A crowd that starts wanting blood more than skill.",
    secret: "He rings the yield bell a heartbeat early for fighters he likes.",
    ties: ["Answers to Crownford's civic order", "Sends the fallen to Physicker Maud"]
  },
  "Mason Vale": {
    name: "Mason Vale",
    role: "Crownford stone-mason",
    questId: null,
    biome: "city",
    faction: "crownfordCivic",
    personality: ["proud of the walls", "talkative about stone only"],
    speechPattern: "Every subject becomes masonry within two sentences.",
    motives: "Keep Crownford's pale stone standing another three hundred years.",
    fears: "River damp getting into the wall footings.",
    secret: "He carved his initials somewhere on the Crownring and dares anyone to find them.",
    ties: ["Cousin to Marshal Rowan Vale", "Maintains the arena walls for the stewards"]
  },
  "Physicker Maud": {
    name: "Physicker Maud",
    role: "Crownring infirmary physicker",
    questId: null,
    biome: "city",
    faction: "sanctuary",
    personality: ["brisk", "unshockable", "kind in deeds not words"],
    speechPattern: "Triage speech: symptoms first, sympathy implied.",
    motives: "Patch up arena fighters and road travelers faster than the valley can break them.",
    fears: "Running out of Mira's greenfire stock in a bad week.",
    secret: "She bets small sums on Crownring fighters she has stitched, and usually wins.",
    ties: ["Buys remedies brewed from Mira's greenfire", "Receives every Crownring defeat"]
  }
};

// Generic voices for unnamed villagers so ambient barks can stay in character.
export const biomeVillagerVoices = {
  meadow: { faction: "hearthfolk", speechPattern: "Friendly, unhurried farm talk: weather, roads, and who has been seen on them." },
  desert: { faction: "hearthfolk", speechPattern: "Spare, shade-seeking speech. Water and footing before anything else." },
  mountain: { faction: "hearthfolk", speechPattern: "Wind-shortened sentences. Everything is measured against the ridge line." },
  swamp: { faction: "hearthfolk", speechPattern: "Low, practical voice. Rules of the planks recited like old rhymes." },
  briar: { faction: "hearthfolk", speechPattern: "Plain timber-road advice. Count hearths by the smoke above the trees." },
  city: { faction: "crownfordCivic", speechPattern: "Civic and brisk. Directions given by bells, gates, and districts." }
};

// Pair route destinations with the same public professions as the dialogue UI.
const merchants = new Set(["Pippa", "Quartermaster Pell", "Tilda", "Farid"]);
const residents = [
  ["meadow", "at the homestead", "Mira", "Torren", "Sella"],
  ["meadow", "at the stables in East Meadow", "Rowan"],
  ["meadow", "by the cart near the East Meadow well", "Tilda"],
  ["meadow", "in East Meadow", "Borin", "Nessa", "Calder"],
  ["meadow", "in West Meadow", "Ira", "Pavel", "Lina"],
  ["mountain", "in Dragonspine village", "Kael", "Ingrid", "Sten"],
  ["mountain", "by the red pennant at Frostspire Pass", "Brunna"],
  ["desert", "by the village well in Amber Dunes", "Farid"],
  ["desert", "in Amber Dunes village", "Amara", "Zala", "Omid"],
  ["desert", "at the Amber Dunes oasis", "Saffa"],
  ["desert", "at Siltwell Cistern southeast of Amber Dunes village", "Ilyas"],
  ["swamp", "in Mistfen village", "Mirel", "Noll", "Vessa"],
  ["briar", "in Briarfall village", "Edda Thorn", "Hollis", "Wren"],
  ["city", "by the keep steps in Crownford", "Watchkeeper Linn"],
  ["city", "at the striped stalls in Crownford", "Pippa"],
  ["city", "in the practice yard northeast of the Crownring stands", "Captain Orrin"],
  ["city", "in Crownford", "Marshal Rowan Vale", "Sister Edda", "Mason Vale"],
  ["city", "at the Bellwater arch northeast of Crownford", "Bellwater Scout"],
  ["city", "at the Crownring arena east of Crownford", "Steward Bryn"],
  ["city", "at the Crownring gate", "Quartermaster Pell"],
  ["city", "by the Crownring infirmary", "Physicker Maud"]
];
const localTasks = {
  "Watchkeeper Linn": ["watchBells", "Clear, carrying voice. Names the posts in the rhythm of three bells."],
  "Captain Orrin": ["quickstep", "Quick, clipped calls on the beat. A joke while the runner gets their breath back."],
  Brunna: ["skyDrake", "Gentle near the egg. Her voice lifts as the drake finds its wings. Give one clear instruction at a time."],
  Saffa: ["duneCourser", "Easy riding rhythm. Reads a courser’s ears and the glint of a waterskin at a distance."],
  "Edda Thorn": ["briarStalkers", "Unhurried and dry. The sound of a saw or its absence tells her how the road fares."]
};
for (const [biome, place, ...names] of residents) {
  for (const name of names) {
    const { role, leads } = villagerLeads[name];
    const { faction, speechPattern } = biomeVillagerVoices[biome];
    const [questId = null, delivery = speechPattern] = localTasks[name] || [];
    npcVoiceSheets[name] ??= {
      name, role, biome, faction, speechPattern: delivery, questId,
      motives: "Guide travelers " + place + " to work and supplies.",
      personality: ["practical"], ties: leads.slice()
    };
    npcVoiceSheets[name].place = place;
  }
}


// ---------------------------------------------------------------------------
// Quest dialogue packs (Phase 1 scripted canon)
// ---------------------------------------------------------------------------
// Supplemental authored dialogue for quests that do not yet carry dialogue
// states in src/main.js. Shapes match createQuest options: `dialogue` keys are
// quest states plus readyStatus/doneStatus, `conversationTags` feed lore
// packets. mergeQuestDialogueOptions() never overrides lines already authored
// at the createQuest call site.

export const questDialoguePacks = {
  herbs: {
    conversationTags: ["starter", "herbalism", "lakes", "medicine"],
    dialogue: {
      available: "Greenfire only opens its leaves near cold lake water, so mind your footing on the stones. Bring me six good stems and I will brew you something the field kits cannot match.",
      active: "Look for six glowing stems near the lake shores. The cream flowers are valley herbs. Save those for the potion bench by a village well.",
      ready: "Fresh, cold-rooted, and not one bruised leaf. Stand still a moment — this batch will be strong.",
      readyStatus: "Greenfire gathered",
      done: "That brew should sit warm in your blood for a long while. If you find more greenfire out there, think of me before you trample it.",
      doneStatus: "Mira's greenfire remedy is already working through you."
    }
  },
  raiders: {
    conversationTags: ["starter", "roads", "raiders", "trade"],
    dialogue: {
      available: "My carters have started charging by the bruise. Clear eight threats for me. Any roaming foe counts.",
      active: "Try the tall grass past the fields. The archers like the cover there. Any roaming foe counts.",
      ready: "Quiet is the finest sound a trader knows. Eight in the ledger. I owe you a kit for every trade.",
      readyStatus: "Roads thinned",
      done: "Carts are moving again, and folk are arguing about trade instead of holding funerals. That is what better looks like out here.",
      doneStatus: "Torren has spread word that the roads are safer."
    }
  },
  spiders: {
    conversationTags: ["desert", "spiders", "wells", "water"],
    dialogue: {
      available: "I hauled up a bucket of web this morning. Clear five dune spiders from the wells in Amber Dunes.",
      active: "They nest where the sand stays cool — rock shade and the old well-stones. You will see legs before you see eyes.",
      ready: "The webs are already tearing loose in the wind. The wells will fill, and the dunes owe you water.",
      readyStatus: "Wells cleared",
      done: "We drew clean water this morning, first time in a season. Drink your fill before you cross the dunes again.",
      doneStatus: "Amara has reopened the well paths."
    }
  },
  dragons: {
    conversationTags: ["mountain", "dragons", "passes", "dragonspine"],
    dialogue: {
      available: "Two dragons have taken to circling the passes. Bring them down before they decide the roads are a hunting ground.",
      active: "Watch the ridge smoke and keep the wind in your face. If the air turns warm, you are closer than you want to be.",
      ready: "The peaks went quiet last night. First clean sky in weeks, and it was your doing.",
      readyStatus: "Peaks quieted",
      done: "The herders are driving flocks through the high pass again. They will tell stories about you that get less true every winter.",
      doneStatus: "Kael has passed word that the high passes are safe."
    }
  },
  wisps: {
    conversationTags: ["swamp", "wisps", "mistfen", "planks"],
    dialogue: {
      available: "The wisps circle the planks at dusk. One wrong step and you’re in black water. Banish four of them for me.",
      active: "Trust the planks, not the lights. A true lantern holds still. A wisp drifts against the wind.",
      ready: "The crossings stayed dark and honest last night. Out here, dark is the good news.",
      readyStatus: "Crossings cleared",
      done: "Folk are crossing Mistfen by lantern again and arriving where they meant to. That is rarer than you would think.",
      doneStatus: "Mirel has reopened the dusk crossings."
    }
  },
  bogRelics: {
    conversationTags: ["swamp", "relics", "shrines", "mistfen"],
    dialogue: {
      available: "Three shrine bells went under in those pools. Look for a glow beneath the reeds. Bring all three back and I’ll see you right.",
      active: "Feel for the glow under the reed beds. If the water hums against your boots, you are standing on one.",
      ready: "Three bells, still warm with old blessing. The shrine keepers would have wept. I will settle for paying my debts.",
      readyStatus: "Relics recovered",
      done: "The bells are drying over my hearth, and the fen feels easier around them. Take the medicine — you carried the weight.",
      doneStatus: "Noll keeps the recovered shrine bells over his hearth."
    }
  },
  horse: {
    conversationTags: ["starter", "mount", "oats", "travel"],
    dialogue: {
      available: "Four bundles of wild oats will win her over. Look for the golden stalks south of the East Meadow stables.",
      active: "The oats grow just south of the stables. Pick them ripe. She can tell the difference, and she holds grudges.",
      ready: "She’s had her nose over the rail all morning. Hand over those oats and go meet your horse.",
      readyStatus: "Oats gathered",
      done: "Treat her well. She’ll make good time on the roads.",
      doneStatus: "Rowan still asks after the horse whenever you pass."
    }
  },
  cityWrits: {
    conversationTags: ["city", "crownford", "waystones", "writs"],
    dialogue: {
      available: "Crownford keeps its roads honest with stone, not promises. Read the four carved waystones in the Wayfinder Beacon's reach and I will mark you a sworn guide of the high city.",
      active: "Circle the Wayfinder Beacon in Crownford. Step close to each of the four stones to read its oath.",
      ready: "Four stones, four oaths, all read with your own eyes. That is how Crownford takes the measure of someone.",
      readyStatus: "Waystones read",
      done: "You carry a guide's writ now. Walk like the roads are partly yours, because as of today they are.",
      doneStatus: "Marshal Vale has recorded you as a sworn guide of Crownford."
    }
  },
  citySanctuary: {
    conversationTags: ["city", "sanctuary", "lamps", "church"],
    dialogue: {
      available: "The storm took three of our lamps. Relight them for me and I’ll put a little strength back in you.",
      active: "Walk up to each lamp in the church district. Look for the church east of Crownford’s beacon.",
      ready: "The sanctuary is glowing again, and the first travelers have already found their way in by it.",
      readyStatus: "Lamps relit",
      done: "See that light on the paving stones? Even on a moonless night, folk can find their way here now.",
      doneStatus: "Sister Edda’s lamps are lit. You’ve earned a lasting health boon."
    }
  }
};

// ---------------------------------------------------------------------------
// Ambient barks (tagged by biome, mood, availability)
// ---------------------------------------------------------------------------
// moods: greeting | smalltalk | rumor | warning
// when: "always" or "questActive" (any quest active in that biome)
// The first warning line per biome preserves the previously hardcoded
// refreshQuestDialog fallback text so the swap-over is behavior-safe.

export const ambientBarks = [
  // Meadow
  { biome: "meadow", mood: "warning", when: "always", text: "Watch the tree line. The closer a raider gets, the less time you have to get clear of that red sweep." },
  { biome: "meadow", mood: "greeting", when: "always", text: "Fair roads to you. The well water is sweet this week, if you are filling up." },
  { biome: "meadow", mood: "smalltalk", when: "always", text: "Hay is in, weather held, and nobody has seen raiders since market day. I will take that." },
  { biome: "meadow", mood: "rumor", when: "always", text: "A carter swears the road past the lakes glows green at dusk. Mira says that is just her herbs growing where they should." },
  { biome: "meadow", mood: "rumor", when: "questActive", text: "Word is somebody has been making the roads safer. Whoever they are, the traders are drinking to them." },
  // Desert
  { biome: "desert", mood: "warning", when: "always", text: "The dunes shift by the hour. Walk near the cactus shade and listen for legs under the sand." },
  { biome: "desert", mood: "greeting", when: "always", text: "Shade and water to you, traveler. Both are worth more than a painted sunset out here." },
  { biome: "desert", mood: "smalltalk", when: "always", text: "The wind buried the south path again last night. The dunes like to redraw Sella's maps for her." },
  { biome: "desert", mood: "rumor", when: "always", text: "Old folk say the well-stones hum when the cisterns run full. Nobody young has heard it yet." },
  // Mountain
  { biome: "mountain", mood: "warning", when: "always", text: "Smoke over the ridges means dragons are awake. Keep low when the wind goes warm." },
  { biome: "mountain", mood: "greeting", when: "always", text: "You climbed the right day. The passes are clear and the wind is only half-trying." },
  { biome: "mountain", mood: "smalltalk", when: "always", text: "Kael reads the ridge smoke like a letter. When he stops talking and starts watching, we bring the flocks in." },
  { biome: "mountain", mood: "rumor", when: "always", text: "There’s a cache beyond the braziers at Rimehorn. Light them fast." },
  // Swamp
  { biome: "swamp", mood: "warning", when: "always", text: "Mistfen paths are safest on the planks. If a pale light drifts against the wind, keep your weapon ready." },
  { biome: "swamp", mood: "greeting", when: "always", text: "Dry boots still? Then you have been listening to Mirel. Good." },
  { biome: "swamp", mood: "smalltalk", when: "always", text: "The reeds are thick this season. Noll says that means the pools are keeping their secrets close." },
  { biome: "swamp", mood: "rumor", when: "always", text: "On still nights you can hear a bell under the black water. Some say blessing, some say warning. Nobody wades out to check." },
  // Briarfall
  { biome: "briar", mood: "warning", when: "always", text: "The woods remember every shortcut. Stay on the timber road unless you know which roots are sleeping." },
  { biome: "briar", mood: "greeting", when: "always", text: "Smoke and shade to you. If you smell charcoal, you are close enough to shout for help." },
  { biome: "briar", mood: "smalltalk", when: "always", text: "The moss roofs held through last night's rain. That means the old oaks approve of us for one more day." },
  { biome: "briar", mood: "rumor", when: "always", text: "Walkers keep coming back from the Briar Arch with sun on their faces. I might leave the charcoal to cool and see it myself." },
  { biome: "briar", mood: "rumor", when: "questActive", text: "Edda Thorn says the rootmaws have stopped testing the lane. The next charcoal burn may have a road again." },
  // City
  { biome: "city", mood: "warning", when: "always", text: "Keep to the paved streets near the ring. The castle bells make it easy to find your way back." },
  { biome: "city", mood: "greeting", when: "always", text: "Mind the cart lanes and keep one ear on the bells. You’ll find your way." },
  { biome: "city", mood: "smalltalk", when: "always", text: "Mason Vale will talk your ear off about wall footings if you let him. The walls are worth it, mind." },
  { biome: "city", mood: "rumor", when: "always", text: "They say Steward Bryn rings the yield bell early for fighters he likes. He says the bell rings when it rings." },
  { biome: "city", mood: "rumor", when: "questActive", text: "The Crownring crowd has been loud lately. New blood in the sand, the stewards say." }
];

// ---------------------------------------------------------------------------
// Local reward hints
// ---------------------------------------------------------------------------
// Authored, mechanics-safe hints for nearby kits, perks, mounts, and permanent
// boons. These are intentionally prose-only: they point players toward shipped
// quest sources without granting rewards or inventing unavailable systems.

const genericRewardHint = "Most lasting advantages in Ironhold come from named work: take local tasks, finish the objective, then return to the giver for the kit, perk, mount, or boon they promised.";

export const npcRewardHints = {
  "Mira": {
    text: "Greenfire by the cold lakes makes a sturdy health brew. Bring me enough and you will carry the benefit longer than any field potion lasts.",
    ready: "Those herbs are enough for the health brew. Hand them over and let the remedy settle in.",
    done: "You already carry my greenfire remedy. For sharper gear, Torren watches the trade road."
  },
  "Torren": {
    text: "Defeat eight roaming threats. I’ll give each class a road kit.",
    ready: "The roads are quiet enough. Come settle the work and I will pass over the road gear.",
    done: "You have the road gear I can offer. Crownford and Briarfall hold the next lessons."
  },
  "Sella": {
    text: "Mark three settlements. I’ll give you a full recovery potion and show you how a wizard can prepare a draught faster.",
    ready: "Those route marks are clean. Bring them here and I will make the map work worth your while.",
    done: "Your hearth-map is official. If you want weapons, ask Torren, Edda Thorn, or the Crownring steward."
  },
  "Rowan": {
    text: "Gather wild oats if you want a horse that trusts you. After that, Quartermaster Pell in Crownring can fit proper Roadwarden Tack.",
    ready: "The oats are right. Let me saddle the horse before she changes her mind about you.",
    done: "You have a horse now. Take it to Pell near the Crownring if you want road-fit tack."
  },
  "Amara": {
    text: "Clear five dune spiders from the well paths. I’ll heal you, strengthen you and send you on your way with a potion.",
    ready: "The wells can breathe. Come claim the desert's thanks before the sand changes the subject.",
    done: "You have the desert's health lesson. Other boons wait in Mistfen, the peaks, and Crownford."
  },
  "Kael": {
    text: "Bring down the dragons over the passes and the mountain folk can teach steadier guard and stronger magica.",
    ready: "The ridge is quiet. I have the mountain lesson ready for your hands.",
    done: "The pass lesson is yours. Brunna tends the drakes by the red pennant at Frostspire Pass."
  },
  "Brunna": {
    text: "Rescue one warm egg on foot. A wild dragon’s ember will wake it. Then we’ll see if it trusts you enough to follow.",
    ready: "It let you set the pace all the way home. Let’s see how the saddle fits.",
    done: "Your drake knows your shadow. Switch mounts as the road demands."
  },
  "Saffa": {
    text: "Bring all five waterskin caches back to the oasis. You’ll earn a Dune Courser and XP.",
    ready: "Five skins, all sound. Come claim your Dune Courser.",
    done: "That courser is yours. She knows every well on this road."
  },
  "Mirel": {
    text: "Banish the fen wisps from the plank roads and Mistfen can teach you a hardier body and steadier focus.",
    ready: "The dusk crossings are honest again. Come take the lesson while the mist is quiet.",
    done: "Mistfen has already paid you in health and magica. Noll still watches the reed pools for old shrine medicine."
  },
  "Noll": {
    text: "Bring the three shrine bells out of the reeds. I’ll see you fully restored and send you off with a full recovery potion.",
    ready: "Those bells still hum. Set them down and I will settle the debt.",
    done: "You took the fen's old medicine already. If you want a perk, Briarfall and Crownford both teach better habits."
  },
  "Edda Thorn": {
    text: "Clear six rootmaws. Every class earns a Briarfall kit and learns Pathcraft.",
    ready: "The timber road breathed easier this morning. Come claim the Briarfall kits and Pathcraft lesson.",
    done: "Briarfall gear favors control over swagger. Crownring gear favors risk, and Crownford drill trims ability costs."
  },
  "Marshal Rowan Vale": {
    text: "Read the four waystones around the beacon. My Crownford Drill will teach you to spend less on Bash, Burst, Pierce or Shove.",
    ready: "Four waystones, four oaths. Come be recorded and take the drill.",
    done: "Crownford Drill is already in your stance. For weapons, see the Crownring or Briarfall."
  },
  "Sister Edda": {
    text: "Relight all three lamps. I’ll heal you, raise your maximum health and send you off with a field potion.",
    ready: "The lamps are lit again. Come in from the wind and take the sanctuary's blessing.",
    done: "The lamps still burn and the blessing is yours. Bring me valley herbs if you need a potion."
  },
  "Watchkeeper Linn": {
    text: "Sound all three bells for me. I’ll see you fully restored and give you a full recovery potion for the road.",
    ready: "I heard all three notes. Come collect your potion.",
    done: "The watch is yours. I can still hear that cracked bell."
  },
  "Captain Orrin": {
    text: "Four marks in twelve seconds on foot. Finish the drill and I’ll give you a potion.",
    ready: "You beat the clock. Your potion’s here.",
    done: "The prize was for your first run. Come back any time to beat your best."
  },
  "Steward Bryn": {
    text: "Clear the first Crownring wave and return upright. I can mark you Crownring-proven with class kits, a training boon, and a field potion.",
    ready: "You answered the first bell. Come claim the Crownring mark before pride asks for another bruise.",
    done: "Your Crownring kits are yours to keep. Retire between waves to bank your bonus."
  },
  "Quartermaster Pell": {
    text: "Bring a horse first, then ride the road waymarks from this gate. Prove the saddle and I will fit Roadwarden Tack for faster travel.",
    ready: "Four marks, cleanly ridden. Come collect your tack.",
    done: "Roadwarden Tack is already fitted. Keep to the marked roads and it will earn its keep."
  },
  "Mason Vale": {
    text: "Clear Bellwater and claim its altar. Look on the Map for the route to Siltwell."
  },
  "Bellwater Scout": {
    text: "Each traveler must claim the altar after the fight. The sluice wheels open a separate vault."
  },
  "Ilyas": {
    text: "After the fight, claim the altar for XP and the route to Rimehorn. The sun seals open the cache."
  },
  "Physicker Maud": {
    text: "I mend what the Crownring breaks. Ask Bryn about arena kits. Sister Edda tends the sanctuary in Crownford."
  }
};

export const biomeRewardHints = {
  meadow: "Mira brews a health boon, Sella improves potion practice, Rowan offers a horse and Torren unlocks road gear for every class.",
  desert: "Amara offers a health boon for clearing spiders. Saffa’s waterskins earn a Dune Courser. Ask Ilyas about Siltwell’s first clear.",
  mountain: "Kael teaches Guard and Magica. Brunna offers a drake. Rimehorn’s vault holds weapons.",
  swamp: "Mistfen pays in survival: Mirel's wisp work grants health and magica, and Noll's shrine bells bring a full restore and recovery potion.",
  briar: "Rootmaws unlock four Briarfall kits, Pathcraft for every class and health and resource boons.",
  city: "Ask the marshal in Crownford about Drill and Sister Edda about the sanctuary. In Crownring, Pell fits tack and Bryn offers arena kits."
};

export function rewardHintForContext(context = {}) {
  const npcHint = Object.hasOwn(npcRewardHints, context.npcName) ? npcRewardHints[context.npcName] : null;
  const biomeHint = Object.hasOwn(biomeRewardHints, context.biome) ? biomeRewardHints[context.biome] : genericRewardHint;
  const hint = npcHint || { text: biomeHint };
  const state = context.questState || "generic";
  if (state === "ready" && hint.ready) {
    return hint.ready;
  }
  if (state === "done" && hint.done) {
    return hint.done;
  }
  return hint.text || biomeHint;
}

// ---------------------------------------------------------------------------
// Deterministic fallbacks (required for every quest state)
// ---------------------------------------------------------------------------

export const stateFallbackLines = {
  available: "I have work that needs doing, if you have the legs for it.",
  active: "The task is the same as when you took it. Steady on.",
  ready: "That is done and done well. Let me settle what I owe you.",
  done: "Good to see you upright. The valley is a little easier thanks to you.",
  unavailable: "Not yet, traveler. Come back when you are readier for it.",
  generic: "Fair roads to you. Stay close to the lights after dark."
};

function hashString(text) {
  let hash = 2166136261;
  const source = String(text || "");
  for (let i = 0; i < source.length; i += 1) {
    hash ^= source.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function fallbackLineFor(state, npcName = "") {
  if (Object.prototype.hasOwnProperty.call(stateFallbackLines, state)) {
    return stateFallbackLines[state];
  }
  return stateFallbackLines.generic;
}

export function npcVoiceSheetFor(name) {
  return Object.hasOwn(npcVoiceSheets, name) ? npcVoiceSheets[name] : null;
}

export function questDialoguePackFor(questId) {
  return Object.hasOwn(questDialoguePacks, questId) ? questDialoguePacks[questId] : null;
}

// Merge helper for src/main.js createQuest(): fills in authored dialogue and
// conversationTags for quests that do not define them at the call site.
// Call-site authored lines always win over pack lines.
export function mergeQuestDialogueOptions(questId, options = {}) {
  const pack = questDialoguePackFor(questId);
  if (!pack) {
    return options;
  }
  const merged = Object.assign({}, options);
  merged.dialogue = Object.assign({}, pack.dialogue, options.dialogue || {});
  if (!Array.isArray(options.conversationTags) || options.conversationTags.length === 0) {
    merged.conversationTags = pack.conversationTags.slice();
  }
  return merged;
}

// Deterministic ambient line selection. Same npc/biome/mood/seed always yields
// the same line, so hosts and joiners render identical barks without messages.
export function ambientLineFor(context = {}) {
  const biome = context.biome || "meadow";
  const mood = context.mood || null;
  const when = context.questActive ? null : "always";
  let matches = ambientBarks.filter(bark =>
    (bark.biome === biome) &&
    (!mood || bark.mood === mood) &&
    (!when || bark.when === "always")
  );
  if (matches.length === 0) {
    matches = ambientBarks.filter(bark => bark.biome === biome && bark.when === "always");
  }
  if (matches.length === 0) {
    return stateFallbackLines.generic;
  }
  const seed = hashString((context.npcName || "") + "|" + biome + "|" + (mood || "") + "|" + (context.seed || 0));
  return matches[seed % matches.length].text;
}

// ---------------------------------------------------------------------------
// Phase 2/3 scaffolding: bounded lore packets, validation, and logging
// ---------------------------------------------------------------------------

function loreFactsForTags(tags) {
  const wanted = new Set(tags || []);
  return loreBible.facts
    .filter(fact => fact.tags.some(tag => wanted.has(tag)) || fact.tags.includes("world"))
    .map(fact => fact.text);
}

// Builds the only approved context bundle for assisted authoring (Phase 2)
// or bounded generation (Phase 3). Voice sheet secrets and fears are
// deliberately excluded: packets carry public lore only.
export function buildLorePacket(context = {}) {
  const sheet = npcVoiceSheetFor(context.npcName);
  const pack = questDialoguePackFor(context.questId);
  const tags = []
    .concat(sheet ? [sheet.biome] : [])
    .concat(pack ? pack.conversationTags : [])
    .concat(Array.isArray(context.extraTags) ? context.extraTags : []);
  const questState = context.questState || "generic";
  return {
    packetVersion: dialogueContentVersion,
    npc: sheet
      ? {
          name: sheet.name,
          role: sheet.role,
          biome: sheet.biome,
          faction: factions[sheet.faction] ? factions[sheet.faction].name : sheet.faction,
          personality: sheet.personality.slice(),
          speechPattern: sheet.speechPattern,
          motives: sheet.motives,
          ties: sheet.ties.slice()
        }
      : null,
    world: loreBible.world,
    publicLore: loreFactsForTags(tags),
    questContext: pack
      ? {
          questId: context.questId,
          questState,
          conversationTags: pack.conversationTags.slice(),
          authoredLines: Object.assign({}, pack.dialogue)
        }
      : null,
    rewardHint: rewardHintForContext(context),
    allowedTopics: tags.length > 0 ? Array.from(new Set(tags)) : ["travel", "weather", "roads"],
    forbiddenTopics: loreBible.forbiddenTopics.slice(),
    fallbackLine: fallbackLineFor(questState, context.npcName || ""),
    rules: [
      "Stay in the NPC voice described by speechPattern and personality.",
      "Reference only publicLore facts and authoredLines; invent no new canon.",
      "Never promise rewards, items, locations, or mechanics beyond authoredLines.",
      "Keep lines under 360 characters and free of meta or implementation talk.",
      "When uncertain, return the fallbackLine unchanged."
    ]
  };
}

// Safety/canon gate for any assisted or generated line. Returns the line when
// it passes, otherwise the packet's deterministic fallback plus reasons.
export function validateAssistedLine(text, packet) {
  const fallback = packet && packet.fallbackLine ? packet.fallbackLine : stateFallbackLines.generic;
  const reasons = [];
  const line = typeof text === "string" ? text.trim() : "";
  if (!line) {
    reasons.push("empty line");
  }
  if (line.length > 360) {
    reasons.push("line exceeds 360 characters");
  }
  for (const rule of forbiddenLinePatterns) {
    if (rule.pattern.test(line)) {
      reasons.push(rule.reason);
    }
  }
  const ok = reasons.length === 0;
  return { ok, reasons, line: ok ? line : fallback };
}

// Review log for assisted/generated conversations (Phase 3 requirement).
// Bounded, local-only, and safe in non-browser environments.
const assistedLogStorageKey = "ironholdAssistedDialogueLogV1";
const assistedLogLimit = 40;
const memoryAssistedLog = [];

function assistedLogStorage() {
  try {
    if (typeof localStorage !== "undefined" && localStorage) {
      return localStorage;
    }
  } catch (error) {
    // Storage blocked (private mode or non-browser); fall back to memory.
  }
  return null;
}

export function readAssistedConversationLog() {
  const storage = assistedLogStorage();
  if (!storage) {
    return memoryAssistedLog.slice();
  }
  try {
    const raw = storage.getItem(assistedLogStorageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

export function logAssistedConversation(entry) {
  const record = {
    at: new Date().toISOString(),
    npcName: entry && entry.npcName ? String(entry.npcName) : "",
    questId: entry && entry.questId ? String(entry.questId) : "",
    questState: entry && entry.questState ? String(entry.questState) : "",
    requested: entry && entry.requested ? String(entry.requested).slice(0, 360) : "",
    delivered: entry && entry.delivered ? String(entry.delivered).slice(0, 360) : "",
    usedFallback: !!(entry && entry.usedFallback),
    reasons: entry && Array.isArray(entry.reasons) ? entry.reasons.slice(0, 6) : []
  };
  const storage = assistedLogStorage();
  if (!storage) {
    memoryAssistedLog.push(record);
    if (memoryAssistedLog.length > assistedLogLimit) {
      memoryAssistedLog.splice(0, memoryAssistedLog.length - assistedLogLimit);
    }
    return record;
  }
  try {
    const log = readAssistedConversationLog();
    log.push(record);
    storage.setItem(assistedLogStorageKey, JSON.stringify(log.slice(-assistedLogLimit)));
  } catch (error) {
    // Storage write failed; the record still returns for caller-side review.
  }
  return record;
}

export function clearAssistedConversationLog() {
  memoryAssistedLog.length = 0;
  const storage = assistedLogStorage();
  if (storage) {
    try {
      storage.removeItem(assistedLogStorageKey);
    } catch (error) {
      // Ignore storage failures on clear.
    }
  }
}

// ---------------------------------------------------------------------------
// Local deterministic responder (player-input-driven dialogue)
// ---------------------------------------------------------------------------
// Only approved dialogue and live task data can reach the reply. Typed
// questions stay in the open conversation. Never persist them to the review log.

// Optional, config-gated hook for a future real generator. Inert by default:
// no generator is registered and the flag is off, so the local responder runs.
// A future backend-backed slice can call setAssistedDialogueGenerator() and
// flip enableExternalGenerator; any generated line still passes through
// validateAssistedLine() and falls back deterministically on failure/throw.
export const assistedDialogueConfig = {
  enableExternalGenerator: false
};

let externalAssistedGenerator = null;

export function setAssistedDialogueGenerator(generator) {
  externalAssistedGenerator = typeof generator === "function" ? generator : null;
}

// Match subjects before broad conversational cues. “Where do I find greenfire?”
// asks for directions. A verb such as “find” alone tells us nothing about pay.
const errands = {
  herbs: {
    topic: /\b(greenfire|herbs?|stems?|green lights?)\b/,
    where: "Gather six glowing greenfire stems on the cold lake shores. Save the cream flowers for brewing."
  },
  raiders: {
    topic: /\b(raiders?|roaming threats?|bandits?)\b/,
    where: "Defeat eight roaming threats. Try the road bends past the meadow fields. Any roaming foe counts."
  },
  villages: {
    topic: /\b(villages?|settlements?|hearths?)\b/,
    where: "Visit three settlements. Start with East and West Meadow. Places you’ve already found count."
  },
  horse: {
    topic: /\b(horses?|oats?|saddle)\b/,
    where: "Gather four bundles of wild oats south of East Meadow and return to the stables for a horse."
  },
  spiders: {
    topic: /\b(spiders?|webs?)\b/,
    where: "Clear five dune spiders from the well paths in Amber Dunes. Check the shade near the old wells."
  },
  dragons: {
    topic: /\bdragons?\b/,
    where: "Climb into the Dragonspine passes and bring down two mountain dragons. Watch the skyline as you crest each ridge."
  },
  wisps: {
    topic: /\b(wisps?|fen lights?)\b/,
    where: "Follow the plank roads through Mistfen and banish four wisps. A lantern stays put. A wisp drifts against the wind."
  },
  bogRelics: {
    topic: /\b(bells?|relics?|reeds?)\b/,
    where: "Recover three shrine bells in Mistfen. Step close to the glimmers under the reeds."
  },
  briarStalkers: {
    topic: /\b(rootmaws?|briarbacks?|timber road|stalkers?|pathcraft)\b/,
    where: "Clear six rootmaws along the timber road in Briarfall Woods. Return for your kits and Pathcraft."
  },
  skyDrake: {
    topic: /\b(drakes?|eggs?|clutch|brood|hatchlings?|skyhatched|dragon embers?|hatch|hatching|feathers?)\b/,
    where: "Rescue one warm egg from Dragonspine on foot. Slay a wild dragon for its ember, hatch it at the red pennant on Frostspire Pass, lead the little one uphill and race it home."
  },
  duneCourser: {
    topic: /\b(coursers?|water ?skins?|well road)\b/,
    where: "Find five waterskin caches along the Amber Dunes well-road. Bring them to the oasis for a Dune Courser."
  },
  watchBells: {
    topic: /\b(bells?|watch|seals?)\b/,
    where: "Stand still on each lit seal on foot. Sound the north gate bell, then the garden bell, then the keep bell."
  },
  quickstep: {
    topic: /\b(footwork|marks?|quickstep|practi[cs]e)\b/,
    where: "Start on the gold mark in the northeast yard, then follow the light. Cross all four on foot in twelve seconds. Return to the start to retry."
  },
  cityWrits: {
    topic: /\b(waystones?|writs?|wayfinder beacon|crownford drill)\b/,
    where: "Walk around the Wayfinder Beacon in Crownford. Step close to the glowing writ at each of the four waystones."
  },
  citySanctuary: {
    topic: /\b(lamps?|sanctuary|church)\b/,
    where: "Approach the three sanctuary lamps in Crownford’s church district to relight them."
  },
  roadwardenTack: {
    topic: /\b(waymarks?|tack|shoes?|posts?)\b/,
    where: "Ride through four waymarks at the Crownring gate, Crownford road, meadow fork and mountain approach."
  },
  crownringTrial: {
    topic: /\b(first bell|trial|wave one|first wave)\b/,
    where: "Enter the Crownring and clear one wave. Retire at the bell to keep your bonus, then return for the arena kits."
  }
};

const passingTalk = [
  [/\b(infirmary|physicker)\b/, "infirmary"],
  [/\b(crownford|city|castle)\b/, "crownford"],
  [/\b(briarfall|briar|woods|forest)\b/, "briar"],
  [/\b(mistfen|swamp|planks?)\b/, "swamp"],
  [/\b(desert|dunes?)\b/, "desert"],
  [/\b(mountains?|dragonspine|peaks?)\b/, "mountains"],
  [/\b(knights?|rangers?|wizards?|sentinels?|classes?|combat)\b/, "classes"],
  [/\b(roads?|travel)\b/, "roads"],
  [/\b(ironhold|valley|meadows?|homestead)\b/, "valley"]
];

const serviceEntries = {
  "Mason Vale": bellwater.name,
  [bellwater.keeper]: bellwater.name,
  [siltwell.keeper]: siltwell.name,
  "Steward Bryn": "Crownring"
};

const sigils = [
  [/\b(redraws?|rerolls?|re rolls?)\b/, "Discover beacons out in the valley. The first, third and fifth each earn you another redraw every run. Save one for a bad hand."],
  [/\b(blood|oaths?)\b/, "Blood Oath speeds foes by 15% and adds a spider behind you. Retire between waves to keep the extra XP."],
  [/\b(sigils?|draft|stone ward|wolf fang|far star)\b/, "One sigil at a time. Every five waves you can keep it or replace it. Try Wolf Fang up close, Far Star at range or Stone Ward for protection. In company, the host chooses."],
  [/\b(retire|bank|bonus|yield|leave|quit|exit|lose|fall|dying|die|payout|xp|flawless)\b/, "Each clear banks base XP. Lose no health for a flawless bonus. Retire between waves to keep bonuses. Fall or yield mid-wave and you lose them."]
];

const delveTips = {
  tide: {
    route: "Bellwater Underworks lies northeast of Crownford.",
    foes: "Raiders, a bog lurker and a bell diver. When the diver winds up its wave, step inside the ring.",
    cache: "Search both side channels. The cache lies beyond the altar."
  },
  sun: {
    route: "Siltwell Cistern lies southeast of Amber Dunes village.",
    foes: "Dune spiders, a sand viper and two sun scorpions. Sidestep their stings and watch for a fan of venom.",
    cache: "Circle back toward the entrance for the cache."
  },
  frost: {
    route: "Follow the trail west from Dragonspine village, then turn south to Rimehorn Sanctum.",
    foes: "Bonewardens, wisps and two frost harts. Move out of the circle when a hart marks your feet.",
    cache: "Clear a path through the middle first. The cache holds a weapon for each hero."
  }
};

function delveReply(query, plan, wantsReward) {
  const tip = delveTips[plan.theme];
  if (/\b(secrets?|caches?|chests?|vault|puzzle|seals?|doors?|sluices?|wheels?|dawn|dusk|braziers?|boots|mantle|gear|weapons?|apparel|kits?)\b/.test(query)) {
    return plan.hint + " " + tip.cache;
  }
  if (wantsReward || /\b(altar|claim|clear bonus|first clear|loot|xp|rewards?)\b/.test(query)) {
    const { health, guard, mana } = plan.firstClearBoon;
    const next = delves[delves.indexOf(plan) + 1];
    return "Defeat all guardians. Each of you must claim the altar for " + plan.clearXp + " XP. First claim adds "
      + health + " health and " + (guard === mana ? guard + " to your class resource" : guard + " Guard or " + mana + " Magica, Focus or Vigor") + "."
      + (next ? " Check the Map for " + next.name + "." : "");
  }
  if (/\b(fall|lose|die|death)\b/.test(query)) {
    return "Fall and you wake in a churchyard. You keep your gear and levels, but lose a quarter of this level’s progress, up to 60 XP.";
  }
  if (/\b(inside|expect|down there|dangers?|monsters?|enemies|threats?|fight|beasts?|guardians?|diver|scorpions?|harts?)\b/.test(query)) {
    return tip.foes;
  }
  if (/\b(enter|entry|join|open|locked|closed|blocked|start|go in|get in|let me in|friends?|together|party|alone|solo|host|retreat|out|exit|quit|yield|leave|service)\b/.test(query)) {
    return "Walk in or out through the arch, alone or together. Each traveler can leave at any time.";
  }
  if (/\b(dungeons?|chamber|cistern|siltwell|bellwater|underworks|rimehorn|sanctum|where|directions?|help|what do you do|how does it work)\b/.test(query)) {
    return tip.route + " " + plan.hint;
  }
  return null;
}

function serviceReply(query, context, service, wantsReward) {
  if (service === "drill") {
    if (/\b(again|repeat|practice|practise|quickstep|footwork|drill|run|help|what now)\b/.test(query)) {
      return "Run Quickstep again to beat your best time. Start on the gold mark, on foot. The prize was for your first run.";
    }
    return null;
  }
  if (service !== "Crownring") {
    const plan = delves.find(site => site.name === service);
    return plan ? delveReply(query, plan, wantsReward) : null;
  }
  if (wantsReward && errands.crownringTrial.topic.test(query)) return null;
  const rule = sigils.find(([pattern]) => pattern.test(query));
  if (rule) return rule[1];
  if (wantsReward) return null; // Bryn also offers a one-time trial.
  if (/\b(enter|entry|join|open|locked|closed|blocked|start|go in|get in|let me in|friends?|together|party|host|why cant|service)\b/.test(query)) {
    if (context.serviceBlocked) return "I can’t open " + service + " for you now. Gather outside with your host and wait for the current fight to end.";
    return "Enter " + service + " here. When the host is playing, any party member can start the fight for everyone.";
  }
  if (/\b(arena|crownring|ring|waves?|inside|help|what do you do|how does it work)\b/.test(query)) {
    return "Enter the Crownring here. Choose a sigil for five waves, then keep it or replace it. Retire between waves to keep your bonus. You can enter again after the trial.";
  }
  return null;
}

// Longest names first. Rowan trains horses. Rowan Vale keeps writs.
function words(value) {
  return value.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

const aliases = [
  ["marshal", "Marshal Rowan Vale"], ["rowan vale", "Marshal Rowan Vale"],
  ["marshal vale", "Marshal Rowan Vale"], ["mason", "Mason Vale"],
  ["scout", "Bellwater Scout"], ["thorn", "Edda Thorn"], ["sister", "Sister Edda"],
  ["pell", "Quartermaster Pell"], ["quartermaster", "Quartermaster Pell"],
  ["maud", "Physicker Maud"], ["physicker", "Physicker Maud"],
  ["bryn", "Steward Bryn"], ["steward", "Steward Bryn"],
  ["captain", "Captain Orrin"], ["orrin", "Captain Orrin"],
  ["watchkeeper", "Watchkeeper Linn"], ["linn", "Watchkeeper Linn"],
  ...Object.entries(villagerLeads).flatMap(([name, { role }]) => [[words(name), name], [words(role), name]])
].sort(([a], [b]) => b.length - a.length);

const guideByTask = new Map(Object.values(npcVoiceSheets)
  .filter(sheet => sheet.questId).map(sheet => [sheet.questId, sheet.name]));

function answer(matched, text, targetNpc = null) {
  return { matched, text, targetNpc };
}

function horseFirst(context) {
  if (context.npcName === "Rowan") return answer("quest", "You’ll need my horse before Pell can fit the tack. " + taskReply(context, errands.horse, false).text);
  const reply = directions("Rowan", context);
  reply.text = "You’ll need Rowan’s horse for the tack. " + reply.text;
  return reply;
}

function directions(name, context, wantsReward = false) {
  const { place, questId } = npcVoiceSheets[name];
  const { role } = villagerLeads[name];
  if (!context) return answer("person", "Find " + name + ", the " + role.toLowerCase() + ", " + place + ".", name);
  const job = context.jobs?.find(entry => entry.name === name);
  const state = job?.state ?? (name === context.employer ? context.employerState : null);
  const reward = wantsReward && (job?.reward || requests[questId]?.[1]);
  const prize = reward ? " " + reward + "." : "";
  if (job?.locked && questId === "roadwardenTack") return horseFirst(context);
  if (state === "ready") return answer("lead", name + " has your reward. You’ll find them " + place + "." + prize, name);
  if (state === "done") {
    const after = questId === "quickstep" ? " Ask for another run to beat your best."
      : questId === "crownringTrial" ? " You can still enter the Crownring."
      : ["horse", "skyDrake", "duneCourser"].includes(questId) ? " Call your mount from the stables." : "";
    return answer("lead", "You’ve already collected the reward from " + name + "." + prize + after, name);
  }
  if (job?.surveyed) return answer("lead", "You’ve mapped enough settlements. Visit Sella at the homestead to accept the task and claim your reward." + prize, name);
  if (state === "active") {
    const details = reward ? prize : job?.reminder ? " “" + job.reminder + "”"
      : " " + (errands[questId]?.where || "Track the next objective.");
    return answer("lead", "You’re working for " + name + "." + (job?.progress ? " " + job.progress + "." : "") + details, name);
  }
  const service = serviceEntries[name];
  const hint = service === "Crownring" ? "Ask to enter the Crownring."
    : service ? "Ask about " + service + "." : merchants.has(name) ? "Choose Trade to see the wares." : errands[questId]?.where;
  return answer("lead", "Find " + name + " " + place + "." + (prize || (hint ? " " + hint : "")), name);
}

function taskReply(context, task, status) {
  const { questState, progress, reward, questLine, objective } = context;
  if (questState === "ready") return answer("status", "That’s everything. Claim your reward here." + (reward ? " " + reward + "." : ""));
  if (questState === "done") return answer("status", "You’ve completed this job and collected the reward. Ask me for another lead.");
  if (context.surveyed) return answer("status", (progress ? progress + ". " : "") + "You’ve mapped enough settlements already. Accept the task here, then claim your reward.");
  const details = context.trial || task?.where || objective || questLine;
  if (status && progress) {
    const left = context.remaining > 0 && !context.trial ? context.remaining + " left. " : "";
    const tip = questState === "available" ? "Accept the task here to begin." : left + (context.reminder || details);
    return answer("status", progress + ". " + tip);
  }
  const start = questState === "available" ? "Accept the task here. " : "";
  return answer(status ? "status" : "quest", start + details);
}

function selectCanonResponse(input, context, packet) {
  const { npcName: name, questId, biome, questState, locked } = context;
  const task = Object.hasOwn(errands, questId) ? errands[questId] : null;
  const job = !!(task || context.questLine || context.objective);
  const service = Object.hasOwn(serviceEntries, name) ? serviceEntries[name] : context.serviceType === "drill" ? "drill" : null;
  const contact = Object.hasOwn(villagerLeads, name) ? villagerLeads[name] : null;
  const next = Object.hasOwn(context, "employer") ? context.employer : contact?.leads[0];
  const place = npcVoiceSheetFor(name)?.place;
  let query = words(input.slice(0, 360)).replace(/^(?:please |hey |hi |hello )/, "");
  // Strip a salutation without turning “Rowan Vale” into “Vale”.
  const address = aliases.find(([key]) => query === key || query.startsWith(key + " "));
  if (address && address[1] === name && address[0] !== query && !/^roadwarden (blade|bow|glaive)\b/.test(query)) {
    query = query.slice(address[0].length + 1);
  }
  const fact = id => loreBible.facts.find(fact => fact.id === id).text;
  function lead(wantsReward = false) {
    if (!next) return answer("finished", "No other jobs open. Try a Crownring run or a dungeon.");
    return directions(next, context, wantsReward);
  }
  // Rimehorn has no keeper. Give the trail and a clue directly.
  if (/\b(rimehorn|sanctum|frost harts?|rimeglass|rimeguard|snowfin|glacier trident)\b/.test(query)
      || /\bbraziers?\b/.test(query)
      || (/\bdungeons?\b/.test(query) && (/\b(dragonspine|mountains?)\b/.test(query)
        || (biome === "mountain" && !/\b(amber|dunes?|desert|siltwell|cistern|bellwater|underworks|crownford)\b/.test(query))))) {
    return answer("service", delveReply(query, rimehorn, false) || delveTips.frost.route);
  }
  if (/\b(tideguard|dune boots)\b/.test(query)) {
    const site = query.includes("tideguard") ? bellwater : siltwell;
    return answer("service", site.name + ". " + delveReply("cache", site, false), site.keeper === name ? null : site.keeper);
  }
  // Equipment names take priority over shared titles such as Roadwarden.
  const gear = /\b(roadwarden (blade|bow|glaive)|wayfinder focus|road gear|road kits?)\b/.test(query) ? "Torren"
    : /\b(briarfall kits?|briarfall bill|briar focus|briarstring|hookblade|pathcraft)\b/.test(query) ? "Edda Thorn"
    : /\b(crownring kits?|maul|recurve|partisan|stormcall)\b/.test(query) ? "Steward Bryn"
    : /\b(crownford drill)\b/.test(query) ? "Marshal Rowan Vale"
    : /\b(gear|weapons?|kits?)\b/.test(query) && !service && !/\b(arena|crownring|briarfall|bellwater|siltwell)\b/.test(query) ? "Torren" : null;
  if (gear && gear !== name && !/\b(your|this quest)\b/.test(query)) {
    return directions(gear, context, true);
  }
  const reward = /\b(rewards?|pay|pays|payment|prize|paid|loot|earn|boons?|perks?|kits?|gear|buffs?|weapons?|what (do i|will i|can i|will we|do we|would i) get|whats in it|worth it|give me|in return|xp|youll earn|how many crowns)\b/.test(query);
  const status = /\b(progress|status|left|remaining|finished|enough|done|how many|how much more|how am i doing|completed?|turn in|hand in|claim|ready)\b/.test(query);
  const padded = " " + query + " ";
  const mention = aliases.find(([key]) => padded.includes(" " + key + " "));
  if (!gear && mention && mention[1] !== name) {
    const aboutJob = reward || status || /\b(quests?|work|tasks?|jobs?)\b/.test(query);
    return directions(mention[1], aboutJob ? context : null, reward);
  }
  if (!mention && /\bedda\b/.test(query) && !name?.includes("Edda")) {
    return answer("person", "Sister Edda tends the sanctuary in Crownford. Edda Thorn keeps the timber road in Briarfall. Which one?");
  }
  const askingByName = !gear && mention && (query === mention[0] || /\b(who is|whos|wheres|where is|tell me about)\b/.test(query));
  const askingRole = /\b(who are you|who r u|your name|your job|your role|your profession|your trade|what do you do|introduce yourself|about yourself|who are ya)\b/.test(query);
  if (contact && (askingByName || askingRole)) {
    const identity = "I’m " + name + ", the " + (context.role || contact.role).toLowerCase() + " " + place + ".";
    const hint = questState === "ready" ? "You’ve done the work. Claim your reward here."
      : service ? serviceReply("help", context, service, false)
      : task && !locked && questState !== "done" ? taskReply(context, task, false).text : contact.greeting;
    return answer("role", identity + " " + hint);
  }
  if (/\b(where are we|where am i|this place|where is this)\b/.test(query) && place) {
    return answer("role", "You’re " + place + ". " + contact.greeting);
  }
  if (questId === "skyDrake" && /\bhow many eggs?\b/.test(query)) {
    if (questState === "ready" || questState === "done") return taskReply(context, task, true);
    return answer("quest", context.trial ? "Just one egg. " + context.trial : task.where);
  }
  if (context.trial && !reward && /\b(heat|fire|shell|embers?|race|racing|follow|lead the (drake|hatchling))\b/.test(query)) {
    return taskReply(context, task, false);
  }
  if (/\b(another lead|lead|leads|who else|who next|anyone else|other work|other jobs|rumou?rs?|news|gossip)\b/.test(query)) return lead();

  const where = /\b(where|wheres|find|look for|directions?|locate|location|how to get|how do i get|show me)\b/.test(query);
  const help = /\b(quests?|tasks?|jobs?|work|objective|mission|errands?|whats? next|what now|what (can|should|do|must) (i|we) do|what do you need|how can i help|need help|help me|can you help|can i help|how to start)\b/.test(query)
    || /^(help|what|how|why|more|hi|hello|hey|greetings|thanks|good morning|good day|any tips|advice)$/.test(query);

  if (/\b(potions?|valley herbs?|cream flowers?|brewing|brew|medicines?|supplies|resupply|heal|healing|healers?|medic|wounded|hurt|restore health|pouch|benches|bench)\b/.test(query) && !reward) {
    return answer("supplies", fact("brewing"));
  }
  if (/\b(star ?whale|moonwake|observatory)\b/.test(query)) {
    return answer("mounts", "At Moonwake Observatory in the far north, restore all three star charts to ride the Starwhale. Catch all 20 stars in one flight to keep it.");
  }
  if (/\b(stags?|hoofprints?|antler crown)\b/.test(query)) {
    return answer("mounts", "Ask at the stables to follow the Silver Stag. Go on foot and stand still beside each print. Follow all three trails, silver, gold and violet, to earn its trust.");
  }
  if (/\b(fly|flying|flight|hidden mountains)\b/.test(query)) {
    return answer("mounts", "Ride a Skyhatched Drake or Starwhale and climb above the clouds. Brunna tends drakes at Frostspire Pass. The Starwhale waits at Moonwake Observatory.", name === "Brunna" ? null : "Brunna");
  }
  if (/\b(markets?|treasure|shops?|merchants?|traders?|vendors?|where (can i |to )?trade|outfits?|mount armor|barding)\b/.test(query)
      || (/\bcrowns?\b/.test(query) && !reward)) {
    return answer(merchants.has(name) ? "service" : "lore:market", fact("market"));
  }
  if (/\b(fast travel|beacons?|goldsail|briar arch|frostspire|sun wheel|teleport)\b/.test(query) && !/\b(wayfinder|writs?|waystones?|redraws?|drakes?|eggs?)\b/.test(query)) {
    return answer("travel", fact("beacons"));
  }
  const dungeon = /\bdungeons?\b/.test(query);
  if (/\b(bellwater|underworks|grate)\b/.test(query) || (dungeon && /\bcrownford\b/.test(query))) {
    if (service !== bellwater.name) return directions(bellwater.keeper, context);
  } else if (/\b(siltwell|cisterns?)\b/.test(query) || (dungeon && /\b(amber dunes|desert)\b/.test(query))) {
    if (service !== siltwell.name) return directions(siltwell.keeper, context);
  } else if (dungeon && service !== siltwell.name && service !== bellwater.name) {
    return directions(biome === "desert" ? siltwell.keeper : bellwater.keeper, context);
  }

  // A place can host several jobs. Resolve the named task before a generic
  // bell, arena, reward or progress question defaults to the speaker.
  const bells = /\bbells?\b/.test(query);
  const subject = errands.skyDrake.topic.test(query) || /\bembers?\b/.test(query) ? "skyDrake"
    : /\b(footwork|quickstep|practice yard|training drill)\b/.test(query) ? "quickstep"
    : /\b(tack|waymarks?)\b/.test(query) ? "roadwardenTack"
    : errands.crownringTrial.topic.test(query) ? "crownringTrial"
    : bells && /\b(crownford|city|watch|keep|garden|north gate)\b/.test(query) ? "watchBells"
    : bells && /\b(mistfen|shrine|reeds?|swamp|fen)\b/.test(query) ? "bogRelics"
    : /\b(stables?|horses?|oats?)\b/.test(query) ? "horse" : null;
  if (subject && subject !== questId) return directions(guideByTask.get(subject), context, reward);
  if (!subject && /\b(crownring|arena|sigils?|blood oath|redraws?)\b/.test(query) && service !== "Crownring") return directions("Steward Bryn");

  if (service && !gear) {
    const reply = serviceReply(query, context, service, reward);
    if (reply) return answer("service", reply);
  }
  if (!subject && !gear && !task?.topic.test(query)) {
    for (const [id, { topic }] of Object.entries(errands)) {
      const giver = guideByTask.get(id);
      if (giver !== name && topic.test(query)) return directions(giver, context, reward);
    }
  }
  if (job && locked && !reward && (help || status || where || task?.topic.test(query) || /\b(locked|unlock|blocked|cant)\b/.test(query))) {
    return horseFirst(context);
  }
  if (reward || gear) {
    if (!job) return lead(true);
    const payout = context.reward || requests[questId]?.[1];
    if (!payout) return answer("reward", packet.rewardHint);
    const prefix = questState === "done" ? "Already collected. " : questState === "ready" ? "Claim it here. " : locked ? "Requires a horse. " : "On completion, you earn ";
    return answer("reward", prefix + payout + ".");
  }
  if (job && status) return taskReply(context, task, true);
  if (subject || task?.topic.test(query)) return taskReply(context, task, false);
  if (/\b(mounts?|ride|riding)\b/.test(query)) return name === "Rowan" ? taskReply(context, task, false) : directions("Rowan", context);
  if (/\b(buy|trade)\b/.test(query)) return answer(context.serviceType === "market" ? "service" : "lore:market", fact("market"));
  if (/\b(dangers?|dangerous|safe|threats?|enemies|monsters?|watch out)\b/.test(query)) {
    return answer("bark:warning", ambientLineFor({ npcName: name, biome, mood: "warning" }));
  }
  const topic = passingTalk.find(([pattern]) => pattern.test(query));
  if (topic) return answer("lore:" + topic[1], fact(topic[1]));
  if (help || status || /^(where|where to|where (are they|is it|should i go|do i go|do i look|to go|can i find (it|them)|do i find (it|them))|directions|what do you want)$/.test(query)) {
    if (job && !(questState === "done" && help)) return taskReply(context, task, status);
    if (service) return answer("service", serviceReply("help", context, service, false));
    return lead();
  }
  const options = service ? "how to enter or what’s inside" : job ? "where to go or what you’ll earn" : "who has work or where to brew potions";
  return answer("fallback", "I don’t know that one. Ask me " + options + ".");
}

// Resolve against the live task state. A route is a suggestion only.
// Accepting work, entering activities and picking a route remain explicit.
export function respondToPlayerInput(input, context = {}) {
  const sheet = npcVoiceSheetFor(context.npcName);
  context = { questId: sheet?.questId, biome: sheet?.biome, ...context };
  const packet = buildLorePacket(context);
  let targetNpc = null;
  const requested = typeof input === "string" ? input.trim() : "";

  let candidate = null;
  let source = "local";
  let matched = "fallback";

  // Optional future generator path: config-gated, inert by default.
  if (assistedDialogueConfig.enableExternalGenerator && externalAssistedGenerator) {
    try {
      const generated = externalAssistedGenerator(requested, packet, context);
      if (typeof generated === "string" && generated.trim()) {
        candidate = generated;
        source = "generator";
        matched = "generator";
      }
    } catch (error) {
      candidate = null; // any failure falls through to the local responder
    }
  }

  if (candidate === null) {
    const local = selectCanonResponse(requested, context, packet);
    candidate = local.text;
    matched = local.matched;
    targetNpc = local.targetNpc;
  }

  // Empty/no-match candidates resolve to the deterministic fallback line, which
  // is itself validated for consistency.
  const toValidate = candidate && candidate.trim() ? candidate : packet.fallbackLine;
  const result = validateAssistedLine(toValidate, packet);
  const usedFallback = matched === "fallback" || !candidate || !result.ok;
  const delivered = result.line;

  return {
    text: delivered,
    usedFallback,
    matched,
    source,
    targetNpc: usedFallback ? null : targetNpc,
    reasons: result.reasons,
    packetVersion: packet.packetVersion
  };
}

// Suggested intent topics for the dialogue UI. Deterministic, lore-safe labels
// the player can pick instead of typing. Each maps to a natural-language query
// the responder already understands.
export function suggestedTopicsFor(context = {}) {
  const name = context.npcName;
  const job = context.questId || npcVoiceSheetFor(name)?.questId || context.questLine;
  const ring = name === "Steward Bryn";
  const dungeon = context.serviceType === "dungeon" || (!ring && Object.hasOwn(serviceEntries, name));
  const topics = [];
  const add = (label, query) => topics.push({ label, query });
  if (dungeon) {
    add("Guardians", "What’s inside?");
    add("Altar", "How do we claim the altar?");
    add("Vault", "How do I open the vault?");
    add("Party", "Can I enter alone?");
  } else if (ring) {
    add("Sigils", "How do sigils work?");
    add("Blood Oath", "What’s the Blood Oath?");
    add("Bonus XP", "When should I retire?");
    add("Trial", "What’s the first bell trial?");
  } else if (context.serviceType === "drill") {
    add("Quickstep", "How do I run Quickstep again?");
    add("Local work", "Who else has work?");
    add("Trial", "Where is the Crownring?");
    add("Potions", "How do I brew potions?");
  } else if (job && context.questState !== "done") {
    if (context.locked) add("Get a horse", "Where can I get a horse?");
    else if (context.questState === "ready") add("Turn in", "Where do I turn in?");
    else add("Where to?", "Where should I go?");
    add("Reward", "What do I earn?");
    if (context.questState === "active") add("Progress", "How many are left?");
    else if (name === "Kael") add("Rimehorn", "Where is Rimehorn?");
    else add("Supplies", "Where can I brew potions?");
    add("Other work", "Who else has work?");
  } else {
    add("Local work", "Who else has work?");
    add("Potions", "How do I brew potions?");
    if (npcVoiceSheetFor(name)?.biome === "mountain") add("Rimehorn", "Where is Rimehorn?");
    else add("Fast travel", "How does fast travel work?");
    add("Mounts", "Where can I get a horse?");
  }
  return topics;
}
