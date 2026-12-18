// Each design enters the market at the same level for all four heroes.
export const kitColors = {
  cinder:0xff7318, gale:0x25d6c1, storm:0x3d9cff, rime:0x6de2ff, thorn:0x80c73e,
  dawn:0xffc333, dusk:0xe82d51, stone:0xb77348, echo:0xb58bff, void:0xa768ff
};

export const ARC_DAMAGE = 10;
export const GALE_GAIN = 4;
export const galeRange = character => character === "knight" || character === "sentinel" ? 2 : 5;

// Keep base attacks competitive with the quest weapons available at each
// price tier. Conditional damage (burns, arcs, finishers) stays separate.
const primaryBonus = {
  knight:"slashDamageBonus", wizard:"lightningDamageBonus",
  ranger:"arrowDamageBonus", sentinel:"thrustDamageBonus"
};
const offers = {
  cinder: { level:4, bonus:0, price:85 },
  gale:   { level:6, bonus:1, price:110 },
  storm:  { level:10, bonus:1, price:145 },
  rime:   { level:12, bonus:2, price:165 },
  thorn:  { level:14, bonus:2, price:195 },
  dawn:   { level:16, bonus:2, price:220 },
  dusk:   { level:18, bonus:2, price:245 },
  stone:  { level:22, bonus:3, price:285 },
  echo:   { level:24, bonus:2, price:320 },
  void:   { level:28, bonus:4, price:365 }
};
const stoneSummary = "+13 damage during a windup or double damage through a guard";
const duskSummary = "Deal 14 extra damage to foes below 40% health";
const designs = {
  knight: {
    cinder:["Emberbrand", "slash", "Slashes burn the target for 6 damage over 1.5 s", "3 ticks of 2 damage", {}],
    gale:["Kestrel Saber", "slash", `Slashes within ${galeRange("knight")} m push foes back and restore ${GALE_GAIN} extra Guard`, "−0.2 m Slash reach", {slashRange:2.55}],
    storm:["Thunderedge", "slash", `Slash arcs to a second foe within 5 m for ${ARC_DAMAGE} damage`, "One arc per attack", {}],
    rime:["Iceglass", "slash", "Slashes slow pursuit for 1.8 s (45% on land, 42% in the sky)", "−2 Guard per hit · +0.2 m reach", {guardOnSlashHit:4, slashRange:2.95}],
    thorn:["Briar Saw", "bash", "Slash → Bash on the same foe within 3 s deals 19 extra damage", "Bash costs 34 Guard before perks", {bashGuardCost:34}],
    dawn:["First Light", "precise", "Ripostes restore 6 HP once per foe", "−8 max Guard", {kitGuardBonus:-8}],
    dusk:["Red Crescent", "any", duskSummary, "−4 Bash damage", {bashDamageMin:14}],
    stone:["Quarry Cleaver", "any", stoneSummary, "−5% move speed · +6 HP", {kitMoveSpeedMul:.95,kitHealthBonus:6}],
    echo:["Twin Vow", "slash", "Two slashes on the same foe within 2.4 s deal 13 extra damage", "−3 Guard per hit", {guardOnSlashHit:3}],
    void:["Hollow Star", "bash", "Bash draws up to 3 foes within 5 m toward the target", "31 Guard before perks", {bashGuardCost:31}]
  },
  wizard: {
    cinder:["Kiln Staff", "precise", "Overloads burn the target for 6 damage over 1.5 s", "Weaker bolt homing", {lightningTurnRate:.52}],
    gale:["Windchime", "lightning", `Bolts within ${galeRange("wizard")} m push foes back and restore ${GALE_GAIN} extra Magica`, "Weaker homing", {lightningTurnRate:.42}],
    storm:["Forked Sky", "lightning", `Bolt arcs to a second foe within 5 m for ${ARC_DAMAGE} damage`, "One arc per attack", {}],
    rime:["Frostwick", "lightning", "Bolts slow pursuit for 1.8 s (45% on land, 42% in the sky)", "Bolts cost 20 Magica", {lightningManaCost:20}],
    thorn:["Briar Crown", "lightning", "Burst → Bolt on the same foe within 3 s deals 19 extra damage", "−4 Burst damage", {burstDamageMin:12}],
    dawn:["Sunwell", "precise", "Overloads restore 6 HP once per foe", "−10 max Magica", {kitManaBonus:-10}],
    dusk:["Bloodmoon", "any", duskSummary, "−2 Burst damage", {burstDamageMin:14}],
    stone:["Fault Rod", "any", stoneSummary, "−5% move speed · +4 HP", {kitMoveSpeedMul:.95,kitHealthBonus:4}],
    echo:["Mirror Spire", "lightning", "Two bolts on the same foe within 2.4 s deal 13 extra damage", "19 Magica per bolt", {lightningManaCost:19}],
    void:["Eventide", "lightning", "Bolt draws up to 3 foes within 5 m toward the target", "18 Magica per bolt", {lightningManaCost:18}]
  },
  ranger: {
    cinder:["Firecrest", "precise", "Full draws burn the target for 6 damage over 1.5 s", "3 ticks of 2 damage", {}],
    gale:["Swallowtail", "arrow", `Arrows within ${galeRange("ranger")} m push foes back and restore ${GALE_GAIN} extra Focus`, "−3 m/s arrow speed", {arrowSpeed:28}],
    storm:["Skywire", "precise", `A full draw arcs to a second foe within 5 m for ${ARC_DAMAGE} damage`, "One arc per attack", {}],
    rime:["Hoarfrost", "arrow", "Arrows slow pursuit for 1.8 s (45% on land, 42% in the sky)", "Quick shots cost 14 Focus", {arrowFocusCost:14}],
    thorn:["Huntsman’s Yew", "pierce", "Arrow → Flaming Arrow on the same foe within 3 s deals 19 extra damage", "36 Focus before perks", {pierceFocusCost:36}],
    dawn:["Morningstar", "precise", "Full draws restore 6 HP once per foe", "−6 max Focus", {kitManaBonus:-6}],
    dusk:["Nightjar", "any", duskSummary, "−4 Flaming Arrow damage", {pierceDamageMin:26}],
    stone:["Cragbow", "any", stoneSummary, "−5% move speed · +4 HP", {kitMoveSpeedMul:.95,kitHealthBonus:4}],
    echo:["Double Reed", "precise", "Two full draws on the same foe within 2.4 s deal 13 extra damage", "One echo per pair of hits", {}],
    void:["Black String", "precise", "A full draw pulls up to 3 foes within 5 m toward the target", "Slower arrows", {arrowSpeed:30}]
  },
  sentinel: {
    cinder:["Forge Axe", "precise", "Tip strikes burn the target for 6 damage over 1.5 s", "3 ticks of 2 damage", {}],
    gale:["Highwind", "thrust", `Thrusts within ${galeRange("sentinel")} m push foes back and restore ${GALE_GAIN} extra Vigor`, "−0.2 m Thrust reach", {thrustRange:3.4}],
    storm:["Bolt Trident", "precise", `A tip strike arcs to a second foe within 5 m for ${ARC_DAMAGE} damage`, "One arc per attack", {}],
    rime:["Winter Lance", "thrust", "Thrusts slow pursuit for 1.8 s (45% on land, 42% in the sky)", "+0.3 m reach", {thrustRange:3.9}],
    thorn:["Bramble Glaive", "thrust", "Shove → Thrust on the same foe within 3 s deals 19 extra damage", "Shove costs 20 Vigor before perks", {shoveVigorCost:20}],
    dawn:["Daybreak", "precise", "Tip strikes restore 6 HP once per foe", "−6 max Vigor", {kitManaBonus:-6}],
    dusk:["Dusk Reaper", "any", duskSummary, "−2 Shove damage", {shoveDamageMin:8}],
    stone:["Anvil Pike", "any", stoneSummary, "−5% move speed · +6 HP", {kitMoveSpeedMul:.95,kitHealthBonus:6}],
    echo:["Twin Fang", "thrust", "Two thrusts on the same foe within 2.4 s deal 13 extra damage", "+14 Skewer damage", {skewerDamageMin:66}],
    void:["Eclipse Scythe", "shove", "Shove draws up to 3 foes within 5 m toward the target", "17 Vigor before perks", {shoveVigorCost:17}]
  }
};

export const marketKits = {};
for (const [character, kits] of Object.entries(designs)) {
  for (const [affix, [name, trigger, summary, detail, tuning]] of Object.entries(kits)) {
    const { level, price, bonus } = offers[affix];
    // Skewer takes longer to recover than a thrust. Scale it with the
    // weapon so that even a well-placed tip strike leaves room for it.
    const stats = { [primaryBonus[character]]:bonus };
    if (character === "sentinel" && bonus) stats.skewerDamageMin = 52 + 2 * bonus;
    marketKits[character + "_" + affix] = {
      character, name, affix, trigger, summary, detail, level, price,
      tuning: { ...stats, ...tuning }
    };
  }
}
