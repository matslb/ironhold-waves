// Use the names on the map. The conversation picks the current task or
// service from the live NPC, so these directions still work after a turn-in.
export const villagerLeads = {
  // The first hearth
  Sella: {
    role: "Cartographer",
    greeting: "I’ve ink on both sleeves again. Which road shall we put on your map?",
    leads: ["Mira", "Rowan"]
  },
  Mira: {
    role: "Herbalist",
    greeting: "Let me see those hands. Blisters, or have you brought me herbs for the pot?",
    leads: ["Sister Edda", "Noll"]
  },
  Torren: {
    role: "Road organizer",
    greeting: "A quiet road means a noisy market. I’ll take the noise. Let’s see to your kit.",
    leads: ["Marshal Rowan Vale", "Edda Thorn"]
  },

  // East Meadow
  Rowan: {
    role: "Horse trainer",
    greeting: "Give her the open road and a loose rein. She’ll show you what those legs can do.",
    leads: ["Tilda", "Saffa"]
  },
  Tilda: {
    role: "Meadow provisioner",
    greeting: "The cart came in this morning. Have a look before the riders take their pick.",
    leads: ["Quartermaster Pell", "Torren"]
  },
  Borin: {
    role: "Hay farmer",
    greeting: "The oats grow south of Rowan’s stable. Mind where you put your boots.",
    leads: ["Rowan", "Mira"]
  },
  Nessa: {
    role: "Baker",
    greeting: "No carts, no flour. If you’ve a spare hour, see Torren about the roads.",
    leads: ["Torren", "Sella"]
  },
  Calder: {
    role: "Carter",
    greeting: "Briarfall timber’s heavy enough. Try hauling it past a rootmaw.",
    leads: ["Edda Thorn", "Steward Bryn"]
  },

  // West Meadow
  Ira: {
    role: "Well tender",
    greeting: "One bucket of grit and I grumble. Amara keeps a whole village watered in the dunes.",
    leads: ["Amara", "Ilyas"]
  },
  Pavel: {
    role: "Beekeeper",
    greeting: "My bees like the cream flowers. Leave the green ones by the lake for Mira.",
    leads: ["Mira", "Noll"]
  },
  Lina: {
    role: "Letter carrier",
    greeting: "Ink runs, you know. I wrap every letter twice before I cross Mistfen.",
    leads: ["Sella", "Mirel"]
  },

  // Dragonspine
  Kael: {
    role: "Pass watcher",
    greeting: "See the red pennant at Frostspire Pass? That’s where Brunna keeps her roost.",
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
    greeting: "Hear that whistle? A young drake trying to roar. Don’t laugh, they know.",
    leads: ["Kael", "Saffa"]
  },

  // Amber Dunes
  Amara: {
    role: "Well keeper",
    greeting: "A clean rope and a full bucket. That’s a good morning in Amber Dunes.",
    leads: ["Saffa", "Farid"]
  },
  Farid: {
    role: "Caravan outfitter",
    greeting: "Rest in the shade. I’ve got fresh gear for the long road past the wells.",
    leads: ["Amara", "Ilyas"]
  },
  Zala: {
    role: "Herd tender",
    greeting: "See the ears go up? They know Saffa’s step before I can see her on the sand.",
    leads: ["Amara", "Saffa"]
  },
  Omid: {
    role: "Water carrier",
    greeting: "Two skins for the road. One for you and one for whoever you meet out there.",
    leads: ["Saffa", "Ilyas"]
  },
  Saffa: {
    role: "Well rider",
    greeting: "Loose reins on the sand. A courser knows the way between the wells.",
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
    greeting: "Keep your lantern low. You want to see where the next plank ends.",
    leads: ["Noll", "Sister Edda"]
  },
  Noll: {
    role: "Relic fisher",
    greeting: "Hear that little echo? Even the reeds remember the old shrine.",
    leads: ["Mirel", "Bellwater Scout"]
  },
  Vessa: {
    role: "Reed cutter",
    greeting: "A sickle’s no use against a wisp. I take Mirel’s advice and stick to the planks.",
    leads: ["Mirel", "Noll"]
  },

  // Briarfall
  "Edda Thorn": {
    role: "Timber warden",
    greeting: "Sit a moment. The charcoal carts won’t be along till the saws fall quiet.",
    leads: ["Torren", "Kael"]
  },
  Hollis: {
    role: "Charcoal burner",
    greeting: "Smell the smoke? That’s my kiln. Edda Thorn keeps the timber road open for us.",
    leads: ["Edda Thorn", "Torren"]
  },
  Wren: {
    role: "Roof tender",
    greeting: "You can see Brunna’s red pennant from the pass. I’d hate to mend her roof.",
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
    greeting: "Shoulders down. Breathe. The drill saves strength for when you need it.",
    leads: ["Mason Vale", "Steward Bryn"]
  },
  "Sister Edda": {
    role: "Lamp keeper",
    greeting: "A little wick, a little oil. Enough to bring a traveller home in the dark.",
    leads: ["Marshal Rowan Vale", "Watchkeeper Linn"]
  },
  "Mason Vale": {
    role: "Stonemason",
    greeting: "That stonework northeast of town? Bellwater. Ask the scout before you go below.",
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
    greeting: "I fit tack to the horse. For armour to fit the rider, try the market here.",
    leads: ["Saffa", "Brunna"]
  },
  "Captain Orrin": {
    role: "Footwork coach",
    greeting: "Feet first, blade second. That’s how I kept my teeth through nine seasons in the ring.",
    leads: ["Bellwater Scout", "Steward Bryn"]
  },
  "Steward Bryn": {
    role: "Arena steward",
    greeting: "One ear on my bell, friend. Between waves you can take your winnings and walk.",
    leads: ["Captain Orrin", "Marshal Rowan Vale"]
  },
  "Physicker Maud": {
    role: "Infirmary keeper",
    greeting: "If you’re fit to argue, you’re fit to sit still. Show me where it hurts.",
    leads: ["Mira", "Sister Edda"]
  }
};
