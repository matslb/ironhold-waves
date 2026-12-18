// The old outposts sit on the routes from the inner villages to the five
// deep gates. Each court has its own order of trials and supporting cast.
// Route points give distance from entry, lateral offset, chamber shape and
// optionally the distance back from the chamber to the middle of a climb.
export const deepGates = [
  {
    id:"mint", name:"The Sunken Mint", level:30, biome:"meadow", x:-48,z:296, depth:80,
    rock:0x36485a, floor:0x637582, glow:0xffcf63, accent:0x5effdf, mist:0x191e32,
    boss:"The False Regent", guardian:"bonewarden", relic:"Die", trials:["sunder","refuge","scatter"],
    music:"undertow", motif:"coin", hint:"Break the Regent’s cast with repeated strikes.",
    route:[[52,-18,"vault"],[84,-19,"gallery"],[176,14,"split",34],[224,24,"terrace"],
      [260,5,"vault"],[344,-20,"court",56]],
    packs:[["barbarian","banditArcher"],["spider"],["barbarian","wisp"],["banditArcher"],["barbarian","barbarian"],["bonewarden"]],
    escort:["barbarian","banditArcher"]
  },
  {
    id:"orchard", name:"The Hollow Orchard", level:35, biome:"briar", x:340,z:-159, depth:95,
    rock:0x433353, floor:0x5a6263, glow:0xf994e4, accent:0xaff45b, mist:0x26182b,
    boss:"Bramblehide", guardian:"briarBeast", relic:"Seed", trials:["scatter","sunder","haven"],
    music:"glowroot", motif:"bloom", hint:"Leave the thorn circles. Give allies room to escape.",
    route:[[76,21,"grotto",38],[110,12,"basin"],[144,-6,"grotto"],[222,-28,"split",4],
      [302,11,"rift",40],[340,24,"terrace"],[408,-3,"court"]],
    packs:[["spider","wisp"],["bogLurker"],["banditArcher","spider"],["wisp","wisp"],["bogLurker"],["spider","spider"],["briarBeast"]],
    escort:["spider","wisp"]
  },
  {
    id:"furnace", name:"Glasswright’s Furnace", level:40, biome:"desert", x:-327,z:-214, depth:109,
    rock:0x623548, floor:0x916151, glow:0xff7139, accent:0xffe493, mist:0x371525,
    boss:"The Molten Tail", guardian:"sunScorpion", relic:"Lens", trials:["refuge","scatter","sunder"],
    music:"amber", motif:"kiln", hint:"Overheated glass bursts outward. Shelter in the blue ring.",
    route:[[60,-22,"terrace"],[144,-4,"rift",48],[184,18,"vault"],[252,3,"split",34],
      [294,-17,"rift"],[366,-27,"basin",45],[438,7,"court"]],
    packs:[["sandViper","spider"],["bonewarden","spider"],["banditArcher","sandViper"],["spider"],["bonewarden","banditArcher"],["sandViper","spider"],["sunScorpion"]],
    escort:["sandViper","spider"]
  },
  {
    id:"keel", name:"Ferryman’s Grave", level:45, biome:"swamp", x:-344,z:185, depth:121,
    rock:0x143e4b, floor:0x446b72, glow:0x5ef9dd, accent:0xff9276, mist:0x05252a,
    boss:"The Keelbreaker", guardian:"bellDiver", relic:"Oarlock", trials:["haven","refuge","scatter"],
    music:"undertow", motif:"tide", hint:"Gather in the gold ring to share the weight of the tide.",
    route:[[60,22,"basin"],[140,-15,"split",47],[182,-28,"gallery"],[212,-14,"terrace"],
      [304,23,"split",9],[340,21,"grotto"],[396,-5,"basin",26],[472,-21,"court"]],
    packs:[["bogLurker","wisp"],["bonewarden","wisp"],["bogLurker"],["wisp","banditArcher"],["bonewarden","bogLurker"],["wisp"],["bogLurker","wisp"],["bellDiver"]],
    escort:["bogLurker","wisp"]
  },
  {
    id:"zenith", name:"The Inverted Spire", level:50, biome:"mountain", x:341,z:225, depth:138,
    rock:0x342d62, floor:0x645994, glow:0x8ddfff, accent:0xffb7fc, mist:0x171134,
    boss:"The Last Astronomer", guardian:"frostHart", relic:"Astrolabe", trials:["scatter","haven","sunder","refuge"],
    music:"blackice", motif:"star", hint:"Watch the cast. The Astronomer calls every trial in turn.",
    route:[[72,28,"vault",31],[110,16,"rift"],[178,-22,"split"],[262,10,"gallery",57],
      [300,29,"terrace"],[380,-12,"rift",24],[428,-31,"split"],[500,7,"grotto",40],
      [576,27,"court"]],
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
