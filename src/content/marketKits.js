// Each design enters the market at the same level for all four heroes.
export const kitColors = {
  cinder:0xff7318, gale:0x25d6c1, storm:0x3d9cff, rime:0x6de2ff, thorn:0x80c73e,
  dawn:0xffc333, dusk:0xe82d51, stone:0xb77348, echo:0xb58bff, void:0xa768ff
};

const offers = {
  cinder: { level:4, price:85 },
  gale:   { level:6, price:110 },
  storm:  { level:10, price:145 },
  rime:   { level:12, price:165 },
  thorn:  { level:14, price:195 },
  dawn:   { level:16, price:220 },
  dusk:   { level:18, price:245 },
  stone:  { level:22, price:285 },
  echo:   { level:24, price:320 },
  void:   { level:28, price:365 }
};
const designs = {
  knight: {
    cinder:["Emberbrand", "slash", "Slash burns for 6 over 1.5s", "−1 Slash damage", {slashDamageMin:19}],
    gale:["Kestrel Saber", "slash", "Close slashes repel foes · +4 Guard", "Within 2 m · −0.2 m Slash reach", {slashRange:2.55}],
    storm:["Thunderedge", "slash", "Slash arcs 10 damage to a nearby foe", "−3 Slash damage · Arc reaches 5 m", {slashDamageMin:17}],
    rime:["Iceglass", "slash", "Slash slows pursuit by 45% for 1.8s", "−2 Guard per hit · +0.2 m reach", {guardOnSlashHit:4, slashRange:2.95}],
    thorn:["Briar Saw", "bash", "Slash → Bash within 3s deals +19", "Bash costs 34 Guard before perks", {bashGuardCost:34}],
    dawn:["First Light", "precise", "Riposte restores 6 HP once per foe", "−8 max Guard", {kitGuardBonus:-8}],
    dusk:["Red Crescent", "any", "+14 damage vs foes under 40% HP", "−2 Slash damage · −4 Bash damage", {slashDamageMin:18, bashDamageMin:14}],
    stone:["Quarry Cleaver", "any", "Hit a windup for +13 · Double guard chip", "−5% move speed · +6 HP", {kitMoveSpeedMul:.95,kitHealthBonus:6}],
    echo:["Twin Vow", "slash", "Every second Slash on one foe adds 13", "Pair within 2.4s · −2 Slash · −3 Guard", {slashDamageMin:18,guardOnSlashHit:3}],
    void:["Hollow Star", "bash", "Bash drags nearby foes to the target", "5 m pull · 31 Guard before perks", {bashGuardCost:31}]
  },
  wizard: {
    cinder:["Kiln Staff", "precise", "Overload burns for 6 over 1.5s", "Weaker bolt homing", {lightningTurnRate:.52}],
    gale:["Windchime", "lightning", "Close bolts repel foes · +4 Magica", "Within 5 m · Weaker homing", {lightningTurnRate:.42}],
    storm:["Forked Sky", "lightning", "Bolts arc 10 damage to a nearby foe", "−3 bolt damage · Arc reaches 5 m", {lightningDamageMin:16}],
    rime:["Frostwick", "lightning", "Bolts slow pursuit by 45% for 1.8s", "Bolts cost 20 Magica", {lightningManaCost:20}],
    thorn:["Briar Crown", "lightning", "Burst → bolt within 3s deals +19", "−4 Burst damage", {burstDamageMin:12}],
    dawn:["Sunwell", "precise", "Overload restores 6 HP once per foe", "−10 max Magica", {kitManaBonus:-10}],
    dusk:["Bloodmoon", "any", "+14 damage vs foes under 40% HP", "−3 bolt damage · −2 Burst damage", {lightningDamageMin:16,burstDamageMin:14}],
    stone:["Fault Rod", "any", "Hit a windup for +13 · Double guard chip", "−5% move speed · +4 HP", {kitMoveSpeedMul:.95,kitHealthBonus:4}],
    echo:["Mirror Spire", "lightning", "Every second bolt on one foe adds 13", "Pair hits within 2.4s · 19 Magica per bolt", {lightningManaCost:19}],
    void:["Eventide", "lightning", "Bolts draw nearby foes to the target", "5 m pull · 18 Magica per bolt", {lightningManaCost:18}]
  },
  ranger: {
    cinder:["Firecrest", "precise", "Full draw burns for 6 over 1.5s", "−1 arrow damage", {arrowDamageMin:14}],
    gale:["Swallowtail", "arrow", "Close arrows repel foes · +4 Focus", "Within 5 m · −3 m/s arrow speed", {arrowSpeed:23}],
    storm:["Skywire", "precise", "Full draw arcs 10 damage to another foe", "−1 arrow damage · Arc reaches 5 m", {arrowDamageMin:14}],
    rime:["Hoarfrost", "arrow", "Arrows slow pursuit by 45% for 1.8s", "Quick shots cost 14 Focus", {arrowFocusCost:14}],
    thorn:["Huntsman’s Yew", "pierce", "Arrow → Flaming Arrow in 3s adds 19", "36 Focus before perks", {pierceFocusCost:36}],
    dawn:["Morningstar", "precise", "Full draw heals 6 HP once per foe", "−2 arrow damage · −6 max Focus", {arrowDamageMin:13,kitManaBonus:-6}],
    dusk:["Nightjar", "any", "+14 damage vs foes under 40% HP", "−1 arrow damage · −4 Flaming Arrow damage", {arrowDamageMin:14,pierceDamageMin:26}],
    stone:["Cragbow", "any", "Hit a windup for +13 · Double guard chip", "−5% move speed · +4 HP", {kitMoveSpeedMul:.95,kitHealthBonus:4}],
    echo:["Double Reed", "precise", "Two full draws on one foe add 13", "Pair hits within 2.4s · −1 arrow damage", {arrowDamageMin:14}],
    void:["Black String", "precise", "Full draw pulls foes to the target", "5 m pull · Slower arrows", {arrowSpeed:25}]
  },
  sentinel: {
    cinder:["Forge Axe", "precise", "Long reach burns for 6 over 1.5s", "−1 Thrust damage", {thrustDamageMin:14}],
    gale:["Highwind", "thrust", "Close thrusts repel foes · +4 Vigor", "Within 2 m · −0.2 m Thrust reach", {thrustRange:3.4}],
    storm:["Bolt Trident", "precise", "Long reach arcs 10 damage to another foe", "−1 Thrust damage · Arc reaches 5 m", {thrustDamageMin:14}],
    rime:["Winter Lance", "thrust", "Thrust slows pursuit by 45% for 1.8s", "−2 Thrust damage · +0.3 m reach", {thrustRange:3.9,thrustDamageMin:13}],
    thorn:["Bramble Glaive", "thrust", "Shove → Thrust within 3s deals +19", "Shove costs 20 Vigor before perks", {shoveVigorCost:20}],
    dawn:["Daybreak", "precise", "Long reach heals 6 HP once per foe", "−2 Thrust damage · −6 max Vigor", {thrustDamageMin:13,kitManaBonus:-6}],
    dusk:["Dusk Reaper", "any", "+14 damage vs foes under 40% HP", "−2 Thrust damage · −2 Shove damage", {thrustDamageMin:13,shoveDamageMin:8}],
    stone:["Anvil Pike", "any", "Hit a windup for +13 · Double guard chip", "−5% move speed · +6 HP", {kitMoveSpeedMul:.95,kitHealthBonus:6}],
    echo:["Twin Fang", "thrust", "Every second Thrust on one foe adds 13", "Pair hits within 2.4s · −3 Thrust damage", {thrustDamageMin:12}],
    void:["Eclipse Scythe", "shove", "Shove pulls nearby foes to the target", "5 m pull · 17 Vigor before perks", {shoveVigorCost:17}]
  }
};

export const marketKits = {};
for (const [character, kits] of Object.entries(designs)) {
  for (const [affix, [name, trigger, summary, detail, tuning]] of Object.entries(kits)) {
    marketKits[character + "_" + affix] = { character, name, affix, trigger, summary, detail, tuning, ...offers[affix] };
  }
}
