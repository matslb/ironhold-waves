// Use the names on the map. The conversation picks the current task or
// service from the live NPC, so these directions still work after a turn-in.
export const villagerLeads = {
  // The first hearth
  Sella: {
    role: "Cartographer",
    greeting: "Before a long trip, see Mira for a remedy or Rowan for a horse.",
    leads: ["Mira", "Rowan"]
  },
  Mira: {
    role: "Herbalist",
    greeting: "Sister Edda tends the sanctuary lamps. Noll knows the old bells in Mistfen.",
    leads: ["Sister Edda", "Noll"]
  },
  Torren: {
    role: "Road organizer",
    greeting: "Ask the marshal about waystones or Edda Thorn about Briarfall's timber road.",
    leads: ["Marshal Rowan Vale", "Edda Thorn"]
  },

  // East Meadow
  Rowan: {
    role: "Horse trainer",
    greeting: "Pell fits a horse for distance. Saffa raises coursers for the dunes.",
    leads: ["Quartermaster Pell", "Saffa"]
  },
  Borin: {
    role: "Hay farmer",
    greeting: "Four bundles of wild oats for Rowan's horse. Six stems of greenfire for Mira.",
    leads: ["Rowan", "Mira"]
  },
  Nessa: {
    role: "Baker",
    greeting: "Our flour comes by cart. Torren watches the road and Sella maps each village.",
    leads: ["Torren", "Sella"]
  },
  Calder: {
    role: "Carter",
    greeting: "I take the timber road to Edda Thorn or the gate road to Bryn's arena.",
    leads: ["Edda Thorn", "Steward Bryn"]
  },

  // West Meadow
  Ira: {
    role: "Well tender",
    greeting: "Amara tends the dune wells. For the cistern itself, ask Ilyas at Siltwell.",
    leads: ["Amara", "Ilyas"]
  },
  Pavel: {
    role: "Beekeeper",
    greeting: "Look for greenfire along the lakes for Mira. Noll's bells glow under the fen reeds.",
    leads: ["Mira", "Noll"]
  },
  Lina: {
    role: "Letter carrier",
    greeting: "I use Sella's map on the open road. For the plank crossings, I trust Mirel.",
    leads: ["Sella", "Mirel"]
  },

  // Dragonspine
  Kael: {
    role: "Pass watcher",
    greeting: "Fork south off the west road for Rimehorn. Brunna’s red pennant marks Frostspire Pass.",
    leads: ["Brunna", "Torren"]
  },
  Ingrid: {
    role: "Shepherd",
    greeting: "At Rimehorn, move the instant a frost hart marks the ground beneath you.",
    leads: ["Kael", "Brunna"]
  },
  Sten: {
    role: "Cheesemaker",
    greeting: "Rimehorn’s braziers burn out fast. Clear a path between them before you light one.",
    leads: ["Kael", "Torren"]
  },
  Brunna: {
    role: "Roost keeper",
    greeting: "Kael knows the high passes. For a mount that runs on sand, go to Saffa.",
    leads: ["Kael", "Saffa"]
  },

  // Amber Dunes
  Amara: {
    role: "Well keeper",
    greeting: "Take the road southeast to Siltwell Cistern. Ilyas watches the entrance.",
    leads: ["Saffa", "Ilyas"]
  },
  Zala: {
    role: "Herd tender",
    greeting: "Find Amara by the village wells. Saffa keeps her coursers on the oasis edge.",
    leads: ["Amara", "Saffa"]
  },
  Omid: {
    role: "Water carrier",
    greeting: "For waterskins, ask Saffa. For the sun seals, find Ilyas at Siltwell.",
    leads: ["Saffa", "Ilyas"]
  },
  Saffa: {
    role: "Well rider",
    greeting: "Amara knows the wells. Ilyas knows the secret of Siltwell’s sealed door.",
    leads: ["Amara", "Ilyas"]
  },
  Ilyas: {
    role: "Cistern keeper",
    greeting: "Mind the scorpions. Light Dawn before Dusk to open the cache near the entrance.",
    leads: ["Bellwater Scout", "Amara"]
  },

  // Mistfen
  Mirel: {
    role: "Crossing warden",
    greeting: "Noll knows which bells lie under these reeds. Sister Edda keeps the lamps in Crownford.",
    leads: ["Noll", "Sister Edda"]
  },
  Noll: {
    role: "Relic fisher",
    greeting: "Mirel knows the planks. The Bellwater Scout knows the sluice channels.",
    leads: ["Mirel", "Bellwater Scout"]
  },
  Vessa: {
    role: "Reed cutter",
    greeting: "Pale lights over the planks? Ask Mirel. A glow under the reeds? That's Noll's business.",
    leads: ["Mirel", "Noll"]
  },

  // Briarfall
  "Edda Thorn": {
    role: "Timber warden",
    greeting: "Torren knows the meadow roads. For a steeper climb, ask Kael about Dragonspine.",
    leads: ["Torren", "Kael"]
  },
  Hollis: {
    role: "Charcoal burner",
    greeting: "Edda Thorn looks after our charcoal road. Torren sees the carts through the meadows.",
    leads: ["Edda Thorn", "Torren"]
  },
  Wren: {
    role: "Roof tender",
    greeting: "Edda Thorn knows the timber road. Brunna knows the climb to the roost.",
    leads: ["Edda Thorn", "Brunna"]
  },

  // Crownford and Bellwater
  "Watchkeeper Linn": {
    role: "Bell warden",
    greeting: "From the keep I can hear every bell in the city. Even the cracked one.",
    leads: ["Pippa", "Marshal Rowan Vale"]
  },
  Pippa: {
    role: "Market keeper",
    greeting: "Have a look under the awning. You can spend your crowns here or at Pell’s post.",
    leads: ["Watchkeeper Linn", "Quartermaster Pell"]
  },
  "Marshal Rowan Vale": {
    role: "City marshal",
    greeting: "Mason Vale can mark Bellwater on your map. Bryn oversees the Crownring trials.",
    leads: ["Mason Vale", "Steward Bryn"]
  },
  "Sister Edda": {
    role: "Lamp keeper",
    greeting: "The marshal guards the beacon. Linn keeps watch at the castle steps.",
    leads: ["Marshal Rowan Vale", "Watchkeeper Linn"]
  },
  "Mason Vale": {
    role: "Stonemason",
    greeting: "Look northeast of Crownford for Bellwater. The scout knows its sluices.",
    leads: ["Marshal Rowan Vale", "Ilyas"]
  },
  "Bellwater Scout": {
    role: "Sluice watcher",
    greeting: "Check both channels for sluice wheels. The bell diver guards the rear hall.",
    leads: ["Ilyas", "Steward Bryn"]
  },

  // The Crownring
  "Quartermaster Pell": {
    role: "Roadwarden",
    greeting: "For a dune courser, see Saffa. For a skyhatched drake, see Brunna.",
    leads: ["Saffa", "Brunna"]
  },
  "Captain Orrin": {
    role: "Footwork coach",
    greeting: "Feet first, blade second. That’s how I kept my teeth through nine seasons in the ring.",
    leads: ["Bellwater Scout", "Steward Bryn"]
  },
  "Steward Bryn": {
    role: "Arena steward",
    greeting: "Train with Captain Orrin in the east yard or take the marshal’s waystone test.",
    leads: ["Captain Orrin", "Marshal Rowan Vale"]
  },
  "Physicker Maud": {
    role: "Infirmary keeper",
    greeting: "For greenfire remedies, go to Mira. For the sanctuary lamps, see Sister Edda.",
    leads: ["Mira", "Sister Edda"]
  }
};
