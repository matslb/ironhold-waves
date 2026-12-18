// The old outposts sit on the routes from the inner villages to the five
// deep gates. Each court has its own order of trials and supporting cast.
export const deepGates = [
  {
    id:"mint", name:"The Sunken Mint", level:30, biome:"meadow", x:-48,z:296, depth:80,
    rock:0x36485a, floor:0x637582, glow:0xffcf63, accent:0x5effdf, mist:0x191e32,
    boss:"The False Regent", guardian:"bonewarden", relic:"Die", trials:["sunder","refuge","scatter"],
    music:"undertow", motif:"coin", hint:"Break the Regent’s cast with repeated strikes.",
    stations:[0,50,100,164,218,274,328], bends:[0,-16,-16,8,8,-12,0],
    packs:[["barbarian","banditArcher"],["spider"],["barbarian","wisp"],["banditArcher"],["barbarian","barbarian"],["bonewarden"]],
    escort:["barbarian","banditArcher"]
  },
  {
    id:"orchard", name:"The Hollow Orchard", level:35, biome:"briar", x:340,z:-159, depth:95,
    rock:0x433353, floor:0x5a6263, glow:0xf994e4, accent:0xaff45b, mist:0x26182b,
    boss:"Bramblehide", guardian:"briarBeast", relic:"Seed", trials:["scatter","sunder","haven"],
    music:"glowroot", motif:"bloom", hint:"Leave the thorn circles. Give allies room to escape.",
    stations:[0,54,118,166,220,278,344,396], bends:[0,14,-12,7,20,-6,-20,0],
    packs:[["spider","wisp"],["bogLurker"],["banditArcher","spider"],["wisp","wisp"],["bogLurker"],["spider","spider"],["briarBeast"]],
    escort:["spider","wisp"]
  },
  {
    id:"furnace", name:"Glasswright’s Furnace", level:40, biome:"desert", x:-327,z:-214, depth:109,
    rock:0x623548, floor:0x916151, glow:0xff7139, accent:0xffe493, mist:0x371525,
    boss:"The Molten Tail", guardian:"sunScorpion", relic:"Lens", trials:["refuge","scatter","sunder"],
    music:"amber", motif:"kiln", hint:"Overheated glass bursts outward. Shelter in the blue ring.",
    stations:[0,58,116,176,236,296,358,418], bends:[0,-17,-25,-4,17,23,8,-13],
    packs:[["sandViper","spider"],["bonewarden","spider"],["banditArcher","sandViper"],["spider"],["bonewarden","banditArcher"],["sandViper","spider"],["sunScorpion"]],
    escort:["sandViper","spider"]
  },
  {
    id:"keel", name:"Ferryman’s Grave", level:45, biome:"swamp", x:-344,z:185, depth:121,
    rock:0x143e4b, floor:0x446b72, glow:0x5ef9dd, accent:0xff9276, mist:0x05252a,
    boss:"The Keelbreaker", guardian:"bellDiver", relic:"Oarlock", trials:["haven","refuge","scatter"],
    music:"undertow", motif:"tide", hint:"Gather in the gold ring to share the weight of the tide.",
    stations:[0,52,112,172,226,286,338,392,450], bends:[0,12,-6,-18,-3,16,3,-16,3],
    packs:[["bogLurker","wisp"],["bonewarden","wisp"],["bogLurker"],["wisp","banditArcher"],["bonewarden","bogLurker"],["wisp"],["bogLurker","wisp"],["bellDiver"]],
    escort:["bogLurker","wisp"]
  },
  {
    id:"zenith", name:"The Inverted Spire", level:50, biome:"mountain", x:341,z:225, depth:138,
    rock:0x342d62, floor:0x645994, glow:0x8ddfff, accent:0xffb7fc, mist:0x171134,
    boss:"The Last Astronomer", guardian:"frostHart", relic:"Astrolabe", trials:["scatter","haven","sunder","refuge"],
    music:"blackice", motif:"star", hint:"Watch the cast. The Astronomer calls every trial in turn.",
    stations:[0,56,116,174,234,294,352,412,472,536], bends:[0,12,23,2,-17,4,18,2,-18,0],
    packs:[["bonewarden","wisp"],["banditArcher","briarBeast"],["spider","wisp"],["bogLurker"],["bonewarden","banditArcher"],["wisp","briarBeast"],["bonewarden","spider"],["wisp","wisp"],["frostHart"]],
    escort:["bonewarden","wisp"]
  }
];

export const raidRoles = {
  knight:"Bash shields the party against the next blast.",
  wizard:"Burst kindles a healing spring for nearby allies and you.",
  ranger:"Arrows mark prey for the party’s next strikes.",
  sentinel:"Shove staggers foes and breaks casts faster."
};
