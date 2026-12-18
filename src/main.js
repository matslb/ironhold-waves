import { frontiers } from "./systems/frontiers.js";
import { createVoicePlayer, alreadySurveyed, questSpeech, thanks, trialInvitation } from "./systems/npcVoices.js";
import { partyArrival, placePartyMember } from "./systems/partyArrival.js";
import { encodeWorld, decodeWorld } from "./systems/worldWire.js";
import { followSample } from "./systems/netMotion.js";
import { roomEvents } from "./systems/roomEvents.js";
import { createPvpLedger, validPvpLife, PVP_ASSIST_LIMIT } from "./core/pvpLedger.js";
import { createPauseMenu } from "./systems/pauseMenu.js";
import { createPvpView } from "./systems/pvpView.js";
import { roomCombatModes, receivedRoomCombat, roomCombatProtected, roomContactDamage,
  roomHealthAfterHit, cylinderContact } from "./systems/roomCombat.js";
import { setupSaveMenu } from "./systems/saveMenu.js";
import { firebaseSession } from "./systems/firebaseSession.js";
import { createRoomConnection } from "./systems/roomConnection.js";
import { isAcquiredQuest, heardOffer, knownQuests, canTrackQuest, knownPlaces, readLeads, learnPlace } from "./systems/journal.js";
import { renderQuests, renderContacts, renderPlaces, renderMerchants } from "./systems/journalPages.js";
import { merchantsByDistance } from "./systems/merchantMap.js";
import { drawJournalMap, journalMapPin, journalMerchantAt } from "./systems/journalMap.js";
import { createFieldGuide, guideSkills } from "./systems/fieldGuide.js";
import { familiars, familiarId, selectedFamiliar, claimBond, assistTarget, seekGold } from "./systems/familiars.js";
import { createFamiliar, followHero } from "./systems/familiarArt.js";
import { heroBoons, renderJournalGear, updateJournalVitals, updateJournalEffects } from "./systems/journalGear.js";
import { readPurse, marketApparel, marketState, tradeItem, equipOwnedStyle, barding, questPay, vaultPay, altarPay, huntPay,
  wavePay, hoards, collectHoard, credit } from "./systems/market.js";
import { createMarketView, marketIcon } from "./systems/marketView.js";
import { buildMarketWeapon } from "./systems/marketWeapons.js";
import { kitColors } from "./content/marketKits.js";
import { resolveKitStrike, tickKitStatus } from "./systems/kitCombat.js";
import { createKitEffects } from "./systems/kitEffects.js";
import { createMarketPreview } from "./systems/marketPreview.js";
import { mothCacheSpot, mothClue } from "./systems/mothCaches.js";
import { makeHoard } from "./systems/treasureArt.js";
import { createCrownDrops, readCrownDrops } from "./systems/crownDrops.js";
import {
  FOLLOW_TIME, FOLLOW_GAIN, OPEN_TIME, CREST_BURST_STUN, SPARK_TIME, beginDraw, advanceDraw, shotPower, RIPOSTE_TIME, TIP_DISTANCE, burstRadius,
  commitPrimary, techniqueFor, advanceTechnique, resetTechnique, skillWaitsForPrimary, recoverResource, QUICK_RANGE,
  rollDamage, sweepProfile, inSweep, openEnemy, tickEnemyCombat, resolveStrike, interrupt, crestRaised, crestCovers, resolveCrest
} from "./systems/combat.js";
import { startJump, advanceJump, readJump } from "./systems/jump.js";
import { charges, runDistance, trackRun, saddleAttack, mountedSweep, passContact, resolveCharge } from "./systems/mountedCombat.js";
import { mounts, mountIds, mountUnlocked, mountQuality, rideSpeed, followDistances } from "./systems/mounts.js";
import { wildQuestDefs, createWildQuests, isStagTrail, stagTrails } from "./systems/wildQuests.js";
import { passageView } from "./systems/passageView.js";
import { posePassage, passageDuration } from "./systems/heroPassage.js";
import { buildChurchyards } from "./systems/churchyards.js";
import { buildWildSites } from "./systems/wildSites.js";
import { woodland, leaves } from "./systems/woodland.js";
import { townSite, formerTown, fordApproach, ringApproach } from "./systems/townSites.js";
import { dressTrails } from "./systems/windArt.js";
import { trails as windTrails, valleyRadius, terrainHalf, beginRun, advanceRun, finishRun, readRecords, roadBonus } from "./systems/windTrails.js";
import { gradeRoads, roundBends } from "./systems/roadGrade.js";
import { raidAprons, raidLanding, raidRoads, reservedForRaid } from "./systems/raidRoads.js";
import { signReader, signLocations } from "./systems/signReader.js";
import { trailAhead, roadGuide } from "./systems/roadGuide.js";
import { sculptValley, bankDistance, bridges, bridgeAt, crossingSpeed, walkingHeight, drawRivers } from "./systems/watershed.js";
import { buildWaterways } from "./systems/riverArt.js";
import { survey } from "./systems/atlas.js";
import { createVisit } from "./systems/houseVisit.js";
import { observatory, readMoonwake, reservedForMoonwake } from "./systems/moonwake.js";
import { createSkyFlight } from "./systems/skyFlight.js";
import { starwhaleMount } from "./systems/skyArt.js";
import { readChimes, cloudLine, ceiling } from "./systems/skyIsles.js";
import { moonGarden } from "./systems/moonArt.js";
import { createMoonwake } from "./systems/moonRoom.js";
import { atDoor, crafts, entrances, readLedger, sealReach } from "./systems/lodgings.js";
import { valleyWind, swifts } from "./systems/valleyWind.js?v=20261216-groves";
import { createBrushwork, sunSeal } from "./systems/brushwork.js";
import { contactShadows } from "./systems/contactShadows.js";
import { MUSIC_THEMES } from "./content/songbook.js";
import { effectMixer, directionPan } from "./systems/effectMixer.js";
import { soundscape, score } from "./systems/soundscape.js";
import { createArchitecture } from "./systems/architecture.js?v=20261216-scale";
import { createBrood, wildDragon } from "./systems/drakeQuest.js";
import { broodArt } from "./systems/drakeQuestArt.js";
import { cityActivities, lapLimit } from "./systems/cityActivities.js";
import { cityGrounds } from "./systems/cityGrounds.js";
import { settlement, villagePlot, footprint, wallDistance, gateWaypoint, inSettlement } from "./systems/settlementScale.js";
import { createFieldGoods, animateBench, animateBottle, animateRelic, swayHerb, createGathering } from "./systems/fieldGoods.js";
import { compactBearing, createMinimap, drawFieldBuildings } from "./systems/minimap.js";
import { EYE_HEIGHT, RETICLE_NDC_Y, SHOULDER_FOV, SIGHT_OFFSET, placeEyes, setPerspective } from "./systems/firstPerson.js";
import { createFirstPersonHands } from "./systems/firstPersonHands.js";
import { raidRoles } from "./content/raids.js";
import { veteranLevel, beginDescent, resetDescent, tuneCaveFoe, raidStrike, stepRaid, raidText, raidSnapshot, readRaid } from "./systems/raids.js";
import { caverns, raidSites, caveLanding, caveSection, caveAt, cavePoint, insideCave, caveObstructed, constrainCave, caveObjective, drawCaveMap } from "./systems/caverns.js";
import { caveMouth, caveInterior, disposeCave, dressCaveEnemy } from "./systems/cavernArt.js";
import { drawDelveMap, inTreasury, rematchRank, delves, gradeDelves, reservedForDelve, delveObstructed, touchSeal, tickSeal } from "./systems/delves.js";
import { buildDelve } from "./systems/delveArt.js";
import { indexScenery, shoulderRig, blocksLens, sceneryTop } from "./systems/sightlines.js?v=20261216-groves";
import { cutHorizon } from "./systems/skyline.js?v=20261216-air";
import { cutFir, meadowTuft, plantVerge } from "./systems/hedgerows.js";
import { makeInkPass, makeMiniaturist } from "./systems/woodcut.js?v=20261218-ink";
import { createSessionLoad } from "./systems/sessionLoad.js";
import { makePrintShop } from "./systems/printShop.js";
import { poseVillager, createCrowd, advanceMount, startVault, advanceVault, ridePosture } from "./systems/valleyMotion.js";
import { createValleyFolk } from "./systems/valleyFolk.js";
import { sculptHero, crestRelief, poseRiderLegs } from "./systems/suncrestHeroes.js";
import { createBestiary } from "./systems/bestiary.js?v=20261216-duel";
import {
  DRAGON_VOLLEY_TIMES, DRAGON_VOLLEY_SPREAD, STRIKE_AT, canTrackShot,
  enemyMove, inStrikeZone, nextEnemyMove, tryEvade, pursuitSpeed, alertPatrol, scaleValleyEnemy
} from "./systems/enemyTactics.js";
import { EnemyGroups } from "./systems/enemyGroups.js";
import { borderBiomes, landmarks, reservedCourt, trackDistance, borderPatrols } from "./systems/borderlands.js";
import { buildLandmarks } from "./systems/landmarkArt.js";
import { escarpment, crag, rockFaceMaterial } from "./systems/escarpment.js";
import { roost, gradeRoost, hillside, walkingGrade, huntingGrade, groundWalker, walkEnemy } from "./systems/hillside.js";
import { gradeCourts, groundHeight, paintValley, paveRoad, tintRoad } from "./systems/terrain.js?v=20261216-air";
import { courtyard, heraldry, gateFlight } from "./systems/crownringArt.js";
import { beacons, ridgeRoads, beaconAt, buildBeacon } from "./systems/beacons.js?v=20261216-river";
import { draft, encounter, payout, sigils, sigilStrike } from "./systems/crownring.js?v=20261216-duel";
import { bearingTo, waypointFor, travelRestriction } from "./systems/wayfinding.js?v=20261216-talk";
import * as THREE from "./vendor/three-0.160.0.module.min.js";
import {
  maxLevel, trainedTuning, trainingFor, perkAtLevel,
  abilityDisplayNames,
  abilityUnlockLevels,
  defaultCombatTuning,
  defaultWeaponByCharacter,
  equipmentDefs,
  apparelDefs,
  frostKits,
  perkDefs,
  questGear,
  fableStorageKey,
  progressStorageKey,
  xpForLevel
} from "./content/rpg.js?v=20261216-duel";
import {
  AUDIO_AMBIENCE_VOLUME,
  AUDIO_MASTER_VOLUME,
  AUDIO_MUSIC_VOLUME,
  AUDIO_SFX_VOLUME,
  BELLWATER_DUNGEON_ID,
  DAY_CYCLE_PREDICTION_SECONDS,
  DAY_CYCLE_SECONDS,
  DAY_CYCLE_START_PHASE,
  ENEMY_SPEED_MULTIPLIER,
  EXPLORATION_ENEMY_DETAIL_DISTANCE_SQ,
  EXPLORATION_ENEMY_SEPARATION_DISTANCE,
  EXPLORATION_ITEM_VISIBLE_DISTANCE_SQ,
  EXPLORATION_NPC_UPDATE_DISTANCE_SQ,
  EXPLORATION_NPC_VISIBLE_DISTANCE_SQ,
  HERB_POUCH_CAP,
  MINIMAP_DPR,
  PARRY_WINDOW,
  PARRY_RECOVERY,
  PARRY_GUARD_GAIN,
  PLAYER_REGEN_DELAY,
  PLAYER_REGEN_RATE,
  PLAYER_REGEN_THREAT_RADIUS,
  POTION_INVENTORY_CAPACITY,
  POTION_SLOT_UNLOCK_LEVELS,
  QUEST_MAP_UPDATE_INTERVAL,
  ROADWARDEN_TACK_ID,
  ROADWARDEN_TACK_NAME,
  ROADWARDEN_TACK_QUEST_ID,
  TAU,
  WILDS_AREA_CAP, WILDS_AREA_RADIUS, WILDS_DIRECTOR_INTERVAL, WILDS_HOME_SPACING,
  WILDS_MIN_PLAYER_DISTANCE, WILDS_RESPAWN_DELAY, WILDS_ROSTER, WILDS_SPAWNS_PER_TICK,
  WIZARD_DRAUGHT_POCKET_DELAY,
  arenaRadius
} from "./config/gameplay.js?v=20261216-crown";
import {
  formatTuningSummary,
  helpClassGuide,
  actionIcons,
  helpPermanentRewardItems
} from "./content/help.js?v=20261216-duel";
import { mergeQuestDialogueOptions, respondToPlayerInput, suggestedTopicsFor } from "./content/dialogue.js?v=20261216-talk";
import { villagerLeads } from "./content/villagerLeads.js";
import { briefQuest, requests, drakeTrials, offerFor, specialty, nearestPlace, namedDestination, nextEmployer, travelHint, knownContacts } from "./content/localHelp.js";
import { createConversation } from "./systems/conversation.js";
import { clamp, hashString, lerp, lerpAngle, quantizeStep, seededRandom, smoothstep } from "./core/math.js";
import {
  currentExplorationRespawnPosition as currentTownRespawnPosition,
  normalizeRespawnLocal,
  restoreSavedTownRespawnPoint as restoreTownRespawnPoint,
  setExplorationRespawnTown as setTownRespawnPoint,
  villageDisplayName
} from "./systems/townRespawn.js";
import { VALLEY_FOG_DENSITY, createDayNightClock, createDayNightSystem, describeDayPhase } from "./systems/dayNight.js?v=20261216-air";
import { EnemySeparationGrid } from "./systems/enemySeparation.js";
import { disposeProjectileResources } from "./systems/projectileResources.js";
import { buildStaticWorldBatches } from "./systems/staticWorldBatch.js";
import { createArmGripSolver } from "./systems/characterGrip.js";
import { contactBeat, poseHero, settleRoll } from "./systems/heroMotion.js";
import { controllerLabels, keyboardActions, skillButtons } from "./core/controls.js";
import { createGamepadInput } from "./systems/gamepadInput.js";
import { setPromptText, plainPrompt } from "./systems/gamepadPrompts.js";
import { createGamepadMenu } from "./systems/gamepadMenu.js";
import { createHandheldInput, detectHandheldInput } from "./systems/handheldInput.js";

(() => {
  "use strict";
  try {

  const root = document.getElementById("game");
  const hud = document.getElementById("hud");
  const overlay = document.getElementById("overlay");
  const loadPanel = document.getElementById("sessionLoad");
  const sessionLoad = createSessionLoad(loadPanel, overlay);
  const overlayCopy = document.getElementById("overlayCopy");
  const startButton = document.getElementById("startButton");
  const restartButton = document.getElementById("restartButton");
  const statusPanel = document.getElementById("statusPanel");
  const classLabel = document.getElementById("classLabel");
  const waveLabel = document.getElementById("waveLabel");
  const healthFill = document.getElementById("healthFill");
  const guardFill = document.getElementById("guardFill");
  const healthText = document.getElementById("healthText");
  const resourceLabel = document.getElementById("resourceLabel");
  const guardText = document.getElementById("guardText");
  const levelText = document.getElementById("levelText");
  const xpReadout = document.getElementById("xpReadout");
  const xpFill = document.getElementById("xpFill");
  const xpPercent = document.getElementById("xpPercent");
  const kitReadout = document.getElementById("kitReadout");
  const kitText = document.getElementById("kitText");
  const potionInventory = document.getElementById("potionInventory");
  const potionSlots = document.getElementById("potionSlots");
  const herbReadout = document.getElementById("herbReadout");
  const herbCountText = document.getElementById("herbCountText");
  const saveHint = document.getElementById("saveHint");
  const attackIcon = document.getElementById("attackIcon");
  const blockIcon = document.getElementById("blockIcon");
  const potionIcon = document.getElementById("potionIcon");
  const utilityIcon = document.getElementById("utilityIcon");
  const payoffIcon = document.getElementById("payoffIcon");
  // Re-queried after each per-class innerHTML reskin in updateCharacterUi().
  let utilityCooldownFill = utilityIcon.querySelector(".cooldown-fill");
  let utilityCooldownTime = utilityIcon.querySelector(".cooldown-time");
  let payoffCooldownFill = payoffIcon.querySelector(".cooldown-fill");
  let payoffCooldownTime = payoffIcon.querySelector(".cooldown-time");
  const actionDock = document.querySelector(".action-dock");
  const banner = document.getElementById("banner");
  const activityResult = document.getElementById("activityResult");
  const activityResultKicker = document.getElementById("activityResultKicker");
  const activityResultTitle = document.getElementById("activityResultTitle");
  const activityResultFlavor = document.getElementById("activityResultFlavor");
  const activityResultRows = document.getElementById("activityResultRows");
  const completionScreen = document.getElementById("completionScreen");
  const completionTitle = document.getElementById("completionTitle");
  const completionFlavor = document.getElementById("completionFlavor");
  const completionRows = document.getElementById("completionRows");
  const completionContinueButton = document.getElementById("completionContinueButton");
  const sessionSelect = document.getElementById("sessionSelect");
  const startSessionButton = document.getElementById("startSessionButton");
  const resumeGameButton = document.getElementById("resumeGameButton");
  const resumeGameSummary = document.getElementById("resumeGameSummary");
  const hostSessionButton = document.getElementById("hostSessionButton");
  const joinSessionButton = document.getElementById("joinSessionButton");
  const backMenuButton = document.getElementById("backMenuButton");
  const characterSelect = document.getElementById("characterSelect");
  const characterCards = Array.from(document.querySelectorAll("[data-character]"));
  const onlinePanel = document.getElementById("onlinePanel");
  const roomCombatPanel = document.getElementById("roomCombat");
  const roomCombatSelect = document.getElementById("roomCombatSelect");
  const roomCombatLabel = document.getElementById("roomCombatLabel");
  const roomCombatDetail = document.getElementById("roomCombatDetail");
  const roomCombatHud = document.getElementById("roomCombatHud");
  const pvpLimitRow = document.getElementById("pvpLimitRow");
  const pvpLimitSelect = document.getElementById("pvpLimitSelect");
  const pvpLimitLabel = document.getElementById("pvpLimitLabel");
  const pvpStandingsButton = document.getElementById("pvpStandingsButton");
  const joinButton = document.getElementById("joinButton");
  const retryRoomButton = document.getElementById("retryRoomButton");
  const playerNameInput = document.getElementById("playerNameInput");
  const roomCodeCard = document.getElementById("roomCodeCard");
  const roomCodeText = document.getElementById("roomCodeText");
  const roomCodeInput = document.getElementById("roomCodeInput");
  const joinControls = document.getElementById("joinControls");
  const onlineStatus = document.getElementById("onlineStatus");
  const sessionNote = document.getElementById("sessionNote");
  const resumeButton = document.getElementById("resumeButton");
  const helpButton = document.getElementById("helpButton");
  const helpPanel = document.getElementById("helpPanel");
  const helpBody = document.getElementById("helpBody");
  const helpBackButton = document.getElementById("helpBackButton");
  const startCard = document.querySelector(".start-card");
  const journeyTutorial = document.getElementById("journeyTutorial");
  const tutorialTitle = document.getElementById("tutorialTitle");
  const closeRoomButton = document.getElementById("closeRoomButton");
  const leaveRoomButton = document.getElementById("leaveRoomButton");
  const roomRoster = document.getElementById("roomRoster");
  const roomRosterList = document.getElementById("roomRosterList");
  const talkPrompt = document.getElementById("talkPrompt");
  const talkKey = document.getElementById("talkKey");
  const talkAction = document.getElementById("talkAction");
  const talkTarget = document.getElementById("talkTarget");
  const questDialog = document.getElementById("questDialog");
  const questTrackButton = document.getElementById("questTrackButton");
  const questAcceptButton = document.getElementById("questAcceptButton");
  const questClaimButton = document.getElementById("questClaimButton");
  const questServiceButton = document.getElementById("questServiceButton");
  const benchDialog = document.getElementById("benchDialog");
  const benchDialogStatus = document.getElementById("benchDialogStatus");
  const benchOptions = document.getElementById("benchOptions");
  const questLog = document.getElementById("questLog");
  const questLogItems = document.getElementById("questLogItems");
  const minimap = createMinimap(document.getElementById("questMap"));
  const minimapPanel = document.getElementById("minimapPanel");
  const daylightReadout = document.getElementById("daylightReadout");
  const dayPhaseLabel = document.getElementById("dayPhaseLabel");
  const chatPanel = document.getElementById("chatPanel");
  const chatLog = document.getElementById("chatLog");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const touchControls = document.getElementById("touchControls");
  const touchButtons = [...document.querySelectorAll(".touch-actions [data-touch-action]")];
  const touchInteractButton = document.getElementById("touchInteractButton");
  const handheldToolbar = document.getElementById("handheldToolbar");
  const handheldMapButton = document.getElementById("handheldMapButton");
  const handheldChatButton = document.getElementById("handheldChatButton");
  const handheldJournal = document.getElementById("handheldJournal");
  const journalDetails = document.getElementById("journalDetails");
  const orientationNotice = document.getElementById("orientationNotice");
  const orientationHelp = document.getElementById("orientationHelp");
  const fullscreenButtons = [...document.querySelectorAll("[data-fullscreen-toggle]")];
  const fullscreenHint = document.getElementById("fullscreenHint");
  const journalNodes = [potionInventory, roomRoster];
  const journalHomes = journalNodes.map(node => ({ node, parent: node.parentNode, next: node.nextSibling }));
  let handheldMode = detectHandheldInput(window, navigator);
  let handheldInput = null;
  let padInput, padMenu;
  let padLabels = null;
  document.documentElement.classList.toggle("handheld", handheldMode);

  if (!THREE) {
    overlayCopy.textContent = "The 3D renderer could not be loaded.";
    startButton.hidden = true;
    return;
  }

  const tmpVec = new THREE.Vector3();
  const tmpVec2 = new THREE.Vector3();
  const movementRight = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  // Third-person camera pitch (radians, negative looks down). The default
  // reproduces the legacy fixed framing: shoulder (0.95, 4.1, 7.7) looking at
  // head height 1.35 is an orbit elevation of ~-0.34 rad.
  const CAMERA_PITCH_DEFAULT = -0.34;
  const HOME_PITCH = -.045, VALLEY_PITCH = -.13;
  const CAMERA_PITCH_MIN = -1.05;
  const CAMERA_PITCH_MAX = 0.61;
  // Mounts are taller and the camera orbit is longer, so keep the tilt range
  // tighter to stay clear of the mount body and the ground.
  const CAMERA_PITCH_MOUNTED_MIN = -0.85;
  const CAMERA_PITCH_MOUNTED_MAX = 0.38;
  // Slight over-the-shoulder framing: the camera rig AND its look target shift
  // this far to the player's right (in the yaw frame), so the character sits
  // left of screen center and the reticle has a clear sight line past their
  // right side. Keep it modest - this is not a hard-locked shooter camera.
  const CAMERA_SHOULDER_X = 1.15;
  const CAMERA_SHOULDER_X_MOUNTED = 1.45;
  const reticleEl = document.querySelector(".reticle");
  // Sanity clamps for ranged aim elevation (radians). Wider than the camera
  // pitch range because reticle convergence from the character's muzzle can be
  // slightly steeper than the camera ray itself.
  const AIM_PITCH_MIN = -1.15;
  const AIM_PITCH_MAX = 1.0;
  const cameraShoulderVec = new THREE.Vector3();
  const aimRayOrigin = new THREE.Vector3();
  const aimRayDir = new THREE.Vector3();
  const aimRayTmp = new THREE.Vector3();
  const aimTargetVec = new THREE.Vector3();
  const clock = new THREE.Clock();
  const hitMarker = document.getElementById("hitMarker");
  const incomingHit = document.getElementById("incomingHit");
  const defenseNotice = document.getElementById("defenseNotice");
  const chargeCue = document.getElementById("chargeCue");
  const chargeText = chargeCue.querySelector("span");
  const chargeFill = chargeCue.querySelector("i");
  const riseLabel = document.querySelector('[data-touch-action="rise"] b');
  const dodgeTimer = document.getElementById("dodgeTimer");
  const combatCue = document.getElementById("combatCue");
  const dangerCue = document.getElementById("dangerCue");
  const cueFill = combatCue.querySelector("i");
  const cueLabel = combatCue.querySelector("span");

  function flashFeedback(node, duration) {
    for (const animation of node.getAnimations()) animation.cancel();
    const frames = quietMotion.checked
      ? [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }]
      : [{ opacity: 1, scale: node === hitMarker ? "1.55" : "1.1" },
         { opacity: 1, scale: ".94", offset: .2 },
         { opacity: 1, scale: "1", offset: .45 }, { opacity: 0, scale: "1" }];
    node.animate(frames, duration);
  }

  function confirmHit(kill) {
    hitMarker.style.color = kill ? "#ffb54b" : "#fff8db";
    flashFeedback(hitMarker, kill ? 380 : 180);
  }

  function showDefense(text) {
    defenseNotice.textContent = text;
    flashFeedback(defenseNotice, 760);
  }
  const keys = new Set();
  let progression = null;
  let saveMenu;

  function isLocalTestingHost() {
    const { hostname, protocol } = window.location;
    return protocol === "file:"
      || hostname === "localhost"
      || hostname === "127.0.0.1"
      || hostname === "::1"
      || hostname === "0.0.0.0";
  }

  const LOCAL_GOD_MODE = isLocalTestingHost() && new URLSearchParams(location.search).get("sandbox") === "1";
  const saveKey = LOCAL_GOD_MODE ? fableStorageKey + "-sandbox" : progressStorageKey;
  const roomStorageKey = "ironholdLastRoomCodeV3";
  function readSetting(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function writeSetting(key, value) {
    try { localStorage.setItem(key, String(value)); } catch { /* Private browsing may block storage. */ }
  }

  const lookSpeed = document.getElementById("lookSpeed");
  const firstPersonMode = document.getElementById("firstPersonMode");
  syncPerspectiveControls(readSetting("ironhold-first-person") === "true");
  const economyMode = document.getElementById("economyMode");
  const confirmReplace = document.getElementById("confirmReplace");
  lookSpeed.value = readSetting("ironhold-look") || "100";
  economyMode.checked = readSetting("ironhold-economy") === "true";
  function updateLookSpeed() {
    document.getElementById("lookValue").value = lookSpeed.value + "%";
  }
  updateLookSpeed();

  function localGodModeEnabled() {
    return LOCAL_GOD_MODE;
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  function renderPixelRatio() {
    const pixels = Math.max(1, window.innerWidth * window.innerHeight);
    if (economyMode.checked) return Math.min(1, Math.sqrt(800000 / pixels));
    return Math.min(window.devicePixelRatio || 1, handheldMode ? 1.25 : 1.5,
      Math.sqrt((handheldMode ? 1200000 : 3000000) / pixels));
  }
  renderer.setPixelRatio(renderPixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !economyMode.checked;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  root.appendChild(renderer.domElement);

  const audio = {
    context: null,
    master: null,
    sfx: null,
    voice: null,
    ambience: null,
    music: null,
    compressor: null,
    effects: null,
    ensemble: null,
    nextBird: 0,
    nextSceneCheck: 0,
    paused: false,
    muted: readSetting("ironhold-audio-muted") === "true",
    lastPlayed: new Map(),
    levels: { master: AUDIO_MASTER_VOLUME, music: AUDIO_MUSIC_VOLUME, ambience: AUDIO_AMBIENCE_VOLUME, sfx: AUDIO_SFX_VOLUME, voice: .93 }
  };

  const MUSIC_THEME_DEFAULT_ID = "meadow-wild";
  const titleSound = document.getElementById("titleSound");
  const mixMute = document.getElementById("mixMute");
  function syncMuteButtons() {
    titleSound.setAttribute("aria-pressed", String(audio.muted));
    titleSound.setAttribute("aria-label", audio.muted ? "Unmute sound" : "Mute sound");
    mixMute.setAttribute("aria-pressed", String(audio.muted));
    mixMute.textContent = audio.muted ? "Unmute" : "Mute";
  }
  syncMuteButtons();
  for (const button of [titleSound,mixMute]) {
    button.addEventListener("click", () => setAudioMuted(!audio.muted));
  }
  for (const [bus, level] of Object.entries(audio.levels)) {
    const control = document.getElementById(bus + "Volume");
    const reference = Number(control.defaultValue);
    control.value = readSetting("ironhold-gain-" + bus) ?? control.defaultValue;
    function mix() {
      control.nextElementSibling.value = control.value + "%";
      audio.levels[bus] = level * control.valueAsNumber / reference;
      const playing = bus === "master" ? !audio.muted : bus === "sfx" || bus === "voice" || !audio.paused;
      if (audio.context && playing) {
        audio[bus].gain.setTargetAtTime(audio.levels[bus], audio.context.currentTime, .04);
      }
    }
    mix();
    control.addEventListener("input", () => {
      writeSetting("ironhold-gain-" + bus, control.value);
      mix();
    });
    control.addEventListener("change", () => {
      if (bus === "sfx") playSfx("ui");
    });
  }

  function ensureAudio() {
    if (audio.muted) {
      return null;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }
    if (!audio.context) {
      try { audio.context = new AudioContextClass(); } catch { return null; }
      audio.master = audio.context.createGain();
      audio.sfx = audio.context.createGain();
      audio.voice = audio.context.createGain();
      audio.ambience = audio.context.createGain();
      audio.music = audio.context.createGain();
      audio.compressor = audio.context.createDynamicsCompressor();
      audio.compressor.threshold.value = -10;
      audio.compressor.knee.value = 14;
      audio.compressor.ratio.value = 5;
      audio.compressor.attack.value = 0.004;
      audio.compressor.release.value = 0.18;
      audio.master.gain.value = audio.levels.master;
      audio.sfx.gain.value = audio.levels.sfx;
      audio.voice.gain.value = audio.levels.voice;
      audio.ambience.gain.value = audio.levels.ambience;
      audio.music.gain.value = audio.levels.music;
      audio.sfx.connect(audio.master);
      audio.voice.connect(audio.master);
      audio.ambience.connect(audio.master);
      audio.music.connect(audio.master);
      audio.master.connect(audio.compressor);
      audio.compressor.connect(audio.context.destination);
      audio.effects = effectMixer(audio.context, audio.sfx);
      audio.ensemble = soundscape(audio.context, audio);
      audio.nextBird = audio.context.currentTime + 3.4;
    }
    if (audio.context.state === "suspended") {
      audio.context.resume().catch(() => {});
    }
    return audio.context;
  }

  function unlockAudio() {
    ensureAudio();
  }

  function setAudioMuted(muted) {
    audio.muted = muted;
    syncMuteButtons();
    if (muted) audio.ensemble?.hush();
    if (muted) dialogueVoice.stop();
    writeSetting("ironhold-audio-muted", muted);
    if (!muted) {
      ensureAudio();
    }
    if (audio.master) {
      audio.master.gain.setTargetAtTime(muted ? 0 : audio.levels.master, audio.context.currentTime, 0.02);
    }
    if (game.state === "playing") showBanner(muted ? "Sound muted" : "Sound on", 1.5);
  }

  function audioBus(bus) {
    if (bus === "ambience") {
      return audio.ambience || audio.master;
    }
    if (bus === "music") {
      return audio.music || audio.master;
    }
    return audio.sfx || audio.master;
  }

  function setMusicPaused(paused) {
    if (!audio.context || audio.paused === paused) return;
    audio.paused = paused;
    if (paused) audio.ensemble.hush();
    for (const bus of ["music", "ambience"]) {
      audio[bus].gain.setTargetAtTime(paused ? 0 : audio.levels[bus], audio.context.currentTime,
        paused ? .02 : .13);
    }
  }

  function playTone(frequency, duration, options = {}) {
    const ctx = ensureAudio();
    if (!ctx || !audio.master) {
      return;
    }
    const start = ctx.currentTime + (options.delay || 0);
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = options.type || "sine";
    oscillator.frequency.setValueAtTime(Math.max(1, frequency), start);
    if (options.endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, options.endFrequency), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, options.gain || 0.07), start + (options.attack || 0.012));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioBus(options.bus));
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }

  function audioPositionIntensity(position, maxDistance = 42, floor = 0) {
    if (!position) {
      return 1;
    }
    const listener = player.group ? player.group.position : player.position;
    const dx = (position.x || 0) - listener.x;
    const dz = (position.z || 0) - listener.z;
    const distance = Math.hypot(dx, dz);
    if (distance >= maxDistance) {
      return 0;
    }
    const falloff = 1 - smoothstep(maxDistance * 0.18, maxDistance, distance);
    return clamp(falloff, floor, 1);
  }

  function playPositionalSfx(name, position, intensity = 1, maxDistance = 42) {
    const amount = audioPositionIntensity(position, maxDistance) * intensity;
    if (amount < .04) return;
    const listener = player.group?.position || player.position;
    const dx = position.x - listener.x, dz = position.z - listener.z;
    playSfx(name, amount, directionPan(dx, dz, game.cameraYaw), Math.hypot(dx,dz) / maxDistance);
  }

  function walkingSurface(position) {
    if (localPlayerInSharedActivity() || game.mode !== "exploration") return "sand";
    const {origin} = game.exploration;
    const x = position.x - origin.x, z = position.z - origin.z;
    if (bridgeAt(x,z) || currentDelve() || currentCave()) return "stone";
    if (bankDistance(x,z) < 7) return "mud";
    if (overlapsRoad(x,z,0)) return "dirt";
    const biome = biomeAt(x,z);
    if (biome === "copper" || biome === "glass") return trackDistance(x,z)<3 ? "dirt" : "stone";
    return biome === "desert" ? "sand" : biome === "mountain" ? "stone" : biome === "swamp" ? "mud" : "grass";
  }

  function playBirdChirp(biome) {
    const base = biome === "mountain" ? 1760 : biome === "swamp" ? 1240 : biome === "briar" ? 1380 : 1520;
    const variation = 0.88 + Math.random() * 0.28;
    const first = base * variation;
    const second = first * (1.18 + Math.random() * 0.16);
    const third = first * (0.92 + Math.random() * 0.08);
    playTone(first, 0.085, { type: "sine", endFrequency: second, gain: 0.024, attack: 0.006, bus: "ambience" });
    playTone(second, 0.07, { type: "sine", endFrequency: third, gain: 0.018, attack: 0.006, delay: 0.095, bus: "ambience" });
    if (Math.random() < 0.42) {
      playTone(third * 1.12, 0.06, { type: "triangle", endFrequency: third * 0.96, gain: 0.012, attack: 0.005, delay: 0.19, bus: "ambience" });
    }
  }

  const dialogueVoice = createVoicePlayer({audio, ensureAudio, button:document.getElementById("replayLine")});

  function musicThemeForVillage(village) {
    if (!village) {
      return MUSIC_THEME_DEFAULT_ID;
    }
    if (village.id === "crownford") {
      return "crownford";
    }
    if (village.id === "crownring") {
      return "crownring";
    }
    if (village.biome === "mountain") {
      return "mountain-village";
    }
    if (village.biome === "desert") {
      return "desert-village";
    }
    if (village.biome === "swamp") {
      return "swamp-village";
    }
    if (village.biome === "briar") {
      return "briar-village";
    }
    return village.id === "village-1" ? "meadow-village-west" : "meadow-village-east";
  }

  function wildernessThemeForBiome(biome) {
    if (biome === "mountain") {
      return "mountain-wild";
    }
    if (biome === "desert") {
      return "desert-wild";
    }
    if (biome === "swamp") {
      return "swamp-wild";
    }
    if (biome === "briar") {
      return "briar-wild";
    }
    return MUSIC_THEME_DEFAULT_ID;
  }

  function fieldTheme(biome, danger) {
    if (danger) return "skirmish";
    const local = explorationLocalPosition(player.position, tmpVec);
    if (Math.hypot(local.x, local.z) < 32) {
      return "homestead";
    }
    let nearestVillage = null;
    let nearestDistance = Infinity;
    for (const village of game.exploration.villages || []) {
      const dx = player.position.x - village.x;
      const dz = player.position.z - village.z;
      const distance = Math.hypot(dx, dz);
      const influence = village.id === "crownford" || village.id === "crownring" ? 62 : 42;
      if (distance < (village.radius || 20) + influence && distance < nearestDistance) {
        nearestVillage = village;
        nearestDistance = distance;
      }
    }
    return nearestVillage ? musicThemeForVillage(nearestVillage) : wildernessThemeForBiome(biome);
  }

  function updateAmbienceAndMusic() {
    const ctx = audio.context;
    if (!ctx || audio.muted) return;
    const menu = game.state === "menu";
    setMusicPaused(document.hidden || (!menu && game.state !== "playing"));
    if (audio.paused || ctx.currentTime < audio.nextSceneCheck) return;
    audio.nextSceneCheck = ctx.currentTime + .095;
    const cave = !menu && currentCave();
    const vault = cave || (!menu && currentDelve());
    const arena = !menu && !vault && (game.mode !== "exploration" || localPlayerInArenaActivity());
    const outdoors = !menu && !vault && !arena;
    const night = outdoors && describeDayPhase(dayClock.phase).key === "night";
    const world = game.exploration;
    const x = player.position.x - world.origin.x, z = player.position.z - world.origin.z;
    const biome = outdoors ? biomeAt(x,z) : "meadow";
    const danger = arena ? !atBell() : outdoors && game.enemies.some(enemy =>
      !enemy.dead && !enemy.activityId && horizontalDistanceSq(enemy.position,player.position) < 18*18);
    let id;
    if (menu) id = "overture";
    else if (cave) id = cave.plan.music || cave.plan.id;
    else if (vault) id = vault.plan.theme === "sun" ? "cistern" : vault.plan.theme === "frost" ? fieldTheme("mountain",true) : "underworks";
    else if (arena) id = atBell() ? "vigil" : world.arenaActivity.oath ? "oath" : "crownring";
    else id = night && !danger ? "blueHour" : fieldTheme(biome, danger);
    const town = id === "homestead" || id === "crownford" || id.includes("village");
    const wet = outdoors ? world.lakes.reduce((value,lake) => {
      const distance = Math.hypot(player.position.x-lake.x,player.position.z-lake.z);
      return Math.max(value, 1-smoothstep(0,22,distance-Math.max(lake.rx,lake.rz)));
    }, biome==="swamp" ? .45 : 0) : id==="underworks" || id==="undertow" ? .64 : 0;
    const mill = outdoors ? 1-smoothstep(3,20,Math.hypot(x-beacons[0].x,z-beacons[0].z)) : 0;
    audio.effects.location(vault, town || visit.active);
    audio.ensemble.update(id, score[id] || MUSIC_THEMES[id], {
      town, night, biome, arena, vault, danger, wet, mill, dialog: !questDialog.hidden
    });
    if (outdoors && !night && ctx.currentTime >= audio.nextBird) {
      if (!danger && biome !== "desert") playBirdChirp(biome);
      audio.nextBird = ctx.currentTime + (biome === "swamp" ? 9 : 6) + Math.random() * 10;
    }
  }

  // Consume one landing from the final displayed pose, even when the
  // simulation has taken multiple substeps. Dust also works with sound off.
  function movementFeedback(actor, mount, speed) {
    const motion = mount ? mount.motion : actor.motion;
    if (!motion || motion.contactIndex === motion.lastContact) return;
    const first = motion.lastContact === undefined;
    motion.lastContact = motion.contactIndex;
    const local = actor === player;
    if (first || speed < .5 || actor.jump?.rise || actor.rollTimer > 0 || mount?.vault ||
        game.state !== "playing" || (local ? !questDialog.hidden : !actor.playing || !actor.group.visible)) return;
    if (!local && !audioPositionIntensity(actor.group.position,34)) return;
    const surface = mount ? (mount.locomotion === "hover" ? "hover" : "horse")
      : walkingSurface(actor.group.position);
    if (motion.planted && !quietMotion.checked && (!local || !nearView)) {
      const tint = surface === "mud" ? 0x966c51 : surface === "stone" ? 0xcfc3a6 : 0xeac286;
      brush.burst(motion.planted.getWorldPosition(tmpVec), tint, mount ? 4 : 3, "step");
    }
    if (!audio.context || audio.muted) return;
    const amount = clamp(speed / (mount ? 9.4 : 5.8), local ? .45 : .32, local ? 1.2 : .78);
    if (local) playSfx(surface, amount);
    else playPositionalSfx(surface, actor.group.position, amount, 34);
  }

  function updateEnemyMovementAudio(enemy, dt) {
    if (!audio.context || audio.muted || !audio.levels.sfx || !enemy || enemy.dead || enemy.state === "attack" || enemy.state === "lunge" || enemy.state === "pulse") {
      return;
    }
    if (enemy.type === "dragon") {
      const distanceGain = audioPositionIntensity(enemy.group ? enemy.group.position : enemy.position, 58);
      if (distanceGain > 0.05) {
        enemy.audioFlapTimer = (enemy.audioFlapTimer || Math.random() * 0.25) - dt;
        if (enemy.audioFlapTimer <= 0) {
          enemy.audioFlapTimer = enemy.state === "fire" ? 0.28 : 0.42 + Math.random() * 0.18;
          playPositionalSfx("dragonFlap", enemy.group ? enemy.group.position : enemy.position, 0.45 + distanceGain * 0.55, 58);
        }
      }
      return;
    }
    if (enemy.type === "wisp") {
      enemy.audioHumTimer = (enemy.audioHumTimer || 0.8 + Math.random() * 1.2) - dt;
      if (enemy.audioHumTimer <= 0) {
        enemy.audioHumTimer = 1.2 + Math.random() * 1.8;
        playPositionalSfx("wispHum", enemy.position, 0.58, 26);
      }
      return;
    }
    const speed = Math.hypot(enemy.velocity.x, enemy.velocity.z);
    if (speed < 0.45 || audioPositionIntensity(enemy.position, 30) <= 0) {
      return;
    }
    const scuttles = enemy.type === "spider" || enemy.type === "sunScorpion";
    const stride = scuttles ? 0.72 : enemy.type === "briarBeast" || enemy.type === "frostHart" ? 0.84 : enemy.type === "bogLurker" ? 0.95 : 1.08;
    enemy.audioStepDistance = (enemy.audioStepDistance || Math.random() * stride) + speed * dt;
    if (enemy.audioStepDistance >= stride) {
      enemy.audioStepDistance %= stride;
      const surface = walkingSurface(enemy.position);
      const sound = scuttles ? "spiderStep" : enemy.type === "sandViper" ? "slither"
        : surface === "mud" || surface === "sand" ? surface : "enemyFoot";
      playPositionalSfx(sound, enemy.position, clamp(speed / 4.8, .35, .95), 30);
    }
  }

  // Both the host and a replicated windup use the same warning. Release
  // sounds come from the projectile itself, so interrupted shots stay silent.
  function playEnemyStateSound(enemy, previousState, previousAttackType) {
    if (enemy.dead || (previousState === enemy.state && previousAttackType === enemy.attackType)) return;
    const position = enemy.group?.position || enemy.position;
    const move = enemyMove(enemy);
    if (!move || enemy.attackHitDone) return;
    playPositionalSfx(move.warning, position, move.stun ? 1.1 : .9, move.kind === "fire" ? 72 : 40);
  }

  function updateAudio() {
    if (!audio.context || audio.muted) {
      return;
    }
    updateAmbienceAndMusic();
  }

  function playSfx(name, intensity = 1, pan = 0, distance = null) {
    if (!audio.levels.sfx || !ensureAudio()) return;
    const amount = clamp(intensity, 0, 1.8);
    if (audio.effects.play(name, amount, pan, distance)) return;
    // Musical cues use the instruments of the current score.
    const now = audio.context.currentTime;
    if (now - (audio.lastPlayed.get(name) ?? -Infinity) < .1) return;
    if (audio.ensemble.cue(name, amount)) audio.lastPlayed.set(name, now);
  }

  const createMaterialDetailTexture = makePrintShop(renderer);
  const printScene = makeInkPass(renderer);
  const paintSpeaker = makeMiniaturist(renderer, document.getElementById("speakerPortrait"));

  const OUTDOOR_SKY_COLOR = 0x82bee8;
  const OUTDOOR_FOG_COLOR = 0x9ac7e8;
  const ENEMY_COMBAT_RESET_EXTRA_RADIUS = 8;
  const ENEMY_COMBAT_RESET_MIN_RADIUS = 12;

  const scene = new THREE.Scene();
  const passage = passageView(THREE, scene);
  const brush = createBrushwork(scene);
  const kitEffects = createKitEffects(scene);
  const weather = valleyWind();
  const flock = swifts();
  let sceneryTime = 0;
  const quietMotion = document.getElementById("quietMotion");
  quietMotion.checked = (readSetting("ironhold-quiet-motion") ?? String(matchMedia("(prefers-reduced-motion: reduce)").matches)) === "true";
  function applyMotionPreference() {
    document.body.classList.toggle("quiet-motion", quietMotion.checked);
    brush.reduce(quietMotion.checked);
  }
  applyMotionPreference();
  quietMotion.addEventListener("change", () => {
    writeSetting("ironhold-quiet-motion", quietMotion.checked);
    applyMotionPreference();
  });
  const stampShadows = contactShadows(scene);
  scene.background = new THREE.Color(OUTDOOR_SKY_COLOR);
  scene.fog = new THREE.FogExp2(OUTDOOR_FOG_COLOR, VALLEY_FOG_DENSITY);

  const camera = new THREE.PerspectiveCamera(SHOULDER_FOV, window.innerWidth / window.innerHeight, 0.1, 520);
  setPerspective(camera, reticleEl, false);
  camera.position.set(0, 6, 10);

  const materials = {
    grass: new THREE.MeshStandardMaterial({ color: 0x394736, roughness: 0.92 }),
    dirt: new THREE.MeshStandardMaterial({ color: 0x6a5740, map: createMaterialDetailTexture("dirt", "path", 2, 2), roughness: 0.98 }),
    stone: new THREE.MeshStandardMaterial({ color: 0x737481, map: createMaterialDetailTexture("field-stone", "stone", 1.4, 1.4), roughness: 0.88, metalness: 0.02 }),
    darkStone: new THREE.MeshStandardMaterial({ color: 0x39485e, map: createMaterialDetailTexture("dark-stone", "stone", 1.25, 1.25), roughness: 0.94 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xbfc8c5, map: createMaterialDetailTexture("brushed-steel", "metal", 1.2, 1.2), metalness: 0.82, roughness: 0.34 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x727d7d, map: createMaterialDetailTexture("worn-iron", "metal", 1.1, 1.1), metalness: 0.7, roughness: 0.44 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xecb451, metalness: 0.55, roughness: 0.42 }),
    bone: new THREE.MeshStandardMaterial({ color: 0xd9cfb1, roughness: 0.7 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x2d5f78, map: createMaterialDetailTexture("blue-cloth", "cloth", 1.2, 1.2), roughness: 0.68 }),
    royalBlue: new THREE.MeshStandardMaterial({ color: 0x173f5c, roughness: 0.72 }),
    cloth: new THREE.MeshStandardMaterial({ color: 0x8d3430, map: createMaterialDetailTexture("red-cloth", "cloth", 1.3, 1.3), roughness: 0.82 }),
    wizardRobe: new THREE.MeshStandardMaterial({ color: 0x273f78, map: createMaterialDetailTexture("robe-cloth", "cloth", 1.4, 1.6), roughness: 0.78 }),
    wizardTrim: new THREE.MeshStandardMaterial({ color: 0x7ae8ff, roughness: 0.46, metalness: 0.14 }),
    wizardHat: new THREE.MeshStandardMaterial({ color: 0x1f2f5f, map: createMaterialDetailTexture("hat-cloth", "cloth", 1.2, 1.2), roughness: 0.76 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xb77a55, roughness: 0.72 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x593822, map: createMaterialDetailTexture("worn-leather", "leather", 1.2, 1.2), roughness: 0.86 }),
    darkLeather: new THREE.MeshStandardMaterial({ color: 0x2f1c13, map: createMaterialDetailTexture("dark-leather", "leather", 1.1, 1.1), roughness: 0.9 }),
    rangerCloak: new THREE.MeshStandardMaterial({ color: 0x33573b, map: createMaterialDetailTexture("ranger-cloak", "cloth", 1.3, 1.5), roughness: 0.86 }),
    rangerHood: new THREE.MeshStandardMaterial({ color: 0x27452e, map: createMaterialDetailTexture("ranger-hood", "cloth", 1.2, 1.2), roughness: 0.88 }),
    rangerJerkin: new THREE.MeshStandardMaterial({ color: 0x4c3422, map: createMaterialDetailTexture("ranger-jerkin", "leather", 1.25, 1.25), roughness: 0.84 }),
    rangerTrim: new THREE.MeshStandardMaterial({ color: 0x9fdf8a, roughness: 0.5, metalness: 0.1 }),
    sentinelCoat: new THREE.MeshStandardMaterial({ color: 0x4a5470, map: createMaterialDetailTexture("sentinel-coat", "cloth", 1.3, 1.4), roughness: 0.86 }),
    sentinelSash: new THREE.MeshStandardMaterial({ color: 0x32394e, map: createMaterialDetailTexture("sentinel-sash", "cloth", 1.1, 1.1), roughness: 0.88 }),
    sentinelTrim: new THREE.MeshStandardMaterial({ color: 0xd8c98a, roughness: 0.45, metalness: 0.3 }),
    fur: new THREE.MeshStandardMaterial({ color: 0x2e2118, roughness: 0.95 }),
    warPaint: new THREE.MeshBasicMaterial({ color: 0x2d5f78 }),
    emberEye: new THREE.MeshBasicMaterial({ color: 0xffce73 }),
    dragonScale: new THREE.MeshStandardMaterial({ color: 0x2f6154, roughness: 0.74, metalness: 0.08 }),
    dragonBelly: new THREE.MeshStandardMaterial({ color: 0x9a7d4d, roughness: 0.82 }),
    dragonEye: new THREE.MeshBasicMaterial({ color: 0xffd15f }),
    wood: new THREE.MeshStandardMaterial({ color: 0x563139, map: createMaterialDetailTexture("dark-wood", "wood", 1, 1.8), roughness: 0.9 }),
    paleWood: new THREE.MeshStandardMaterial({ color: 0xba7753, map: createMaterialDetailTexture("pale-wood", "wood", 1, 1.6), roughness: 0.84 }),
    clay: new THREE.MeshStandardMaterial({ color: 0xa66f48, roughness: 0.94 }),
    rope: new THREE.MeshStandardMaterial({ color: 0xcc9245, roughness: 0.96 }),
    basket: new THREE.MeshStandardMaterial({ color: 0x8a6339, roughness: 0.95 }),
    lampGlow: new THREE.MeshBasicMaterial({ color: 0xffb844, transparent: true, opacity: 0.86 }),
    cityBannerRed: new THREE.MeshStandardMaterial({ color: 0xdc3927, map: createMaterialDetailTexture("crownford-banner", "cloth", 1.4, 1.4), roughness: 0.86 }),
    crowdRed: new THREE.MeshStandardMaterial({ color: 0xb33e29, roughness: 0.8 }),
    crowdBlue: new THREE.MeshStandardMaterial({ color: 0x384577, roughness: 0.8 }),
    crowdGreen: new THREE.MeshStandardMaterial({ color: 0x176d63, roughness: 0.8 }),
    crowdGold: new THREE.MeshStandardMaterial({ color: 0xe09e30, roughness: 0.78 }),
    remoteAlly: new THREE.MeshStandardMaterial({ color: 0x43b7d8, roughness: 0.7 }),
    remoteEnemy: new THREE.MeshStandardMaterial({ color: 0xc65444, roughness: 0.72 }),
    meadow: new THREE.MeshStandardMaterial({ color: 0x466b3c, roughness: 0.96 }),
    desert: new THREE.MeshStandardMaterial({ color: 0xb99158, map: createMaterialDetailTexture("dry-sand", "sand", 2.2, 2.2), roughness: 0.98 }),
    mountainGround: new THREE.MeshStandardMaterial({ color: 0x5a625e, map: createMaterialDetailTexture("mountain-ground", "stone", 2, 2), roughness: 0.96 }),
    briarGround: new THREE.MeshStandardMaterial({ color: 0x2f5637, map: createMaterialDetailTexture("briar-moss", "grass", 2, 2), roughness: 0.98 }),
    mossRoof: new THREE.MeshStandardMaterial({ color: 0x367463, map: createMaterialDetailTexture("moss-thatch", "thatch", 1.5, 1.5), roughness: 0.96 }),
    rootwood: new THREE.MeshStandardMaterial({ color: 0x483044, map: createMaterialDetailTexture("rootwood", "wood", 1.0, 1.7), roughness: 0.93 }),
    briarLeaf: new THREE.MeshStandardMaterial({ color: 0x1f534f, roughness: 0.92 }),
    briarThorn: new THREE.MeshStandardMaterial({ color: 0x6f5f3c, roughness: 0.86 }),
    charcoal: new THREE.MeshStandardMaterial({ color: 0x16233b, roughness: 0.96 }),
    cactus: new THREE.MeshStandardMaterial({ color: 0x356c48, roughness: 0.92 }),
    dryBrush: new THREE.MeshStandardMaterial({ color: 0x8d7140, roughness: 0.96 }),
    adobe: new THREE.MeshStandardMaterial({ color: 0xdf9354, map: createMaterialDetailTexture("sun-adobe", "plaster", 1.2, 1.2), roughness: 0.92 }),
    mountainPlaster: new THREE.MeshStandardMaterial({ color: 0xb5c4c9, map: createMaterialDetailTexture("mountain-plaster", "plaster", 1.15, 1.15), roughness: 0.9 }),
    swampGround: new THREE.MeshStandardMaterial({ color: 0x314f3a, roughness: 0.98 }),
    bogWater: new THREE.MeshStandardMaterial({ color: 0x246067, roughness: 0.34, metalness: 0.02, transparent: true, opacity: 0.68, depthWrite: false }),
    reed: new THREE.MeshStandardMaterial({ color: 0x98a344, roughness: 0.94 }),
    willowLeaf: new THREE.MeshStandardMaterial({ color: 0x217164, roughness: 0.9 }),
    swampPlank: new THREE.MeshStandardMaterial({ color: 0x644747, map: createMaterialDetailTexture("swamp-plank", "wood", 1, 1.4), roughness: 0.95 }),
    thatch: new THREE.MeshStandardMaterial({ color: 0xce852e, map: createMaterialDetailTexture("thatch", "thatch", 1.6, 1.6), roughness: 0.96 }),
    spiderCarapace: new THREE.MeshStandardMaterial({ color: 0x2d221c, roughness: 0.78, metalness: 0.03 }),
    spiderMarking: new THREE.MeshBasicMaterial({ color: 0xd9a648 }),
    wisp: new THREE.MeshBasicMaterial({ color: 0x5effbd, transparent: true, opacity: 0.48, depthWrite: false }),
    wispCore: new THREE.MeshBasicMaterial({ color: 0xd8fff1, transparent: true, opacity: 0.94 }),
    cityWall: new THREE.MeshStandardMaterial({ color: 0xe9d6a9, map: createMaterialDetailTexture("crownford-stone", "stone", 1.5, 1.5), roughness: 0.88 }),
    cityRoof: new THREE.MeshStandardMaterial({ color: 0x1c405f, map: createMaterialDetailTexture("crownford-slate", "roof", 1.4, 1.4), roughness: 0.86 }),
    stainedGlass: new THREE.MeshBasicMaterial({ color: 0x5bd9cc, transparent: true, opacity: 0.72 }),
    stagCoat: new THREE.MeshStandardMaterial({color:0x47c7b8, map:createMaterialDetailTexture("stag-hide","hide",1.35,1.35), roughness:.86}),
    stagSilver: new THREE.MeshStandardMaterial({color:0xb5fff1, roughness:.82}),
    horseCoat: new THREE.MeshStandardMaterial({ color: 0xa1522d, map: createMaterialDetailTexture("horse-hide", "hide", 1.35, 1.35), roughness: 0.86 }),
    horseMane: new THREE.MeshStandardMaterial({ color: 0x201d29, map: createMaterialDetailTexture("horse-mane", "hide", 1, 1.6), roughness: 0.92 }),
    horseSock: new THREE.MeshStandardMaterial({ color: 0x393242, map: createMaterialDetailTexture("horse-sock", "hide", 1, 1), roughness: 0.88 }),
    saddle: new THREE.MeshStandardMaterial({ color: 0x49301f, map: createMaterialDetailTexture("saddle-leather", "leather", 1.1, 1.1), roughness: 0.88 }),
    drakeScale: new THREE.MeshStandardMaterial({ color: 0x1a827c, map: createMaterialDetailTexture("drake-scale", "scales", 1.2, 1.2), roughness: 0.7, metalness: 0.06 }),
    drakeBelly: new THREE.MeshStandardMaterial({ color: 0xe6ad58, map: createMaterialDetailTexture("drake-belly", "leather", 1.1, 1.1), roughness: 0.82 }),
    courserFeather: new THREE.MeshStandardMaterial({ color: 0xe0a239, map: createMaterialDetailTexture("courser-feather", "hide", 1.25, 1.25), roughness: 0.92 }),
    courserPlume: new THREE.MeshStandardMaterial({ color: 0x2e3f52, map: createMaterialDetailTexture("courser-plume", "hide", 1, 1.5), roughness: 0.94 }),
    courserSkin: new THREE.MeshStandardMaterial({ color: 0xb26836, map: createMaterialDetailTexture("courser-skin", "leather", 1, 1), roughness: 0.86 }),
    path: new THREE.MeshStandardMaterial({ color: 0xc48e55, map: createMaterialDetailTexture("travel-road", "path", 2.4, 1.2), roughness: 0.98 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xc28c50, map: createMaterialDetailTexture("arena-sand", "sand", 1.6, 1.6), roughness: 0.99 }),
    water: new THREE.MeshStandardMaterial({ color: 0x23879c, roughness: 0.26, metalness: 0.02, transparent: true, opacity: 0.72, depthWrite: false }),
    pine: new THREE.MeshStandardMaterial({ color: 0x14615e, roughness: 0.9 }),
    pineDeep: new THREE.MeshStandardMaterial({ color: 0x134455, roughness: 0.92 }),
    pineSnow: new THREE.MeshStandardMaterial({ color: 0xdfe7ec, roughness: 0.82 }),
    broadleaf: new THREE.MeshStandardMaterial({ color: 0x398469, roughness: 0.86 }),
    broadleafLight: new THREE.MeshStandardMaterial({ color: 0x85ad63, roughness: 0.84 }),
    broadleafDeep: new THREE.MeshStandardMaterial({ color: 0x205c54, roughness: 0.88 }),
    rubble: new THREE.MeshStandardMaterial({ color: 0x5d596a, map: createMaterialDetailTexture("rubble-stone", "stone", 1.1, 1.1), roughness: 0.95 }),
    sandstone: new THREE.MeshStandardMaterial({ color: 0xc67743, map: createMaterialDetailTexture("sandstone", "stone", 1.2, 1.2), roughness: 0.96 }),
    roof: new THREE.MeshStandardMaterial({ color: 0xa0392a, map: createMaterialDetailTexture("village-roof", "roof", 1.4, 1.4), roughness: 0.88 }),
    plaster: new THREE.MeshStandardMaterial({ color: 0xf3cd94, map: createMaterialDetailTexture("village-plaster", "plaster", 1.2, 1.2), roughness: 0.9 }),
    npcCloth: new THREE.MeshStandardMaterial({ color: 0x7d6cb0, roughness: 0.82 }),
    flower: new THREE.MeshBasicMaterial({ color: 0xffe28a }),
    questGlow: new THREE.MeshBasicMaterial({ color: 0x9fffd1, transparent: true, opacity: 0.86 }),
    cloud: new THREE.MeshBasicMaterial({ color: 0xf7fbff, transparent: true, opacity: 0.94, fog: false }),
    sunDisc: new THREE.MeshBasicMaterial({ color: 0xffdf7f, fog: false }),
    danger: new THREE.MeshBasicMaterial({ color: 0xff3f23, transparent: true, opacity: 0.36, depthWrite: false }),
    heavyDanger: new THREE.MeshBasicMaterial({ color: 0xffaf26, transparent: true, opacity: 0.42, depthWrite: false }),
    fire: new THREE.MeshBasicMaterial({ color: 0xff6a1e }),
    fireCore: new THREE.MeshBasicMaterial({ color: 0xffdf7e }),
    lightning: new THREE.MeshBasicMaterial({ color: 0x61efe4, transparent: true, opacity: 0.88 }),
    lightningCore: new THREE.MeshBasicMaterial({ color: 0xf4fdff, transparent: true, opacity: 0.96 }),
    arcane: new THREE.MeshBasicMaterial({ color: 0x66e6d9, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide }),
    potionGlass: new THREE.MeshStandardMaterial({ color: 0xbfefff, roughness: 0.12, metalness: 0.02, transparent: true, opacity: 0.36 }),
    potionLiquid: new THREE.MeshBasicMaterial({ color: 0xff4f6d, transparent: true, opacity: 0.9 }),
    wizardPotionLiquid: new THREE.MeshBasicMaterial({ color: 0x7ae8ff, transparent: true, opacity: 0.9 }),
    fullPotionLiquid: new THREE.MeshBasicMaterial({ color: 0xffcf5a, transparent: true, opacity: 0.94 }),
    hit: new THREE.MeshBasicMaterial({ color: 0xffe1a6, transparent: true, opacity: 0.0, depthWrite: false }),
    // Meadow Bandit Archer: drab road-raider greens/browns with leather and a bow.
    banditTunic: new THREE.MeshStandardMaterial({ color: 0x55613a, map: createMaterialDetailTexture("bandit-tunic", "cloth", 1.2, 1.3), roughness: 0.84 }),
    banditHood: new THREE.MeshStandardMaterial({ color: 0x39432a, map: createMaterialDetailTexture("bandit-hood", "cloth", 1.1, 1.1), roughness: 0.86 }),
    banditMask: new THREE.MeshStandardMaterial({ color: 0x2a2f22, roughness: 0.82 }),
    bowWood: new THREE.MeshStandardMaterial({ color: 0x6e4a27, map: createMaterialDetailTexture("bandit-bow", "wood", 1, 1.7), roughness: 0.82 }),
    // Desert Sand Viper: sandy scaled serpent with a darker dorsal hood and venom sacs.
    viperScale: new THREE.MeshStandardMaterial({ color: 0xc2a25a, map: createMaterialDetailTexture("viper-scale", "scales", 1.5, 1.5), roughness: 0.7, metalness: 0.05 }),
    viperBelly: new THREE.MeshStandardMaterial({ color: 0xe7d8af, map: createMaterialDetailTexture("viper-belly", "leather", 1.1, 1.1), roughness: 0.82 }),
    viperHood: new THREE.MeshStandardMaterial({ color: 0x8a6a32, map: createMaterialDetailTexture("viper-hood", "scales", 1.2, 1.2), roughness: 0.74 }),
    venomGlow: new THREE.MeshBasicMaterial({ color: 0x9be04a, transparent: true, opacity: 0.85 }),
    // Mountain Bonewarden: bleached bone, pitted dark iron plates, necrotic rune-light.
    boneArmor: new THREE.MeshStandardMaterial({ color: 0xc9bd99, roughness: 0.66 }),
    necroticGlow: new THREE.MeshBasicMaterial({ color: 0x8fe6ad }),
    // Swamp Bog Lurker: wet dark-green hide, moss mantle, sodden muck.
    bogHide: new THREE.MeshStandardMaterial({ color: 0x3a4f38, map: createMaterialDetailTexture("bog-hide", "hide", 1.3, 1.3), roughness: 0.92 }),
    bogMoss: new THREE.MeshStandardMaterial({ color: 0x49682f, roughness: 0.94 }),
    bogMuck: new THREE.MeshStandardMaterial({ color: 0x283626, roughness: 0.96 }),
    // Enemy projectile variants reuse the fire-orb pipeline (host-authoritative + replicated).
    venomOrb: new THREE.MeshBasicMaterial({ color: 0x7ec23f }),
    venomOrbCore: new THREE.MeshBasicMaterial({ color: 0xe9ffb0 }),
    hexOrb: new THREE.MeshBasicMaterial({ color: 0x46c7b0, transparent: true, opacity: 0.92 }),
    hexOrbCore: new THREE.MeshBasicMaterial({ color: 0xd8fff1 })
  };

  for (const key of ["pine", "pineDeep", "broadleaf", "broadleafLight", "broadleafDeep", "briarLeaf", "willowLeaf"]) {
    materials[key].map = createMaterialDetailTexture("boughs", "leaf");
    materials[key].flatShading = true;
  }
  for (const key of ["water", "bogWater"]) {
    materials[key].map = createMaterialDetailTexture("pool", "water", 3, 4);
  }
  for (const key of ["gold", "iron", "steel"]) materials[key].metalness = 0.27;
  const firTier = cutFir();
  const autumn = materials.broadleaf.clone();
  autumn.color.setHex(0xcc5128);
  const autumnTip = materials.broadleaf.clone();
  autumnTip.color.setHex(0xfa9932);

  const modelScale = {
    npc: 1.3,
    barbarianBase: 1.08,
    dragonBase: 1.06,
    spiderBase: 1.32,
    briarBeastBase: 1.18,
    banditBase: 1.02,
    viperBase: 1.05,
    bonewardenBase: 1.06,
    bogLurkerBase: 1.12
  };

  // Shared grassland/meadow cottage materials. Gated to the default house
  // style only (mountain/desert/swamp/briar keep their own palettes), and
  // reused across every meadow house so material/texture count stays bounded.
  const meadowHouse = {
    wallCream: new THREE.MeshStandardMaterial({ color: 0xf2d59f, map: createMaterialDetailTexture("cottage-cream", "plaster", 1.3, 1.3), roughness: 0.9 }),
    wallOchre: new THREE.MeshStandardMaterial({ color: 0xd6ad74, map: createMaterialDetailTexture("cottage-ochre", "plaster", 1.3, 1.3), roughness: 0.9 }),
    wallSage: new THREE.MeshStandardMaterial({ color: 0xbfc09c, map: createMaterialDetailTexture("cottage-sage", "plaster", 1.3, 1.3), roughness: 0.9 }),
    wallRose: new THREE.MeshStandardMaterial({ color: 0xd7b3a2, map: createMaterialDetailTexture("cottage-rose", "plaster", 1.3, 1.3), roughness: 0.9 }),
    timber: new THREE.MeshStandardMaterial({ color: 0x402838, map: createMaterialDetailTexture("cottage-timber", "wood", 1, 1.6), roughness: 0.9 }),
    thatch: new THREE.MeshStandardMaterial({ color: 0xce852e, map: createMaterialDetailTexture("cottage-thatch", "thatch", 1.5, 1.5), roughness: 0.95 }),
    tileRed: new THREE.MeshStandardMaterial({ color: 0xad392d, map: createMaterialDetailTexture("cottage-tile-red", "roof", 1.4, 1.4), roughness: 0.86 }),
    tileSlate: new THREE.MeshStandardMaterial({ color: 0x325573, map: createMaterialDetailTexture("cottage-tile-slate", "roof", 1.4, 1.4), roughness: 0.86 }),
    foundation: new THREE.MeshStandardMaterial({ color: 0x766272, map: createMaterialDetailTexture("cottage-foundation", "stone", 1.6, 0.8), roughness: 0.92 }),
    planter: new THREE.MeshStandardMaterial({ color: 0x6a4a2c, map: createMaterialDetailTexture("cottage-planter", "wood", 1, 1.2), roughness: 0.92 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4f7a3c, roughness: 0.9 }),
    bloomA: new THREE.MeshBasicMaterial({ color: 0xfc5637 }),
    bloomB: new THREE.MeshBasicMaterial({ color: 0xffd23f }),
    bloomC: new THREE.MeshBasicMaterial({ color: 0xfff1cb })
  };

  const meadowHouseStyles = [
    { wall: meadowHouse.wallCream, roof: meadowHouse.thatch, thatch: true, porch: true, bloom: meadowHouse.bloomA },
    { wall: meadowHouse.wallOchre, roof: meadowHouse.tileRed, thatch: false, porch: false, bloom: meadowHouse.bloomB },
    { wall: meadowHouse.wallSage, roof: meadowHouse.tileSlate, thatch: false, porch: true, bloom: meadowHouse.bloomC },
    { wall: meadowHouse.wallRose, roof: meadowHouse.thatch, thatch: true, porch: false, bloom: meadowHouse.bloomA }
  ];

  // Shared friendly-NPC appearance palettes. Each entry is one material reused
  // across every NPC, so individuality comes from deterministic seed picks
  // rather than per-NPC textures.
  function npcCloth(seed, color) {
    return new THREE.MeshStandardMaterial({ color, map: createMaterialDetailTexture(seed, "linen", 1.1, 1.3), roughness: 0.84 });
  }
  function npcLeather(seed, color) {
    return new THREE.MeshStandardMaterial({ color, map: createMaterialDetailTexture(seed, "leather", 1.1, 1.1), roughness: 0.88 });
  }
  const npcSkinPalette = [
    new THREE.MeshStandardMaterial({ color: 0xe5b48d, map: createMaterialDetailTexture("npc-skin-light", "skin", 1, 1), roughness: 0.74 }),
    new THREE.MeshStandardMaterial({ color: 0xc78f63, map: createMaterialDetailTexture("npc-skin-tan", "skin", 1, 1), roughness: 0.74 }),
    new THREE.MeshStandardMaterial({ color: 0x9c6a42, map: createMaterialDetailTexture("npc-skin-warm", "skin", 1, 1), roughness: 0.74 }),
    new THREE.MeshStandardMaterial({ color: 0x6f4a30, map: createMaterialDetailTexture("npc-skin-deep", "skin", 1, 1), roughness: 0.74 })
  ];
  const npcHairPalette = [
    new THREE.MeshStandardMaterial({ color: 0x2a1d14, map: createMaterialDetailTexture("npc-hair-black", "hide", 1, 1.3), roughness: 0.92 }),
    new THREE.MeshStandardMaterial({ color: 0x5a3a22, map: createMaterialDetailTexture("npc-hair-brown", "hide", 1, 1.3), roughness: 0.92 }),
    new THREE.MeshStandardMaterial({ color: 0x8a4b2a, map: createMaterialDetailTexture("npc-hair-auburn", "hide", 1, 1.3), roughness: 0.92 }),
    new THREE.MeshStandardMaterial({ color: 0xb9a06a, map: createMaterialDetailTexture("npc-hair-blond", "hide", 1, 1.3), roughness: 0.92 }),
    new THREE.MeshStandardMaterial({ color: 0xc9c4bb, map: createMaterialDetailTexture("npc-hair-grey", "hide", 1, 1.3), roughness: 0.92 })
  ];
  const npcTrimPalette = [
    new THREE.MeshStandardMaterial({ color: 0xb89a52, roughness: 0.6, metalness: 0.12 }),
    new THREE.MeshStandardMaterial({ color: 0x9a4738, roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: 0x3f6f6a, roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ color: 0xcfc4ad, roughness: 0.7 })
  ];
  const npcGarmentPalettes = {
    meadow: [npcCloth("npc-mead-1", 0x375186), npcCloth("npc-mead-2", 0xad392a), npcCloth("npc-mead-3", 0x176659), npcCloth("npc-mead-4", 0xd88628), npcCloth("npc-mead-5", 0x386f81)],
    desert: [npcCloth("npc-des-1", 0xd5933e), npcCloth("npc-des-2", 0xc45126), npcCloth("npc-des-3", 0x9f5328), npcCloth("npc-des-4", 0xf3b954)],
    mountain: [npcCloth("npc-mtn-1", 0x467388), npcCloth("npc-mtn-2", 0x923445), npcCloth("npc-mtn-3", 0x294358), npcCloth("npc-mtn-4", 0x4e655c)],
    city: [npcCloth("npc-city-1", 0x304279), npcCloth("npc-city-2", 0x9f2f36), npcCloth("npc-city-3", 0x145e66), npcCloth("npc-city-4", 0x5a4884)],
    swamp: [npcCloth("npc-swp-1", 0x1e504a), npcCloth("npc-swp-2", 0x4f6632), npcCloth("npc-swp-3", 0x764332), npcCloth("npc-swp-4", 0x21554a)],
    briar: [npcCloth("npc-bri-1", 0x547634), npcCloth("npc-bri-2", 0x254e38), npcCloth("npc-bri-3", 0x914231), npcCloth("npc-bri-4", 0x274b3a)]
  };
  const npcLegPalette = [
    npcLeather("npc-leg-1", 0x4a3526),
    npcLeather("npc-leg-2", 0x5a4a36),
    npcLeather("npc-leg-3", 0x3a2c20),
    npcLeather("npc-leg-4", 0x6a5640)
  ];
  const npcApronMaterial = npcLeather("npc-apron", 0x8a6a44);
  const npcBootMaterial = npcLeather("npc-boot", 0x33241a);
  const valleyFolk = createValleyFolk(materials, {
    boot: npcBootMaterial, apron: npcApronMaterial, hair: npcHairPalette, coats: npcGarmentPalettes
  });

  const game = {
    state: "menu",
    wave: 0,
    kills: 0,
    enemies: [],
    fireballs: [],
    playerProjectiles: [],
    potions: [],
    nextEnemyId: 1,
    nextFireballId: 1,
    nextPotionId: 1,
    nextProjectileId: 1,
    gates: [],
    nextWaveIn: 0,
    bannerTime: 0,
    activityResultTime: 0,
    activityResultFade: 0,
    threat: "Low",
    cameraYaw: 0,
    cameraPitch: CAMERA_PITCH_DEFAULT,
    pointerActive: false,
    startedOnce: false,
    suppressControlLossUntil: 0,
    saveTimer: 0,
    menuPhase: "landing",
    pausedFromPlay: false,
    selectedCharacter: "knight",
    mode: "exploration",
    arenaGroup: null,
    skyGroup: null,
    explorationGroup: null,
    npcs: [],
    questItems: [],
    quests: [],
    activeNpc: null,
    dialogNpc: null,
    dialogVoiceKey: "",
    questMapTimer: 0,
    exploration: {
      origin: new THREE.Vector3(180, 0, 0),
      crownDrops: null,
      radius: valleyRadius,
      seed: "",
      xp: 0,
      lakes: [],
      villages: [],
      biomes: [],
      herbNodes: [],
      potionBenches: [],
      colliders: [],
      colliderGrid: new Map(),
      colliderCellSize: 8,
      signs: [], doors: [],
      roads: [],
      roadJunctions: [],
      terrainFlatZones: [],
      city: null,
      arenaCity: null,
      duties: null,
      brood: null,
      delves: [],
      caves: [],
      dungeonPois: [],
      respawnTownId: "",
      respawnLocal: null,
      respawnPoint: null,
      horse: null,
      discovered: new Set(),
      lookouts: [],
      windRun: null,
      lightGates: null,
      completed: false,
      arenaActivity: defaultArenaActivity(),
      // Wilds Director state: one record per original enemy seed point
      // (the world's "ecology map"), a tick countdown, and a round-robin
      // cursor into the records. Host-only; never persisted.
      wilds: { seedPoints: [], timer: 0, cursor: 0 },
      spawn: new THREE.Vector3(180, 0, 1.6)
    }
  };

  const dayClock = createDayNightClock({ cycleSeconds: DAY_CYCLE_SECONDS, startPhase: DAY_CYCLE_START_PHASE });
  let dayNightSystem = null;
  let dayTickAt = performance.now();
  let daySyncedAt = -Infinity;
  let dayHudPhase = "";

  function stableOnlineId() {
    const makeId = () => (typeof crypto !== "undefined" && crypto.randomUUID && crypto.randomUUID()) || Math.random().toString(36).slice(2);
    try {
      // A browser window and the installed app can share localStorage.
      // Keep a stable seat through reloads without discarding the other seat as self.
      const stored = sessionStorage.getItem("ironholdClientId");
      if (stored && /^[a-zA-Z0-9_-]{8,64}$/.test(stored)) {
        return stored;
      }
      const nextId = makeId();
      sessionStorage.setItem("ironholdClientId", nextId);
      return nextId;
    } catch (error) {
      return makeId();
    }
  }

  function storedRoomCode() {
    try {
      return normalizeRoomCode(localStorage.getItem(roomStorageKey) || "");
    } catch (error) {
      return "";
    }
  }

  function rememberRoomCode(code) {
    const safeCode = normalizeRoomCode(code);
    try {
      if (safeCode) {
        localStorage.setItem(roomStorageKey, safeCode);
      } else {
        localStorage.removeItem(roomStorageKey);
      }
    } catch (error) {
      // Storage can be unavailable in private or embedded browser contexts.
    }
  }

  const online = {
    localId: stableOnlineId(),
    loading: null,
    retryCode: "",
    client: null,
    topic: "",
    connected: false,
    role: null,
    roomCode: "",
    lastRoomCode: storedRoomCode(),
    lastRoomMode: "exploration",
    roomPhase: "lobby",
    combatRules: ["coop", 0],
    pvpLedger: null,
    pvpBoard: null,
    pvpLife: "",
    pvpHits: [],
    hostId: "",
    sendTimer: 0,
    worldSendTimer: 0,
    worldSeq: 0,
    lastWorldSeq: 0,
    pingTimer: 0,
    effectSeq: 0,
    // Estimated time (seconds) of joiner view staleness vs the host (roughly
    // half RTT). Also shown in the network debug view.
    viewDelaySeconds: 0.08,
    remotePlayers: new Map(),
    absentSince: new Map(),
    kickedIds: new Set()
  };

  let resumeFromPvpBoard = false;
  const pvpView = createPvpView(document, { close: closePvpBoard, rematch: startNextPvpRound });

  // Clamp visual prediction separately from the measured network delay.
  const REMOTE_LAG_COMP_MAX = 0.35;        // clamp for host-side lag-comp window (s)
  const DODGE_IFRAME_SECONDS = 0.32;       // invulnerability granted by a dodge/roll

  // Lightweight, opt-in network telemetry surfaced by the debug overlay
  // (toggled with the "-" key). Measurement only; never gates gameplay.
  const networkDebug = {
    visible: false,
    rttMs: 0,
    lastWorldAt: 0,
    worldSamples: [],
    lastWorldBytes: 0
  };
  const framePerformance = { start: 0, frames: 0, cpuTotal: 0, renderTotal: 0,
    fps: 0, cpuMs: 0, renderMs: 0, nextPanelAt: 0 };
  const debugPanel = document.createElement("div");
  debugPanel.hidden = true;
  debugPanel.style.cssText = [
    "position:absolute", "top:14px", "right:14px", "max-width:300px",
    "padding:9px 11px", "border:1px solid rgba(255,255,255,0.16)",
    "background:rgba(7,10,16,0.84)", "color:#d9ecff",
    "font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace",
    "white-space:pre", "pointer-events:none", "z-index:12",
    "border-radius:8px", "box-shadow:0 8px 24px rgba(0,0,0,0.28)"
  ].join(";");
  (hud || root).appendChild(debugPanel);

  function worldSnapshotRate() {
    const samples = networkDebug.worldSamples;
    if (samples.length < 2) {
      return 0;
    }
    const span = Math.max(250, samples[samples.length - 1] - samples[0]);
    return ((samples.length - 1) * 1000) / span;
  }

  function renderNetworkDebugPanel(force = false) {
    if (!networkDebug.visible) {
      if (!debugPanel.hidden) {
        debugPanel.hidden = true;
      }
      return;
    }
    debugPanel.hidden = false;
    const now = performance.now();
    if (!force && now < framePerformance.nextPanelAt) return;
    framePerformance.nextPanelAt = now + 250;
    const worldAge = networkDebug.lastWorldAt ? Math.round(now - networkDebug.lastWorldAt) : -1;
    const lines = [
      "Performance / net  [-] to close",
      `${framePerformance.fps.toFixed(0)} fps   CPU ${framePerformance.cpuMs.toFixed(1)}ms   render ${framePerformance.renderMs.toFixed(1)}ms`,
      `draws: ${renderer.info.render.calls}   triangles: ${Math.round(renderer.info.render.triangles / 1000)}k`,
      `buffers: ${renderer.info.memory.geometries}   pixel ratio: ${renderer.getPixelRatio().toFixed(2)}`,
      `role: ${online.role || "offline"}   conn: ${online.connected ? online.client.route : "no"}`,
      online.role === "join"
        ? `rtt: ${Math.round(networkDebug.rttMs)}ms   view delay: ${Math.round(online.viewDelaySeconds * 1000)}ms`
        : "rtt: host",
      online.role === "join"
        ? `world: ${worldSnapshotRate().toFixed(1)}/s  ${networkDebug.lastWorldBytes}B  age ${worldAge >= 0 ? worldAge + "ms" : "n/a"}`
        : `world out: ${online.remotePlayers.size} peer(s)`,
      `enemies: ${game.enemies.length}   fireballs: ${game.fireballs.length}`
    ];
    debugPanel.textContent = lines.join("\n");
  }

  function toggleNetworkDebug() {
    networkDebug.visible = !networkDebug.visible;
    framePerformance.start = 0;
    framePerformance.frames = 0;
    framePerformance.cpuTotal = 0;
    framePerformance.renderTotal = 0;
    renderNetworkDebugPanel(true);
  }

  function recordFramePerformance(startedAt, renderMs) {
    if (!startedAt) return;
    const now = performance.now();
    if (!framePerformance.start) framePerformance.start = startedAt;
    framePerformance.frames++;
    framePerformance.cpuTotal += now - startedAt;
    framePerformance.renderTotal += renderMs;
    const duration = now - framePerformance.start;
    if (duration < 500) return;
    framePerformance.fps = framePerformance.frames * 1000 / duration;
    framePerformance.cpuMs = framePerformance.cpuTotal / framePerformance.frames;
    framePerformance.renderMs = framePerformance.renderTotal / framePerformance.frames;
    framePerformance.start = now;
    framePerformance.frames = 0;
    framePerformance.cpuTotal = 0;
    framePerformance.renderTotal = 0;
  }

  function isNetworkDebugToggleKey(event) {
    return event.code === "Minus" || event.code === "NumpadSubtract"
      || event.key === "-" || event.key === "_";
  }

  // The host forwards guest chat. Echo locally on send so the speaker
  // does not have to wait for a round trip.
  const CHAT_MAX_LEN = 140;
  const CHAT_HISTORY = 5;
  const CHAT_FADE_MS = 6500;
  const CHAT_SEND_GAP_MS = 700;
  const CHAT_BURST_WINDOW_MS = 5000;
  const CHAT_BURST_LIMIT = 5;
  const chat = {
    open: false,
    panelShown: false,
    messages: [],
    lastSentAt: 0,
    suppressPauseUntil: 0,
    senders: new Map()
  };

  const player = {
    character: "knight",
    group: null,
    body: null,
    swordPivot: null,
    shieldPivot: null,
    staffPivot: null,
    leftArm: null,
    rightArm: null,
    leftLeg: null,
    rightLeg: null,
    swordBlade: null,
    weaponGroup: null,
    burstRing: null,
    castGlow: null,
    hitFlash: null,
    position: new THREE.Vector3(0, 0, 0),
    velocity: new THREE.Vector3(),
    yaw: 0,
    health: 100,
    maxHealth: 100,
    name: "Player",
    guard: 100,
    maxGuard: 100,
    mana: 100,
    maxMana: 100,
    manaRegen: 18,
    potionCooldown: 0,
    potionCooldownMax: 18,
    secondaryCooldown: 0,
    attacking: false,
    attackKind: "slash",
    attackTimer: 0,
    attackDuration: 0.42,
    attackCooldown: 0,
    queuedSkill: null,
    attackHitDone: false,
    blocking: false,
    blockHeld: false,
    rollTimer: 0,
    invulnTimer: 0,
    hurtTimer: 0,
    stunTime: 0,
    stunGrace: 0,
    combatRegenDelay: 0,
    parryWindow: 0,
    parryRecovery: 0,
    recovering: false,
    walkTime: 0,
    bowPivot: null,
    quiver: null,
    utilityCooldown: 0,
    payoffCooldown: 0,
    resolveTimer: 0
  };

  try {
    player.name = sanitizePlayerName(localStorage.getItem("ironholdPlayerName") || "");
  } catch (error) {
    player.name = "Player";
  }
  playerNameInput.value = player.name;

  function sanitizePlayerName(value) {
    const cleaned = (value || "").replace(/[^a-zA-Z0-9 _-]/g, "").replace(/\s+/g, " ").trim().slice(0, 14);
    return cleaned || "Player";
  }

  function syncPlayerName() {
    player.name = sanitizePlayerName(playerNameInput.value);
    playerNameInput.value = player.name;
    try {
      localStorage.setItem("ironholdPlayerName", player.name);
    } catch (error) {
      // Storage can be unavailable in private or embedded browser contexts.
    }
    sendOnlineMessage({ kind: "state", state: serializePlayerState() });
  }

  function addShadow(mesh) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  const primitiveGeometryCache = new Map();

  function primitiveGeometryKey(type, values) {
    return type + ":" + values.map(value => Number(value).toFixed(4)).join(":");
  }

  function cachedPrimitiveGeometry(type, values, factory) {
    const key = primitiveGeometryKey(type, values);
    let geometry = primitiveGeometryCache.get(key);
    if (!geometry) {
      geometry = factory();
      primitiveGeometryCache.set(key, geometry);
    }
    return geometry;
  }

  function makeBox(width, height, depth, material, x, y, z) {
    const mesh = new THREE.Mesh(
      cachedPrimitiveGeometry("box", [width, height, depth], () => new THREE.BoxGeometry(width, height, depth)),
      material
    );
    mesh.position.set(x || 0, y || 0, z || 0);
    return addShadow(mesh);
  }

  function makeCylinder(radiusTop, radiusBottom, height, radialSegments, material, x, y, z) {
    const segments = radialSegments || 16;
    const mesh = new THREE.Mesh(
      cachedPrimitiveGeometry(
        "cylinder",
        [radiusTop, radiusBottom, height, segments],
        () => new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments)
      ),
      material
    );
    mesh.position.set(x || 0, y || 0, z || 0);
    return addShadow(mesh);
  }

  function makeSphere(radius, material, x, y, z) {
    const mesh = new THREE.Mesh(
      cachedPrimitiveGeometry("sphere", [radius, 20, 14], () => new THREE.SphereGeometry(radius, 20, 14)),
      material
    );
    mesh.position.set(x || 0, y || 0, z || 0);
    return addShadow(mesh);
  }

  function explorationToWorld(localX, localZ, out = new THREE.Vector3()) {
    return out.set(game.exploration.origin.x + localX, 0, game.exploration.origin.z + localZ);
  }

  function explorationLocalPosition(position, out = new THREE.Vector3()) {
    return out.set(position.x - game.exploration.origin.x, 0, position.z - game.exploration.origin.z);
  }

  function addExplorationCollider(localX, localZ, radius, kind = "obstacle", box = null) {
    if (!Number.isFinite(localX) || !Number.isFinite(localZ) || !Number.isFinite(radius) || radius <= 0) {
      return;
    }
    const collider = {
      x: game.exploration.origin.x + localX,
      z: game.exploration.origin.z + localZ,
      radius,
      kind,
      box
    };
    game.exploration.colliders.push(collider);
    registerExplorationCollider(collider);
    return collider;
  }

  function explorationColliderCell(value) {
    return Math.floor(value / game.exploration.colliderCellSize);
  }

  function explorationColliderCellKey(cx, cz) {
    return cx + ":" + cz;
  }

  function registerExplorationCollider(collider) {
    const padding = collider.radius + 0.25;
    const minX = explorationColliderCell(collider.x - padding);
    const maxX = explorationColliderCell(collider.x + padding);
    const minZ = explorationColliderCell(collider.z - padding);
    const maxZ = explorationColliderCell(collider.z + padding);
    for (let cx = minX; cx <= maxX; cx += 1) {
      for (let cz = minZ; cz <= maxZ; cz += 1) {
        const key = explorationColliderCellKey(cx, cz);
        let bucket = game.exploration.colliderGrid.get(key);
        if (!bucket) {
          bucket = [];
          game.exploration.colliderGrid.set(key, bucket);
        }
        bucket.push(collider);
      }
    }
  }

  function explorationCollidersNear(worldX, worldZ, radius = 0) {
    if (!game.exploration.colliderGrid.size) {
      return game.exploration.colliders.filter(c => !c.disabled);
    }
    const queryRadius = Math.max(0.1, radius);
    const minX = explorationColliderCell(worldX - queryRadius);
    const maxX = explorationColliderCell(worldX + queryRadius);
    const minZ = explorationColliderCell(worldZ - queryRadius);
    const maxZ = explorationColliderCell(worldZ + queryRadius);
    const colliders = [];
    const seen = new Set();
    for (let cx = minX; cx <= maxX; cx += 1) {
      for (let cz = minZ; cz <= maxZ; cz += 1) {
        const bucket = game.exploration.colliderGrid.get(explorationColliderCellKey(cx, cz));
        if (!bucket) {
          continue;
        }
        for (const collider of bucket) {
          if (!collider.disabled && !seen.has(collider)) {
            seen.add(collider);
            colliders.push(collider);
          }
        }
      }
    }
    return colliders;
  }

  function characterKey(character) {
    return character === "wizard" || character === "ranger" || character === "sentinel" ? character : "knight";
  }

  function defaultCharacterProgress(character) {
    const key = characterKey(character);
    const weapon = defaultWeaponByCharacter[key];
    return {
      xp: 0,
      bestWave: 0,
      equipment: { weapon, apparel: "" },
      unlockedEquipment: [weapon],
      unlockedApparel: [],
      perks: []
    };
  }

  function validEquipmentForCharacter(character, equipmentId) {
    const key = characterKey(character);
    const definition = equipmentDefs[equipmentId];
    return !!definition && definition.character === key;
  }

  function equipmentIdsForCharacter(character) {
    const key = characterKey(character);
    return Object.entries(equipmentDefs)
      .filter(([, definition]) => definition.character === key)
      .map(([id]) => id);
  }

  function availableEquipmentForCharacter(character) {
    const key = characterKey(character);
    if (localGodModeEnabled()) {
      return equipmentIdsForCharacter(key);
    }
    const progress = getCharacterProgress(key);
    return (progress.unlockedEquipment || []).filter(id => validEquipmentForCharacter(key, id));
  }

  function normalizeCharacterProgress(source, character) {
    const normalized = defaultCharacterProgress(character);
    const entry = source && typeof source === "object" ? source : {};
    normalized.xp = Math.max(0, Math.floor(numberOrZero(entry.xp)));
    normalized.bestWave = Math.max(0, Math.floor(numberOrZero(entry.bestWave)));
    const unlocked = Array.isArray(entry.unlockedEquipment)
      ? entry.unlockedEquipment.filter(id => validEquipmentForCharacter(character, id))
      : [];
    for (const id of unlocked) {
      if (!normalized.unlockedEquipment.includes(id)) {
        normalized.unlockedEquipment.push(id);
      }
    }
    const weapon = entry.equipment && validEquipmentForCharacter(character, entry.equipment.weapon)
      ? entry.equipment.weapon
      : normalized.equipment.weapon;
    normalized.equipment.weapon = normalized.unlockedEquipment.includes(weapon) || localGodModeEnabled()
      ? weapon
      : normalized.equipment.weapon;
    if (Array.isArray(entry.unlockedApparel)) {
      normalized.unlockedApparel = [...new Set(entry.unlockedApparel
        .filter(id => typeof id === "string" && Object.hasOwn(apparelDefs, id)))];
      const worn = entry.equipment?.apparel;
      normalized.equipment.apparel = normalized.unlockedApparel.includes(worn) || worn === "" ? worn : normalized.unlockedApparel[0] || "";
    }
    normalized.perks = Array.isArray(entry.perks)
      ? entry.perks.filter(id => Object.hasOwn(perkDefs, id)).filter((id, index, values) => values.indexOf(id) === index)
      : [];
    return normalized;
  }

  function characterProgressNeedsMigration(entry, character) {
    const key = characterKey(character);
    if (!entry || typeof entry !== "object") {
      return true;
    }
    if (!entry.equipment || !validEquipmentForCharacter(key, entry.equipment.weapon)) {
      return true;
    }
    if (!Array.isArray(entry.unlockedEquipment) || !entry.unlockedEquipment.includes(defaultWeaponByCharacter[key])) {
      return true;
    }
    if (!Array.isArray(entry.perks) || !Array.isArray(entry.unlockedApparel)) {
      return true;
    }
    return false;
  }

  function equippedWeapon(character = player.character) {
    const key = characterKey(character);
    const progress = getCharacterProgress(key);
    const weapon = progress.equipment && progress.equipment.weapon;
    return validEquipmentForCharacter(key, weapon) ? weapon : defaultWeaponByCharacter[key];
  }

  function cycleEquippedWeapon() {
    const key = characterKey(player.character);
    const available = availableEquipmentForCharacter(key);
    if (available.length < 2) {
      showBanner(localGodModeEnabled() ? "No other kit available" : "No other kit unlocked yet", 1.8);
      return false;
    }
    const index = available.indexOf(equippedWeapon(key));
    return equipKit(key, available[(index + 1) % available.length]);
  }

  // Damage and reach are read on contact. Keep the equipment that paid
  // for the attack until its recovery ends, including swaps from menus.
  function kitChangeBlocked() {
    return !!player.draw || player.attacking || player.attackCooldown > 0 || player.rollTimer > 0;
  }

  function equipKit(key, id) {
    const progress = getCharacterProgress(key);
    const wearable = progress.unlockedApparel.includes(id);
    if (!wearable && !availableEquipmentForCharacter(key).includes(id)) return false;
    if (kitChangeBlocked()) {
      showBanner("Finish your move before changing kits", 1.5);
      return false;
    }
    if (wearable) progress.equipment.apparel = id;
    else progress.equipment.weapon = id;
    playSfx("equip");
    showBanner(wearable ? "Wearing " + apparelDefs[id].name
      : "Kit: " + equipmentDefs[id].name + (padLabels ? " - D-pad left to swap" : handheldMode ? " - Menu to swap" : " - 2 to swap"), 2.2);
    applyProgressionStats(false);
    if (!wearable) refreshLocalWeaponModel();
    saveProgress();
    sendOnlineMessage({ kind: "state", state: serializePlayerState() });
    updateHud();
    return true;
  }

  function currentMountTackId() {
    if (localGodModeEnabled()) {
      return ROADWARDEN_TACK_ID;
    }
    return progression && progression.exploration && progression.exploration.mountTackId === ROADWARDEN_TACK_ID
      ? ROADWARDEN_TACK_ID
      : "";
  }

  function hasRoadwardenTack() {
    return currentMountTackId() === ROADWARDEN_TACK_ID;
  }

  function activeMountDisplayName() {
    return mounts[game.exploration.horse?.mountId || currentMountId()].name;
  }

  function currentMountId() {
    const save=progression?.exploration;
    const active=save?.activeMountId;
    if (mountIds.includes(active) && (localGodModeEnabled() || mountUnlocked(save,active))) return active;
    return ownedMountIds()[0] || "horse";
  }

  function ownedMountIds() {
    if (localGodModeEnabled()) return mountIds.slice();
    return mountIds.filter(id=>mountUnlocked(progression?.exploration,id));
  }

  function mountedMoveSpeed() {
    const id=game.exploration.horse.mountId;
    const air=game.exploration.sky?.air;
    if (air) return mounts[id].airSpeed * (air.boost>0 ? 1.52 : 1);
    const {origin}=game.exploration;
    const x=player.position.x-origin.x, z=player.position.z-origin.z;
    const terrain=id==="courser" ? biomeAt(x,z)
      : id==="drake" ? "" : overlapsRoad(x,z,.4) ? "road" : "wild";
    return rideSpeed(id,hasRoadwardenTack(),terrain);
  }

  function mountedCollisionRadius() {
    const id=game.exploration.horse.mountId;
    return id==="horse" && hasRoadwardenTack() ? 1.28 : mounts[id].radius;
  }

  function sanitizedCombatProfile(character, weaponId, perks = [], level = 1) {
    const key = characterKey(character);
    const fallbackWeapon = defaultWeaponByCharacter[key];
    const safeWeapon = validEquipmentForCharacter(key, weaponId) ? weaponId : fallbackWeapon;
    const safePerks = Array.isArray(perks)
      ? perks.filter(id => Object.hasOwn(perkDefs, id)).filter((id, index, values) => values.indexOf(id) === index).slice(0, 8)
      : [];
    return { character: key, weaponId: safeWeapon, perks: safePerks, level: clamp(Math.floor(numberOrZero(level)), 1, maxLevel) };
  }

  function combatTuningFor(character = player.character, options = {}) {
    const key = characterKey(character);
    const profile = sanitizedCombatProfile(
      key,
      options.weaponId || equippedWeapon(key),
      Array.isArray(options.perks) ? options.perks : getCharacterProgress(key).perks || [],
      options.level ?? getCharacterLevel(key)
    );
    return trainedTuning(equipmentDefs[profile.weaponId], profile.perks, profile.level);
  }

  function grantEquipmentToCharacter(character, equipmentId, autoEquip = true) {
    const key = characterKey(character);
    if (!validEquipmentForCharacter(key, equipmentId)) {
      return null;
    }
    const progress = getCharacterProgress(key);
    let changed = false;
    if (!progress.unlockedEquipment.includes(equipmentId)) {
      progress.unlockedEquipment.push(equipmentId);
      changed = true;
    }
    if (autoEquip && (key !== player.character || !kitChangeBlocked()) && progress.equipment.weapon !== equipmentId) {
      progress.equipment.weapon = equipmentId;
      changed = true;
    }
    return changed ? equipmentDefs[equipmentId].name : null;
  }

  // Chests are personal in co-op. Read actual ownership, even if sandbox
  // mode makes every weapon available in the kit picker.
  function hasDelveGear(theme) {
    const progress = getCharacterProgress();
    return theme === "frost" ? progress.unlockedEquipment.includes(frostKits[player.character])
      : progress.unlockedApparel.includes(theme);
  }

  function claimDelveGear(theme) {
    const weapon = theme === "frost";
    if (hasDelveGear(theme) || (!weapon && !Object.hasOwn(apparelDefs, theme))) return null;
    for (const character of Object.keys(defaultWeaponByCharacter)) {
      if (weapon) {
        grantEquipmentToCharacter(character, frostKits[character], false);
      } else {
        const progress = getCharacterProgress(character);
        if (!progress.unlockedApparel.includes(theme)) progress.unlockedApparel.push(theme);
        progress.equipment.apparel ||= theme;
      }
    }
    if (!weapon) applyProgressionStats(false);
    const { name, summary } = weapon ? equipmentDefs[frostKits[player.character]] : apparelDefs[theme];
    return { name, summary };
  }

  function grantPerkToCharacter(character, perkId) {
    if (!perkDefs[perkId]) {
      return null;
    }
    const progress = getCharacterProgress(character);
    if (progress.perks.includes(perkId)) {
      return null;
    }
    progress.perks.push(perkId);
    return perkDefs[perkId].name;
  }

  function grantRpgRewardForQuest(questId) {
    const reward = questGear[questId];
    const unlocked = [];
    if (!reward) return unlocked;
    for (const character of Object.keys(defaultWeaponByCharacter)) {
      const kit = reward.kits && grantEquipmentToCharacter(character, reward.kits[character], false);
      const perk = reward.perk && grantPerkToCharacter(character, reward.perk);
      // Show the active hero's rewards once, even when all four learn a perk.
      if (character === player.character) {
        if (kit) unlocked.push(kit);
        if (perk) unlocked.push(perk);
      }
    }
    return unlocked;
  }

  function currentKitText() {
    const weapon = equipmentDefs[equippedWeapon()];
    const perks = getCharacterProgress().perks || [];
    const perkName = perks
      .map(perkId => perkDefs[perkId] && perkDefs[perkId].name)
      .filter(Boolean)
      .map(name => name.replace("Crownford ", ""))
      .join(" + ");
    const tackName = hasRoadwardenTack() ? " + Tack" : "";
    return (weapon ? weapon.name : "Starter Kit") + (perkName ? " + " + perkName : "") + tackName;
  }

  function currentKitTooltip(tuning = combatTuningFor()) {
    const definition = equipmentDefs[equippedWeapon()];
    if (!definition) {
      return "";
    }
    const abilities = helpClassGuide.find(entry => entry.character === definition.character).abilities;
    const effects = {};
    for (const key of Object.keys(definition.tuning)) effects[key] = tuning[key];
    if (definition.upgrade && getCharacterLevel() >= definition.upgrade.level) {
      for (const key of Object.keys(definition.upgrade.changes)) effects[key] = tuning[key];
    }
    for (const [key, value] of Object.entries(tuning)) {
      if (key.endsWith("Cost") && abilities.some(ability => key.startsWith(ability.id))) {
        effects[key] = value;
      }
    }
    return definition.name + "\n" + (definition.summary ? definition.summary + "\n" : "") + (definition.detail ? definition.detail + "\n" : "") + formatTuningSummary(effects).replaceAll("; ", "\n");
  }

  function defaultProgression() {
    return {
      version: 3,
      activeGame: null,
      characters: {
        knight: defaultCharacterProgress("knight"),
        wizard: defaultCharacterProgress("wizard"),
        ranger: defaultCharacterProgress("ranger"),
        sentinel: defaultCharacterProgress("sentinel")
      },
      exploration: {
        quests: {},
        discovered: [],
        contacts: [],
        leads: [],
        survey: null,
        records: {},
        quickstepBest: 0,
        townLayout: 2,
        ledger: readLedger(),
        moonwake: readMoonwake(),
        chimes: [],
        purse: readPurse(),
        crownDrops: [],
        trackedPerson: "",
        trackedQuest: "",
        respawnTownId: "",
        respawnLocal: null,
        completed: false,
        allQuestsCelebrated: false,
        horseUnlocked: false,
        drakeUnlocked: false,
        courserUnlocked: false,
        activeMountId: "horse",
        mountTackId: "",
        boons: { health: 0, guard: 0, mana: 0 },
        dungeonClears: {},
        caveFinds: {},
        familiar: "",
        openVaults: [],
        potionInventory: [],
        potionCooldownBonus: 0,
        herbs: 0,
        herbHintSeen: false,
        position: null,
        resources: null,
        seed: "",
        waymarks: [],
        guidanceSeen: false
      }
    };
  }

  function numberOrZero(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function normalizePotionInventoryItem(value) {
    if (!value || typeof value !== "object") {
      return null;
    }
    const kind = value.kind === "full" ? "full" : "small";
    if (kind === "full") {
      return { kind };
    }
    const healAmount = clamp(Math.ceil(numberOrZero(value.healAmount)), 1, 999);
    return { kind, healAmount };
  }

  function normalizePotionInventory(value) {
    if (!Array.isArray(value)) {
      return [];
    }
    return value
      .map(normalizePotionInventoryItem)
      .filter(Boolean)
      .slice(0, POTION_INVENTORY_CAPACITY);
  }

  function normalizeProgression(raw) {
    const base = defaultProgression();
    const source = raw && typeof raw === "object" ? raw : {};
    const sourceCharacters = source.characters && typeof source.characters === "object" ? source.characters : {};
    for (const character of ["knight", "wizard", "ranger", "sentinel"]) {
      base.characters[character] = normalizeCharacterProgress(sourceCharacters[character], character);
    }

    const sourceExploration = source.exploration && typeof source.exploration === "object" ? source.exploration : {};
    if (sourceExploration.quests && typeof sourceExploration.quests === "object") {
      for (const [id, quest] of Object.entries(sourceExploration.quests)) {
        if (!quest || typeof quest !== "object") {
          continue;
        }
        const state = ["available", "active", "ready", "done"].includes(quest.state) ? quest.state : "available";
        base.exploration.quests[id] = {
          state,
          heard: typeof quest.heard === "boolean" ? quest.heard : undefined,
          progress: Math.max(0, Math.floor(numberOrZero(quest.progress)))
        };
      }
    }
    const purse = base.exploration.purse = readPurse(sourceExploration.purse, base.exploration.quests);
    for (const [character, profile] of Object.entries(base.characters)) {
      // The purse is authoritative for purchases. Dungeon finds remain
      // independent of market stock and the selected item is per class.
      profile.unlockedEquipment = profile.unlockedEquipment.filter(id => !equipmentDefs[id].affix);
      profile.unlockedEquipment.push(...purse.owned.filter(id =>
        equipmentDefs[id]?.affix && equipmentDefs[id].character === character));
      if (!profile.unlockedEquipment.includes(profile.equipment.weapon) && !localGodModeEnabled()) {
        profile.equipment.weapon = defaultWeaponByCharacter[character];
      }
      profile.unlockedApparel = profile.unlockedApparel.filter(id => !marketApparel.includes(id));
      profile.unlockedApparel.push(...marketApparel.filter(id => purse.owned.includes(id)));
      if (!profile.unlockedApparel.includes(profile.equipment.apparel)) profile.equipment.apparel = "";
    }
    base.exploration.records = readRecords(sourceExploration.records);
    const best = sourceExploration.quickstepBest;
    if (Number.isFinite(best) && best > 0 && best <= lapLimit) base.exploration.quickstepBest = best;
    base.exploration.townLayout = sourceExploration.townLayout===2 ? 2 : 1;
    base.exploration.ledger = readLedger(sourceExploration.ledger);
    base.exploration.moonwake = readMoonwake(sourceExploration.moonwake);
    base.exploration.chimes = readChimes(sourceExploration.chimes);
    base.exploration.contacts = knownContacts(sourceExploration.contacts);
    base.exploration.leads = readLeads(sourceExploration.leads);
    if (base.exploration.contacts.includes(sourceExploration.trackedPerson)) {
      base.exploration.trackedPerson = sourceExploration.trackedPerson;
    }
    if (Object.hasOwn(base.exploration.quests, sourceExploration.trackedQuest)) {
      base.exploration.trackedQuest = sourceExploration.trackedQuest;
    }
    base.exploration.discovered = Array.isArray(sourceExploration.discovered)
      ? sourceExploration.discovered.filter(value => typeof value === "string").slice(0, 32)
      : [];
    base.exploration.respawnTownId = typeof sourceExploration.respawnTownId === "string"
      ? sourceExploration.respawnTownId.slice(0, 64)
      : "";
    if (sourceExploration.respawnLocal && typeof sourceExploration.respawnLocal === "object") {
      const x = Number(sourceExploration.respawnLocal.x);
      const z = Number(sourceExploration.respawnLocal.z);
      if (Number.isFinite(x) && Number.isFinite(z) && Math.hypot(x, z) <= valleyRadius) {
        base.exploration.respawnLocal = {
          x: Math.round(x * 100) / 100,
          z: Math.round(z * 100) / 100
        };
      }
    }
    base.exploration.completed = !!sourceExploration.completed;
    base.exploration.allQuestsCelebrated = !!sourceExploration.allQuestsCelebrated;
    base.exploration.horseUnlocked = !!sourceExploration.horseUnlocked;
    base.exploration.drakeUnlocked = !!sourceExploration.drakeUnlocked;
    base.exploration.courserUnlocked = !!sourceExploration.courserUnlocked;
    base.exploration.activeMountId = mountIds.includes(sourceExploration.activeMountId)
      ? sourceExploration.activeMountId
      : "horse";
    base.exploration.mountTackId = sourceExploration.mountTackId === ROADWARDEN_TACK_ID ? ROADWARDEN_TACK_ID : "";
    const sourceBoons = sourceExploration.boons && typeof sourceExploration.boons === "object" ? sourceExploration.boons : {};
    base.exploration.boons.health = Math.max(0, Math.floor(numberOrZero(sourceBoons.health)));
    base.exploration.boons.guard = Math.max(0, Math.floor(numberOrZero(sourceBoons.guard)));
    base.exploration.boons.mana = Math.max(0, Math.floor(numberOrZero(sourceBoons.mana)));
    for (const {id} of caverns) {
      const mask = sourceExploration.caveFinds?.[id];
      if (Number.isInteger(mask) && mask>=1 && mask<=3) base.exploration.caveFinds[id]=mask;
    }
    base.exploration.openVaults = readLeads(sourceExploration.openVaults).filter(id => dungeonDefinition(id));
    if (sourceExploration.dungeonClears && typeof sourceExploration.dungeonClears === "object") {
      for (const [id, cleared] of Object.entries(sourceExploration.dungeonClears)) {
        if (typeof id === "string" && (familiarId(id) ? cleared === true : cleared)) {
          base.exploration.dungeonClears[id] = true;
        }
      }
    }
    base.exploration.familiar = selectedFamiliar(base.exploration, sourceExploration.familiar);
    base.exploration.potionInventory = normalizePotionInventory(sourceExploration.potionInventory);
    base.exploration.potionCooldownBonus = clamp(Math.floor(numberOrZero(sourceExploration.potionCooldownBonus)), 0, 8);
    base.exploration.herbs = clamp(Math.floor(numberOrZero(sourceExploration.herbs)), 0, HERB_POUCH_CAP);
    base.exploration.herbHintSeen = !!sourceExploration.herbHintSeen;
    if (sourceExploration.position && typeof sourceExploration.position === "object") {
      const x = numberOrZero(sourceExploration.position.x);
      const z = numberOrZero(sourceExploration.position.z);
      if (Number.isFinite(x) && Number.isFinite(z)) {
        base.exploration.position = { x, z };
      }
    }
    if (sourceExploration.resources && typeof sourceExploration.resources === "object") {
      base.exploration.resources = {
        character: characterKey(sourceExploration.resources.character),
        health: numberOrZero(sourceExploration.resources.health),
        guard: numberOrZero(sourceExploration.resources.guard),
        mana: numberOrZero(sourceExploration.resources.mana)
      };
    }
    base.exploration.guidanceSeen = !!sourceExploration.guidanceSeen;
    if (typeof sourceExploration.seed === "string" && /^explore-(local|[0-9]{4})$/.test(sourceExploration.seed)) {
      base.exploration.seed = sourceExploration.seed;
      base.exploration.crownDrops = readCrownDrops(sourceExploration.crownDrops, valleyRadius);
      if (sourceExploration.survey?.seed === sourceExploration.seed) {
        base.exploration.survey = survey(sourceExploration.survey, sourceExploration.seed).save();
      }
    }
    if (Array.isArray(sourceExploration.waymarks)) {
      base.exploration.waymarks = [...new Set(sourceExploration.waymarks.filter(i => Number.isInteger(i) && i >= 0 && i < 4))];
    }

    // Restore only permanent gear and training. Other payouts are never replayed.
    for (const [questId, { kits, perk }] of Object.entries(questGear)) {
      if (base.exploration.quests[questId]?.state !== "done") continue;
      for (const [character, progress] of Object.entries(base.characters)) {
        const id = kits?.[character];
        if (id && validEquipmentForCharacter(character, id) && !progress.unlockedEquipment.includes(id)) {
          progress.unlockedEquipment.push(id);
        }
        if (perk && !progress.perks.includes(perk)) progress.perks.push(perk);
      }
    }

    const sourceActive = source.activeGame && typeof source.activeGame === "object" ? source.activeGame : null;
    if (sourceActive && sourceActive.mode === "exploration") {
      base.activeGame = {
        mode: "exploration",
        character: characterKey(sourceActive.character),
        updatedAt: Math.max(0, Math.floor(numberOrZero(sourceActive.updatedAt)))
      };
    } else if (base.exploration.position || base.exploration.resources) {
      base.activeGame = {
        mode: "exploration",
        character: characterKey(base.exploration.resources && base.exploration.resources.character),
        updatedAt: 0
      };
    }
    return base;
  }

  function loadProgression() {
    try {
      const current = readSetting(saveKey);
      if (current !== null || LOCAL_GOD_MODE) return normalizeProgression(JSON.parse(current));

      // Both games share an origin. Copy a Fable save once, then progress independently.
      const legacy = readSetting(fableStorageKey);
      if (!legacy) return defaultProgression();
      const imported = normalizeProgression(JSON.parse(legacy));
      writeSetting(saveKey, JSON.stringify(imported));
      return imported;
    } catch (error) {
      return defaultProgression();
    }
  }

  progression = loadProgression();

  function savedActiveGame() {
    if (!progression || !progression.activeGame || progression.activeGame.mode !== "exploration") {
      return null;
    }
    if (!progression.exploration.position && !progression.exploration.resources) {
      return null;
    }
    return {
      mode: "exploration",
      character: characterKey(progression.activeGame.character),
      updatedAt: progression.activeGame.updatedAt || 0
    };
  }

  function writeProgressionToStorage() {
    try {
      const payload = JSON.stringify(progression);
      if (saveMenu?.save(payload)) return;
      localStorage.setItem(saveKey, payload);
      if (saveHint) {
        saveHint.textContent = "Saved locally";
        saveHint.hidden = true;
      }
    } catch (error) {
      if (saveHint) {
        saveHint.textContent = "Local save unavailable";
        saveHint.hidden = false;
      }
    }
  }

  function resetLocalProgression() {
    progression = defaultProgression();
    game.exploration.xp = 0;
  }

  function getCharacterProgress(character = player.character) {
    const key = characterKey(character);
    if (characterProgressNeedsMigration(progression.characters[key], key)) {
      progression.characters[key] = normalizeCharacterProgress(progression.characters[key], key);
    }
    return progression.characters[key];
  }

  function levelFromXp(xp) {
    let level = 1;
    const total = Math.max(0, Math.floor(numberOrZero(xp)));
    while (level < maxLevel && total >= xpForLevel(level + 1)) {
      level += 1;
    }
    return level;
  }

  function getCharacterLevel(character = player.character) {
    return levelFromXp(getCharacterProgress(character).xp);
  }

  function abilityUnlockLevel(ability) {
    return abilityUnlockLevels[ability] || 1;
  }

  function abilityDisplayName(ability) {
    return abilityDisplayNames[ability] || "Ability";
  }

  function hasAbility(ability, character = player.character) {
    if (localGodModeEnabled()) {
      return true;
    }
    return getCharacterLevel(character) >= abilityUnlockLevel(ability);
  }

  function showAbilityLocked(ability) {
    showBanner(abilityDisplayName(ability) + " unlocks at level " + abilityUnlockLevel(ability), 2.3);
  }

  function potionSlotUnlockLevel(index) {
    return POTION_SLOT_UNLOCK_LEVELS[index] || POTION_SLOT_UNLOCK_LEVELS[POTION_SLOT_UNLOCK_LEVELS.length - 1] || 1;
  }

  function potionSlotsUnlockedForLevel(level, { godMode = false } = {}) {
    if (godMode) {
      return POTION_INVENTORY_CAPACITY;
    }
    const safeLevel = Math.max(1, Math.floor(numberOrZero(level)));
    return clamp(
      POTION_SLOT_UNLOCK_LEVELS.filter(unlockLevel => safeLevel >= unlockLevel).length,
      0,
      POTION_INVENTORY_CAPACITY
    );
  }

  function unlockedPotionSlotCount(character = player.character) {
    return potionSlotsUnlockedForLevel(getCharacterLevel(character), { godMode: localGodModeEnabled() });
  }

  function potionSlotUnlocks() {
    return POTION_SLOT_UNLOCK_LEVELS.slice(0, POTION_INVENTORY_CAPACITY).map((level, index) => ({
      level,
      name: "Potion pouch slot " + (index + 1)
    }));
  }

  function sortUnlocks(unlocks) {
    return unlocks.slice().sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
  }

  function characterLevelUnlocks(character) {
    const { abilities } = helpClassGuide.find(hero => hero.character === character);
    const { unlockedEquipment, unlockedApparel, perks } = getCharacterProgress(character);
    const unlocks = [...potionSlotUnlocks(), ...trainingFor(character)];
    for (const { id } of abilities) {
      unlocks.push({ level: abilityUnlockLevel(id), name: abilityDisplayName(id) });
    }
    for (const id of perks) {
      const perk = perkDefs[id];
      perk.levels.slice(1).forEach((level, i) => unlocks.push({level, name:perk.name + " " + (i + 2)}));
    }
    for (const [id, kit] of Object.entries(equipmentDefs)) {
      if (kit.character !== character) continue;
      if (kit.upgrade && unlockedEquipment.includes(id)) {
        unlocks.push({level:kit.upgrade.level, name:kit.name + " upgrade"});
      }
      if (kit.level && !unlockedEquipment.includes(id)) unlocks.push({level:kit.level, name:kit.name + " in Market"});
    }
    for (const id of marketApparel) {
      const item = apparelDefs[id];
      if (!unlockedApparel.includes(id)) unlocks.push({level:item.level, name:item.name + " in Market"});
    }
    return sortUnlocks(unlocks);
  }

  function nextUnlockText(character = player.character) {
    const level = getCharacterLevel(character);
    const unlocks = characterLevelUnlocks(character);
    const next = unlocks.find(unlock => unlock.level > level);
    if (!next) return "Max level";
    const names = unlocks.filter(step => step.level === next.level).map(step => step.name);
    return names.join(" · ") + " at level " + next.level;
  }

  function levelRewardText(level, character = player.character) {
    const unlocked = characterLevelUnlocks(character).filter(unlock => unlock.level === level).map(unlock => unlock.name);
    return unlocked.length ? unlocked.join(" · ") : "Stats increased";
  }

  function wizardPotionTier(level = getCharacterLevel("wizard"), tuning = combatTuningFor("wizard")) {
    if (level >= tuning.wizardPotionTier3Level) {
      return { tier: 3, heal: tuning.wizardPotionHealT3, cooldown: tuning.wizardPotionCooldownT3, radius: tuning.wizardPotionRadiusT3, splash: tuning.wizardPotionSplashHeal };
    }
    if (level >= tuning.wizardPotionTier2Level) {
      return { tier: 2, heal: tuning.wizardPotionHealT2, cooldown: tuning.wizardPotionCooldownT2, radius: tuning.wizardPotionRadiusT2, splash: 0 };
    }
    return { tier: 1, heal: tuning.wizardPotionHealT1, cooldown: tuning.wizardPotionCooldownT1, radius: tuning.wizardPotionRadiusT1, splash: 0 };
  }

  function progressionStatsFor(character = player.character) {
    const level = getCharacterLevel(character);
    // Quest boons and gear add flat stats. Taper passive growth so
    // late gear still matters and the cost of a missed attack stays visible.
    const steps = Math.min(level - 1, 6) + Math.max(0, level - 7) * .5;
    const boons = progression.exploration.boons || { health: 0, guard: 0, mana: 0 };
    const kit = combatTuningFor(character);
    let stats;
    if (character === "wizard") {
      const potion = wizardPotionTier(level, kit);
      stats = {
        maxHealth: 48 + steps * 4 + (boons.health || 0),
        maxGuard: 0,
        maxMana: 72 + steps * 6 + (boons.mana || 0),
        manaRegen: 14 + steps * 0.35,
        potionCooldownMax: Math.max(kit.wizardPotionCooldownFloor, potion.cooldown - (progression.exploration.potionCooldownBonus || 0))
      };
    } else if (character === "ranger") {
      // Focus reuses the mana fields: small pool, fast regen.
      stats = {
        maxHealth: 54 + steps * 4 + (boons.health || 0),
        maxGuard: 0,
        maxMana: 64 + steps * 6 + (boons.mana || 0),
        manaRegen: 11.5 + steps * 0.45,
        potionCooldownMax: 18
      };
    } else if (character === "sentinel") {
      // Vigor reuses the mana fields: second-tankiest health, but no block or
      // dodge - the slow vigor regen is the brake on its melee control loop.
      stats = {
        maxHealth: 68 + steps * 5 + (boons.health || 0),
        maxGuard: 0,
        maxMana: 58 + steps * 5 + (boons.mana || 0),
        manaRegen: 10.5 + steps * 0.4,
        potionCooldownMax: 18
      };
    } else {
      stats = {
        maxHealth: 78 + steps * 6 + (boons.health || 0),
        maxGuard: 68 + steps * 7 + (boons.guard || 0),
        maxMana: 0,
        manaRegen: 0,
        potionCooldownMax: 18
      };
    }
    stats.maxHealth = Math.floor(stats.maxHealth);
    stats.maxGuard = Math.floor(stats.maxGuard);
    stats.maxMana = Math.floor(stats.maxMana);
    // Equipped-kit stat identity (small sidegrade modifiers).
    const worn = getCharacterProgress(character).equipment.apparel;
    const apparel = worn && apparelDefs[worn];
    stats.maxHealth += (kit.kitHealthBonus || 0) + (apparel?.health || 0);
    stats.kitMoveSpeedMul = (kit.kitMoveSpeedMul || 1) * (apparel?.speed || 1);
    stats.guardRegen = (22 + steps * .25) * (apparel?.regen || 1);
    stats.potionHealing = apparel?.healing || 1;
    if (stats.maxGuard > 0) {
      stats.maxGuard += (kit.kitGuardBonus || 0) + (apparel?.reserve || 0);
    }
    if (stats.maxMana > 0) {
      stats.maxMana += (kit.kitManaBonus || 0) + (apparel?.reserve || 0);
      stats.manaRegen *= (kit.kitManaRegenMul || 1) * (apparel?.regen || 1);
    }
    return stats;
  }

  function applyProgressionStats(resetVitals = false) {
    const stats = progressionStatsFor(player.character);
    const healthRatio = player.maxHealth > 0 ? clamp(player.health / player.maxHealth, 0, 1) : 1;
    const guardRatio = player.maxGuard > 0 ? clamp(player.guard / player.maxGuard, 0, 1) : 1;
    const manaRatio = player.maxMana > 0 ? clamp(player.mana / player.maxMana, 0, 1) : 1;
    player.kitMoveSpeedMul = stats.kitMoveSpeedMul;
    player.motion?.wearApparel(getCharacterProgress().equipment.apparel);
    player.motion?.wearSkin(progression.exploration.purse.skin);
    player.guardRegen = stats.guardRegen;
    player.potionHealing = stats.potionHealing;
    player.maxHealth = stats.maxHealth;
    player.maxGuard = stats.maxGuard;
    player.maxMana = stats.maxMana;
    player.manaRegen = stats.manaRegen;
    player.potionCooldownMax = stats.potionCooldownMax;
    if (resetVitals) {
      player.health = player.maxHealth;
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
      player.potionCooldown = 0;
      player.secondaryCooldown = 0;
      player.attackCooldown = 0;
      resetTechnique(player);
    } else {
      player.health = clamp(Math.max(1, healthRatio * player.maxHealth), 1, player.maxHealth);
      player.guard = player.maxGuard > 0 ? clamp(guardRatio * player.maxGuard, 0, player.maxGuard) : 0;
      player.mana = player.maxMana > 0 ? clamp(manaRatio * player.maxMana, 0, player.maxMana) : 0;
      player.potionCooldown = Math.min(player.potionCooldown, player.potionCooldownMax);
    }
  }

  function addProgressionBoon(boon) {
    const boons = progression.exploration.boons;
    boons.health += Math.max(0, Math.floor(numberOrZero(boon.health)));
    boons.guard += Math.max(0, Math.floor(numberOrZero(boon.guard)));
    boons.mana += Math.max(0, Math.floor(numberOrZero(boon.mana)));
    if (boon.potionCooldown) {
      progression.exploration.potionCooldownBonus = clamp(progression.exploration.potionCooldownBonus + Math.floor(numberOrZero(boon.potionCooldown)), 0, 8);
    }
    applyProgressionStats(false);
  }

  function captureExplorationProgress() {
    if (!progression || !progression.exploration) {
      return;
    }
    const exploration = progression.exploration;
    if (game.mode === "exploration" && game.quests.length > 0) {
      exploration.seed = game.exploration.seed;
      if (game.exploration.crownDrops) exploration.crownDrops = game.exploration.crownDrops.save();
      exploration.townLayout = 2;
      if (game.exploration.atlas) exploration.survey = game.exploration.atlas.save();
      exploration.waymarks = game.questItems.filter(item => item.questId === ROADWARDEN_TACK_QUEST_ID && item.collected)
        .map(item => item.waymarkIndex);
      exploration.quests = {};
      for (const quest of game.quests) {
        exploration.quests[quest.id] = { state: quest.state, heard: quest.heard, progress: quest.progress };
      }
      exploration.discovered = Array.from(game.exploration.discovered || []);
      // A referral or offer pin can coexist with the selected quest.
      const offer = getQuest(route?.questId);
      exploration.trackedPerson = route?.person || (offer?.state === "available" ? offer.giver : "");
      exploration.respawnTownId = game.exploration.respawnTownId || "";
      exploration.respawnLocal = game.exploration.respawnLocal
        ? { x: game.exploration.respawnLocal.x, z: game.exploration.respawnLocal.z }
        : null;
      exploration.potionInventory = normalizePotionInventory(exploration.potionInventory);
      exploration.completed = !!game.exploration.completed;
      exploration.allQuestsCelebrated = !!game.exploration.allQuestsCelebrated;
      if (!localGodModeEnabled()) {
        exploration.horseUnlocked = exploration.horseUnlocked
          || (!!game.exploration.horse && (game.exploration.horse.mountId || "horse") === "horse");
      }
    }
    const grave = player.passage?.yard;
    if (grave || (game.mode === "exploration" && game.state === "playing" && !localPlayerInSharedActivity())) {
      // Resume at the takeoff point or cave entrance, keeping earned rewards.
      const local = explorationLocalPosition(grave ? grave.position : game.exploration.sky?.air?.departure || currentCave()?.entry || player.position, new THREE.Vector3());
      exploration.position = {
        x: Math.round(local.x * 100) / 100,
        z: Math.round(local.z * 100) / 100
      };
      exploration.resources = {
        character: player.character,
        health: grave ? player.maxHealth : Math.round(player.health * 10) / 10,
        guard: grave ? player.maxGuard : Math.round(player.guard * 10) / 10,
        mana: grave ? player.maxMana : Math.round(player.mana * 10) / 10
      };
      progression.activeGame = {
        mode: "exploration",
        character: player.character,
        updatedAt: Date.now()
      };
    }
  }

  function saveProgress() {
    if (!progression || !sessionIsActive()) {
      return;
    }
    captureExplorationProgress();
    // A failed first render must not overwrite the player's last good save.
    if (!sessionLoad.active) writeProgressionToStorage();
  }

  function applySavedExplorationProgress() {
    const saved = progression.exploration;
    for (const quest of game.quests) {
      const savedQuest = saved.quests && saved.quests[quest.id];
      if (!savedQuest) {
        continue;
      }
      quest.state = ["available", "active", "ready", "done"].includes(savedQuest.state) ? savedQuest.state : quest.state;
      quest.heard = heardOffer({ ...savedQuest, giver:quest.giver }, saved.contacts);
      if (quest.type !== "wild" && quest.heard && !saved.contacts.includes(quest.giver)) saved.contacts.push(quest.giver);
      quest.progress = clamp(Math.floor(numberOrZero(savedQuest.progress)), 0, quest.target);
      if (quest.id === "skyDrake") quest.objective = drakeTrials[quest.progress].objective;
      if (quest.progress >= quest.target && quest.state === "active") {
        quest.state = "ready";
      }
      if (quest.id === "horse" && quest.state === "done") {
        saved.horseUnlocked = true;
      }
      if (quest.id === "skyDrake" && quest.state === "done") {
        saved.drakeUnlocked = true;
      }
      if (quest.id === "duneCourser" && quest.state === "done") {
        saved.courserUnlocked = true;
      }
    }
    game.exploration.discovered = new Set(Array.isArray(saved.discovered) ? saved.discovered : []);
    game.exploration.roadBonus=roadBonus(game.exploration.discovered);
    game.exploration.respawnTownId = typeof saved.respawnTownId === "string" ? saved.respawnTownId : "";
    game.exploration.respawnLocal = normalizeRespawnLocal(saved.respawnLocal, game.exploration.radius);
    game.exploration.respawnPoint = null;
    game.exploration.completed = !!saved.completed;
    game.exploration.allQuestsCelebrated = !!saved.allQuestsCelebrated;
  }

  function savedExplorationWorldPosition() {
    const position = progression.exploration.position;
    if (!position) {
      return null;
    }
    const x = numberOrZero(position.x);
    const z = numberOrZero(position.z);
    if (!Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x, z) > game.exploration.radius - 3) {
      return null;
    }
    if (progression.exploration.townLayout===1) {
      const old=formerTown(game.exploration.villages,x,z);
      if (old) return townArrival(old);
    }
    return explorationToWorld(x, z, new THREE.Vector3());
  }

  function restoreSavedResources() {
    const resources = progression.exploration.resources;
    if (!resources || resources.character !== player.character) {
      return;
    }
    player.health = clamp(resources.health, 1, player.maxHealth);
    player.guard = player.maxGuard > 0 ? clamp(resources.guard, 0, player.maxGuard) : 0;
    player.mana = player.maxMana > 0 ? clamp(resources.mana, 0, player.maxMana) : 0;
  }

  function storedPotions() {
    if (!progression || !progression.exploration) {
      return [];
    }
    progression.exploration.potionInventory = normalizePotionInventory(progression.exploration.potionInventory);
    return progression.exploration.potionInventory;
  }

  function storedPotionFromDrop(potion) {
    if (!potion) {
      return null;
    }
    if (potion.kind === "wizard") {
      // Pocketed Healing Draughts become standard stored potions: the heal
      // amount carries over, the shared splash/radius support behavior does
      // not. Drunk later with H like any pouch potion.
      return normalizePotionInventoryItem({ kind: "small", healAmount: potion.healAmount });
    }
    return normalizePotionInventoryItem({
      kind: potion.fullHeal || potion.kind === "full" ? "full" : "small",
      healAmount: potion.healAmount
    });
  }

  function potionStorableNow(potion) {
    if (!potion) {
      return false;
    }
    if (potion.kind !== "wizard") {
      return true;
    }
    return clock.elapsedTime - (potion.droppedAt || 0) >= WIZARD_DRAUGHT_POCKET_DELAY;
  }

  function storedPotionFromMessage(message) {
    return normalizePotionInventoryItem({
      kind: message.fullHeal || message.potionKind === "full" ? "full" : "small",
      healAmount: message.healAmount
    });
  }

  // Stored items and party messages carry the base value. Apply the
  // drinker's apparel exactly once, when the potion is consumed.
  function potionValue(item, multiplier = 1) {
    return Math.round((item.healAmount || 0) * multiplier);
  }

  function storedPotionLabel(item) {
    if (!item) {
      return "-";
    }
    return item.kind === "full" ? "Full" : "+" + potionValue(item,player.potionHealing);
  }

  function storedPotionName(item) {
    if (!item) {
      return "Empty potion slot";
    }
    return item.kind === "full" ? "Full recovery potion" : "Health potion " + storedPotionLabel(item);
  }

  function canStorePotionDrop(potion) {
    return !!storedPotionFromDrop(potion) && storedPotions().length < unlockedPotionSlotCount();
  }

  function potionPickupColor(potion) {
    if (!potion) {
      return 0xff7f96;
    }
    if (potion.kind === "wizard") {
      return 0x7ae8ff;
    }
    return potion.fullHeal ? 0xffd56a : 0xff7f96;
  }

  function storePotionItem(item, { showMessage = true } = {}) {
    const normalized = normalizePotionInventoryItem(item);
    if (!normalized) {
      return false;
    }
    const inventory = storedPotions();
    const unlockedSlots = unlockedPotionSlotCount();
    if (inventory.length >= unlockedSlots) {
      if (showMessage) {
        showBanner(unlockedSlots > 0 ? "Potion pouch full" : "Potion slot unlocks at level " + potionSlotUnlockLevel(0), 1.8);
      }
      return false;
    }
    inventory.push(normalized);
    if (showMessage) {
      showBanner("Stored " + storedPotionName(normalized) + " " + inventory.length + "/" + unlockedSlots, 2.2);
      playSfx("bottle", .82);
    }
    saveProgress();
    updateHud();
    return true;
  }

  function applyStoredPotion(item) {
    const beforeHeal = player.health;
    player.health = item.kind === "full"
      ? player.maxHealth
      : Math.min(player.maxHealth, player.health + potionValue(item,player.potionHealing));
    const healed = Math.ceil(player.health - beforeHeal);
    spawnImpact(player.position, item.kind === "full" ? 0xffd56a : 0xff7f96, 18, "boon");
    playSfx("potion", item.kind === "full" ? 1.15 : 0.9);
    showBanner(item.kind === "full" ? "Used full recovery potion" : "Used potion +" + healed);
    sendOnlineMessage({ kind: "state", state: serializePlayerState() });
  }

  function useStoredPotionAtIndex(index = 0) {
    if (player.stunTime > 0) return false;
    const inventory = storedPotions();
    if (index >= unlockedPotionSlotCount()) {
      showBanner("Potion slot unlocks at level " + potionSlotUnlockLevel(index), 1.8);
      return false;
    }
    const item = inventory[index];
    if (!item) {
      showBanner("No stored potion", 1.6);
      return false;
    }
    if (player.health >= player.maxHealth) {
      showBanner("Health already full", 1.6);
      return false;
    }
    inventory.splice(index, 1);
    applyStoredPotion(item);
    saveProgress();
    updateHud();
    if (!handheldJournal.hidden && heroPage) {
      updateJournalVitals(heroPage, player);
      const next = potionSlotButtons.find(button => !button.disabled);
      (next || document.getElementById("gearTab")).focus({preventScroll:true});
    }
    return true;
  }

  function handlePotionHotkey() {
    return useStoredPotionAtIndex(0);
  }

  // ---- Valley herbs: counted gathering material for potion benches ---------
  function herbCount() {
    if (!progression || !progression.exploration) {
      return 0;
    }
    progression.exploration.herbs = clamp(Math.floor(numberOrZero(progression.exploration.herbs)), 0, HERB_POUCH_CAP);
    return progression.exploration.herbs;
  }

  function gainHerb() {
    const count = herbCount();
    if (count >= HERB_POUCH_CAP) {
      return false;
    }
    progression.exploration.herbs = Math.min(HERB_POUCH_CAP,count + (fieldBoon("garden") ? 2 : 1));
    return true;
  }

  function spendHerbs(amount) {
    progression.exploration.herbs = Math.max(0, herbCount() - Math.max(0, Math.floor(numberOrZero(amount))));
  }

  const potionSlotButtons = [];

  function ensurePotionSlotButtons() {
    if (!potionSlots || potionSlotButtons.length === POTION_INVENTORY_CAPACITY) {
      return;
    }
    potionSlots.replaceChildren();
    potionSlotButtons.length = 0;
    for (let i = 0; i < POTION_INVENTORY_CAPACITY; i += 1) {
      const button = document.createElement("button");
      button.className = "potion-slot";
      button.type = "button";
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "potion-slot-icon");
      icon.setAttribute("viewBox", "0 0 32 32");
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = '<path d="M12 3h8M14 3v7l-5 8a7 7 0 0 0 6 11h2a7 7 0 0 0 6-11l-5-8V3"/><path d="M10 21h12"/>';
      const label = document.createElement("span");
      label.className = "potion-slot-label";
      button.append(icon, label);
      button.addEventListener("click", () => useStoredPotionAtIndex(i));
      potionSlots.appendChild(button);
      potionSlotButtons.push(button);
    }
  }

  let potionInventoryUiKey = "";

  function updatePotionInventoryUi() {
    if (!potionInventory || !potionSlots) {
      return;
    }
    const visible = game.mode === "exploration" && !!progression && !!progression.exploration;
    potionInventory.hidden = !visible;
    if (!visible) {
      return;
    }
    ensurePotionSlotButtons();
    const inventory = storedPotions();
    const unlockedSlots = unlockedPotionSlotCount();
    const herbs = herbCount();
    potionInventory.hidden = !unlockedSlots && !herbs && !inventory.some(Boolean);
    const uiKey = JSON.stringify([unlockedSlots, herbs, inventory]);
    if (uiKey === potionInventoryUiKey) {
      return;
    }
    potionInventoryUiKey = uiKey;
    for (let i = 0; i < POTION_INVENTORY_CAPACITY; i += 1) {
      const item = inventory[i] || null;
      const button = potionSlotButtons[i];
      if (!button) {
        continue;
      }
      const locked = i >= unlockedSlots;
      const label = button.querySelector(".potion-slot-label");
      if (label) {
        label.textContent = locked ? "Lv " + potionSlotUnlockLevel(i) : storedPotionLabel(item);
      }
      button.classList.toggle("filled", !!item);
      button.classList.toggle("full", item && item.kind === "full");
      button.classList.toggle("empty", !item && !locked);
      button.classList.toggle("locked", locked);
      button.disabled = locked || !item;
      button.title = locked
        ? "Potion slot unlocks at level " + potionSlotUnlockLevel(i) + (item ? " - " + storedPotionName(item) + " waiting here" : "")
        : item ? storedPotionName(item) + " - use when wounded" : "Empty potion slot";
      button.setAttribute("aria-label", button.title);
    }
    if (herbReadout && herbCountText) {
      herbReadout.hidden = herbs <= 0;
      herbCountText.textContent = herbs + "/" + HERB_POUCH_CAP;
      herbReadout.title = "Valley herbs - brew potions at any village potion bench";
    }
  }

  function restoreSavedTownRespawnPoint() {
    return restoreTownRespawnPoint(game.exploration, explorationToWorld);
  }

  function setExplorationRespawnTown(village) {
    return setTownRespawnPoint(game.exploration, village, explorationToWorld);
  }

  function currentExplorationRespawnPosition() {
    const world = game.exploration;
    const town = world.villages.find(v => v.id === world.respawnTownId);
    return town ? townArrival(town) : currentTownRespawnPosition(world, explorationToWorld);
  }

  function explorationGuidanceText() {
    const level = getCharacterLevel();
    if (localGodModeEnabled()) {
      if (padLabels) return "Sandbox · D-pad left for kits, right for mounts";
      return "Local god mode enabled: all kits, mounts, tack, and abilities are available for testing. Press 2 for kits and 3 for mounts.";
    }
    if (!progression.exploration.guidanceSeen) {
      if (padLabels) return padLabels.X + " talk  ·  " + padLabels.View + " journal  ·  " + padLabels.Menu + " for controls";
      return handheldMode ? "Follow the gold arrow to Sella. Tap the minimap to set a destination."
        : "WASD move  ·  E talk  ·  M map  ·  V view";
    }
    if (player.character === "knight" && !hasAbility("bash")) {
      return "Level " + level + " knight. " + nextUnlockText() + ".";
    }
    return "Follow the gold arrow or choose a trail in your journal.";
  }

  function defaultArenaActivity() {
    return {
      active: false,
      phase: "idle",
      activityId: "",
      wave: 0,
      seed: 0,
      sigils: [],
      redraws: 0,
      redrawn: false,
      strikes: new Map(),
      untouched: true,
      ward: false,
      oath: false,
      pot: 0,
      lastClear: null,
      lastOath: false,
      clearedBy: [],
      rewardedWave: 0,
      center: { x: 0, z: 0 },
      radius: arenaRadius,
      participants: [],
      pendingParticipants: [],
      optedOutParticipants: [],
      startedBy: "",
      nextWaveIn: 0,
      exitOpen: false,
      endedReason: null,
      returnPosition: null,
      infirmaryPosition: null,
      localReturnPosition: null,
      localOptOutActivityId: "",
      localSpectatorActivityId: "",
      localPendingActivityId: "",
      localXpEarned: 0
    };
  }

  function dungeonDefinition(id) {
    return delves.find(plan => plan.id === id);
  }

  function arenaActivityActive() {
    return game.mode === "exploration" && !!game.exploration.arenaActivity.active;
  }

  function localPlayerInArenaActivity() {
    const activity = game.exploration.arenaActivity;
    if (!arenaActivityActive()) {
      return false;
    }
    if (activity.activityId && activity.localOptOutActivityId === activity.activityId) {
      return false;
    }
    return !activity.participants.length || activity.participants.includes(online.localId);
  }

  function localPlayerInSharedActivity() {
    return localPlayerInArenaActivity();
  }

  function activeCombatActivity() {
    if (arenaActivityActive()) {
      return game.exploration.arenaActivity;
    }
    return null;
  }

  function resetArenaActivityState() {
    game.exploration.arenaActivity = defaultArenaActivity();
  }

  function serializeArenaActivityState() {
    const activity = game.exploration.arenaActivity;
    return {
      active: !!activity.active,
      phase: activity.phase,
      activityId: activity.activityId,
      wave: activity.wave,
      seed: activity.seed,
      sigils: activity.sigils,
      redraws: activity.redraws,
      redrawn: activity.redrawn,
      oath: activity.oath,
      lastOath: activity.lastOath,
      clearedBy: activity.clearedBy,
      center: activity.center,
      radius: activity.radius,
      participants: activity.participants.slice(0, 8),
      pendingParticipants: activity.pendingParticipants.slice(0, 8),
      startedBy: activity.startedBy,
      nextWaveIn: activity.nextWaveIn,
      exitOpen: !!activity.exitOpen,
      endedReason: activity.endedReason
    };
  }

  function arenaParticipantsForRoom() {
    const participants = new Set([online.localId]);
    for (const [id, remote] of online.remotePlayers) {
      if (remote.playing !== false) {
        participants.add(id);
      }
    }
    return Array.from(participants).slice(0, 8);
  }

  function activityParticipantsForRoom() {
    return arenaParticipantsForRoom();
  }

  function arenaListIncludes(list, id) {
    return Array.isArray(list) && list.includes(id);
  }

  function sendArenaQueueNotice(targetId, ready = false) {
    const activity = game.exploration.arenaActivity;
    if (online.role !== "host" || !targetId || !activity.active) {
      return;
    }
    sendOnlineMessage({
      kind: "arenaQueued",
      targetId,
      activityId: activity.activityId,
      ready,
      phase: activity.phase
    });
  }

  function maybeQueueArenaLateParticipant(id, state) {
    const activity = game.exploration.arenaActivity;
    if (online.role !== "host" || !activity.active || !id || id === online.localId) {
      return false;
    }
    if (!state || state.playing !== true) {
      return false;
    }
    if (arenaListIncludes(activity.participants, id) || arenaListIncludes(activity.optedOutParticipants, id)) {
      return false;
    }
    if (activity.phase === "intermission" && activity.exitOpen) {
      activity.participants = Array.from(new Set([...activity.participants, id])).slice(0, 8);
      activity.pendingParticipants = activity.pendingParticipants.filter(participant => participant !== id);
      sendArenaQueueNotice(id, true);
      sendWorldSnapshot(true);
      return true;
    }
    if (!arenaListIncludes(activity.pendingParticipants, id)) {
      activity.pendingParticipants = [...activity.pendingParticipants, id].slice(0, 8);
      sendArenaQueueNotice(id, false);
      sendWorldSnapshot(true);
      return true;
    }
    return false;
  }

  function promotePendingArenaParticipants() {
    const activity = game.exploration.arenaActivity;
    if (!activity.active || !activity.pendingParticipants.length) {
      return 0;
    }
    const nextParticipants = new Set(activity.participants);
    let promoted = 0;
    for (const id of activity.pendingParticipants) {
      if (!id || arenaListIncludes(activity.optedOutParticipants, id)) {
        continue;
      }
      if (!nextParticipants.has(id)) {
        nextParticipants.add(id);
        promoted += 1;
        sendArenaQueueNotice(id, true);
      }
    }
    activity.participants = Array.from(nextParticipants).slice(0, 8);
    activity.pendingParticipants = [];
    return promoted;
  }

  function removeArenaParticipant(id, optedOut = true) {
    const activity = game.exploration.arenaActivity;
    if (!activity.active || !id) {
      return false;
    }
    const pendingBefore = activity.pendingParticipants.length;
    activity.pendingParticipants = activity.pendingParticipants.filter(participant => participant !== id);
    const nextParticipants = activity.participants.filter(participant => participant !== id);
    if (nextParticipants.length === activity.participants.length) {
      if (pendingBefore !== activity.pendingParticipants.length) {
        sendWorldSnapshot(true);
        return true;
      }
      return false;
    }
    activity.participants = nextParticipants;
    if (optedOut) activity.optedOutParticipants = Array.from(new Set([...activity.optedOutParticipants, id])).slice(0, 8);
    if (activity.participants.length === 0 || (activity.participants.length === 1 && activity.participants[0] === online.localId && online.role !== "host")) {
      endCrownringArenaActivity("yield");
      return true;
    }
    sendWorldSnapshot(true);
    return true;
  }

  function applyOutdoorAtmosphere(fogDensity = VALLEY_FOG_DENSITY) {
    scene.background.set(OUTDOOR_SKY_COLOR);
    scene.fog.color.set(OUTDOOR_FOG_COLOR);
    scene.fog.density = fogDensity;
    if (game.skyGroup) {
      game.skyGroup.visible = true;
    }
    renderDayNightAtmosphere();
  }

  function crownringResultPresentation(reason, info) {
    const atBell = info.phase === "intermission" || !!info.exitOpen;
    const wavesCleared = Math.max(0, atBell ? info.wave : info.wave - 1);
    const xpEarned = Math.max(0, Math.floor(numberOrZero(info.xpEarned)));
    const rows = [{ text: wavesCleared === 1 ? "1 wave cleared" : wavesCleared + " waves cleared" }];
    if (xpEarned > 0) {
      rows.push({ text: "+" + xpEarned + " XP saved  ·  Personal best " + getCharacterProgress().bestWave });
    }
    if (info.bonus) rows.push({ text: "+" + info.bonus + " bonus XP banked" });
    if (info.lost) rows.push({ text: info.lost + " bonus XP forfeited", muted: true });
    const base = { kicker: "The Crownring", rows };
    if (reason === "defeat" && info.personalFall) {
      rows.push({ text: player.passage?.yard?.name || "Crownring Churchyard", muted: true });
      return Object.assign(base, {
        tone: "defeat",
        title: "The Last Bell",
        flavor: "The crowd falls silent. Your earned XP is safe.",
        duration: 4.2,
        sfx: "arenaDefeat"
      });
    }
    if (reason === "defeat") {
      // The run collapsed (the host fell) while this player was still standing.
      return Object.assign(base, {
        tone: "withdraw",
        title: "The Match Is Called",
        flavor: "The last bell rings and the gates swing wide. You leave the sand on your own feet.",
        duration: 3.6,
        sfx: "arenaYield"
      });
    }
    if (atBell && !wavesCleared) {
      return { ...base, tone: "withdraw", title: "Until Next Time", flavor: "The gate stays open.", duration: 2.2, sfx: "arenaYield" };
    }
    if (atBell) {
      // Leaving at the bell is the honorable way out: the run counts.
      return Object.assign(base, {
        tone: "victory",
        title: "The Crowd Stands For You",
        flavor: "You walk out through the steward's gate with your name still attached to you. The purse rides home in your pocket.",
        duration: 3.8,
        sfx: "arenaMilestone"
      });
    }
    rows.push({ text: "Wave " + Math.max(1, info.wave) + " purse forfeited", muted: true });
    return Object.assign(base, {
      tone: "withdraw",
      title: "Rang Out",
      flavor: "The yield bell carries over the sand and the gates open. This wave's purse stays on the steward's table.",
      duration: 3.4,
      sfx: "arenaYield"
    });
  }

  function enterLocalArenaActivity() {
    game.exploration.windRun=null;
    const activity = game.exploration.arenaActivity;
    if (!activity.active) {
      return;
    }
    activity.localReturnPosition = { x: player.position.x, z: player.position.z };
    activity.localXpEarned = 0;
    activity.returnYaw = game.cameraYaw;
    activity.returnPitch = game.cameraPitch;
    closeQuestDialog(false);
    hideActivityResult(true);
    restoreGameplayControlAfterActivityEntry();
    parkHorseNear(player.position);
    clearPlayerProjectiles();
    setArenaVisible(true);
    applyOutdoorAtmosphere(0.008);
    placePartyMember(player.position, activity, online.localId);
    player.velocity.set(0, 0, 0);
    player.yaw = 0;
    player.group.position.copy(player.position);
    player.group.rotation.y = 0;
    game.cameraYaw = 0;
    game.cameraPitch = CAMERA_PITCH_DEFAULT;
    playSfx("arenaStart", 1);
    showBanner(padLabels ? "Crownring opened - " + padLabels.Menu + " to yield" : handheldMode ? "Crownring opened - Menu to yield" : "Crownring opened - press Y to yield", 3);
    updateHud();
  }

  function moveLocalArenaSpectatorToInfirmary() {
    if (game.state !== "playing") {
      return;
    }
    const recovery = crownfordInfirmaryPosition();
    setArenaVisible(false);
    applyOutdoorAtmosphere();
    parkHorseNear(recovery);
    player.position.copy(recovery);
    player.velocity.set(0, 0, 0);
    if (player.group) {
      player.group.position.copy(player.position);
    }
    game.cameraYaw = Math.PI;
    game.cameraPitch = CAMERA_PITCH_DEFAULT;
    updateHud();
  }

  function exitLocalArenaActivity(reason = "yield", endInfo = null) {
    const activity = game.exploration.arenaActivity;
    const defeated = reason === "defeat";
    // Capture run facts before the teleport/reset below clears them. The
    // snapshot path passes pre-overwrite values via endInfo; local end paths
    // read the still-live activity.
    const cashOut = reason === "yield" && (endInfo?.phase ?? activity.phase) === "intermission";
    const bonus = cashOut ? activity.pot : 0;
    if (bonus) awardExplorationXp(bonus);
    const presentation = crownringResultPresentation(reason, {
      bonus, lost: activity.pot - bonus,
      wave: endInfo?.wave ?? (activity.wave || game.wave),
      phase: endInfo?.phase ?? activity.phase,
      exitOpen: endInfo?.exitOpen ?? activity.exitOpen,
      xpEarned: endInfo?.xpEarned ?? activity.localXpEarned,
      personalFall: defeated && (endInfo?.personalFall ?? player.health <= 0)
    });
    const returnPosition = defeated
      ? player.passage?.yard?.position || crownfordInfirmaryPosition()
      : new THREE.Vector3(activity.localReturnPosition?.x ?? activity.returnPosition?.x ?? game.exploration.spawn.x, 0, activity.localReturnPosition?.z ?? activity.returnPosition?.z ?? game.exploration.spawn.z);
    setArenaVisible(false);
    applyOutdoorAtmosphere();
    game.wave = 0;
    game.nextWaveIn = 0;
    player.position.copy(returnPosition);
    player.velocity.set(0, 0, 0);
    player.hurtTimer = player.stunTime = player.stunGrace = 0;
    if (defeated) {
      player.health = player.maxHealth;
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
    }
    player.group.position.copy(player.position);
    parkHorseNear(player.position);
    game.cameraYaw = player.yaw = defeated ? Math.PI : activity.returnYaw ?? Math.PI;
    player.group.rotation.y = player.yaw;
    game.cameraPitch = activity.returnPitch ?? CAMERA_PITCH_DEFAULT;
    updateCamera(1);
    spawnImpact(player.position, defeated ? 0xffd889 : 0x7ae8ff, 20);
    playSfx(presentation.sfx, 1.1);
    showActivityResult(presentation);
    saveProgress();
    updateHud();
  }

  function applyArenaActivitySnapshot(snapshot) {
    if (!snapshot || online.role !== "join") {
      return;
    }
    const activity = game.exploration.arenaActivity;
    const wasLocal = localPlayerInArenaActivity();
    const previousActivityId = activity.activityId;
    const nextActivityId = snapshot.activityId || "";
    const sameActivity = previousActivityId === nextActivityId;
    const localReturnPosition = activity.localReturnPosition;
    const localOptOutActivityId = activity.localOptOutActivityId;
    const localSpectatorActivityId = activity.localSpectatorActivityId;
    const localPendingActivityId = activity.localPendingActivityId;
    const localXpEarned = activity.localXpEarned;
    // The host's final snapshot resets wave/phase, so remember the live values
    // for the outcome overlay before they are overwritten.
    const prevWave = activity.wave;
    const prevPhase = activity.phase;
    const prevExitOpen = activity.exitOpen;
    if (!sameActivity) Object.assign(activity, defaultArenaActivity());
    activity.seed = Number(snapshot.seed) >>> 0;
    activity.redraws = clamp(Math.floor(numberOrZero(snapshot.redraws)), 0, 4);
    activity.redrawn = !!snapshot.redrawn;
    activity.sigils = Array.isArray(snapshot.sigils)
      ? snapshot.sigils.filter(id => Object.hasOwn(sigils, id)).slice(-2) : [];
    activity.oath = !!snapshot.oath;
    activity.active = !!snapshot.active;
    activity.phase = snapshot.phase || (activity.active ? "wave" : "idle");
    activity.activityId = nextActivityId;
    activity.localReturnPosition = sameActivity ? localReturnPosition : null;
    activity.localOptOutActivityId = sameActivity ? localOptOutActivityId : "";
    activity.localSpectatorActivityId = sameActivity ? localSpectatorActivityId : "";
    activity.localPendingActivityId = sameActivity ? localPendingActivityId : "";
    activity.localXpEarned = sameActivity ? localXpEarned : 0;
    activity.wave = Math.max(0, Math.floor(numberOrZero(snapshot.wave)));
    activity.center = snapshot.center || { x: 0, z: 0 };
    activity.radius = Math.max(8, numberOrZero(snapshot.radius) || arenaRadius);
    activity.participants = Array.isArray(snapshot.participants) ? snapshot.participants.slice(0, 8) : [];
    activity.pendingParticipants = Array.isArray(snapshot.pendingParticipants) ? snapshot.pendingParticipants.slice(0, 8) : [];
    activity.optedOutParticipants = sameActivity ? activity.optedOutParticipants : [];
    activity.startedBy = snapshot.startedBy || "";
    activity.nextWaveIn = Math.max(0, numberOrZero(snapshot.nextWaveIn));
    activity.exitOpen = !!snapshot.exitOpen;
    activity.endedReason = snapshot.endedReason || null;
    const nowLocal = localPlayerInArenaActivity();
    const pendingLocal = arenaListIncludes(activity.pendingParticipants, online.localId);
    if (nowLocal && !wasLocal) {
      enterLocalArenaActivity();
    } else if (!nowLocal && wasLocal) {
      exitLocalArenaActivity(activity.endedReason || "yield", {
        wave: prevWave,
        phase: prevPhase,
        exitOpen: prevExitOpen,
        xpEarned: activity.localXpEarned
      });
    } else {
      setArenaVisible(nowLocal);
    }
    if (nowLocal && activity.phase === "wave" && (!wasLocal || prevWave !== activity.wave || prevPhase !== "wave")) {
      prepareTrialWave(activity);
    }
    if (nowLocal && activity.phase === "intermission" && Array.isArray(snapshot.clearedBy)
        && snapshot.clearedBy.includes(online.localId)) {
      recordClear(activity, activity.wave, !!snapshot.lastOath);
    }
    syncBell();
    if (!nowLocal && activity.active) {
      if (game.state === "playing" && activity.localSpectatorActivityId !== activity.activityId && activity.localOptOutActivityId !== activity.activityId) {
        moveLocalArenaSpectatorToInfirmary();
        activity.localSpectatorActivityId = activity.activityId;
      }
      if (pendingLocal && activity.localPendingActivityId !== activity.activityId) {
        activity.localPendingActivityId = activity.activityId;
        showBanner("Queued for the next Crownring bell", 2.4);
      } else if (!wasLocal && !pendingLocal && activity.localSpectatorActivityId === activity.activityId) {
        showBanner("Crownring match in progress", 2.2);
      }
    }
  }

  function tagArenaActor(actor) {
    const activity = game.exploration.arenaActivity;
    if (!activity.active || !actor) {
      return actor;
    }
    actor.activityType = "arena";
    actor.activityId = activity.activityId;
    return actor;
  }

  function tagActiveCombatActor(actor) {
    const activity = activeCombatActivity();
    if (!activity || !actor) {
      return actor;
    }
    actor.activityType = "arena";
    actor.activityId = activity.activityId;
    return actor;
  }

  function enemyMatchesActiveCombat(enemy) {
    const activity = activeCombatActivity();
    return !!enemy && !(enemy.entryDelay > 0) && (!activity || enemy.activityId === activity.activityId);
  }

  function removeProjectile(projectile) {
    scene.remove(projectile.group);
    disposeProjectileResources(projectile);
  }

  function clearPlayerProjectiles() {
    for (const projectile of game.playerProjectiles) {
      removeProjectile(projectile);
    }
    game.playerProjectiles.length = 0;
  }

  function clearArenaActivityActors(activityId = game.exploration.arenaActivity.activityId) {
    for (const enemy of game.enemies) {
      if (!activityId || enemy.activityId === activityId) {
        scene.remove(enemy.group);
      }
    }
    game.enemies = game.enemies.filter(enemy => activityId && enemy.activityId !== activityId);

    for (const fireball of game.fireballs) {
      if (!activityId || fireball.activityId === activityId) {
        removeProjectile(fireball);
      }
    }
    game.fireballs = game.fireballs.filter(fireball => activityId && fireball.activityId !== activityId);

    for (const potion of game.potions) {
      if (!activityId || potion.activityId === activityId) {
        scene.remove(potion.group);
      }
    }
    game.potions = game.potions.filter(potion => activityId && potion.activityId !== activityId);
    restoreWilderness();
    clearPlayerProjectiles();
  }

  function crownfordInfirmaryPosition() {
    const city = game.exploration.arenaCity || game.exploration.city;
    if (!city) {
      return game.exploration.spawn.clone();
    }
    if (city.infirmaryLocal) {
      return explorationToWorld(city.infirmaryLocal.x, city.infirmaryLocal.z, new THREE.Vector3());
    }
    return explorationToWorld(city.localX + 25, city.localZ - 12, new THREE.Vector3());
  }

  function dungeonRecoveryPosition(id) {
    const cave = game.exploration.caves.find(c=>c.plan.id===id);
    if (cave) return cave.entry.clone();
    const plan = dungeonDefinition(id);
    return explorationToWorld(plan.x,plan.z-5);
  }

  function parkHorseNear(position) {
    player.jump = null;
    game.exploration.sky?.reset();
    const horse = game.exploration.horse;
    if (!horse) {
      return;
    }
    horse.mounted = false;
    horse.vault = null;
    horse.run = null;
    horse.position.copy(position).add(new THREE.Vector3(2.4, 0, 2.2));
    horse.velocity.set(0, 0, 0);
    constrainHorsePosition(horse);
    horse.group.position.copy(horse.position);
    player.group.visible = true;
  }

  function startCrownringArenaActivity() {
    if (player.passage?.kind === "death" || player.passage?.kind === "rise") return false;
    if (game.mode !== "exploration" || game.state !== "playing") {
      return false;
    }
    if (arenaActivityActive()) {
      showBanner("Crownring already active");
      return false;
    }
    if (isJoinedClient()) {
      sendOnlineMessage({ kind: "arenaStartRequest", state: serializePlayerState() });
      showBanner("Requesting party entry to the Crownring");
      closeQuestDialog(false);
      restoreGameplayControlAfterActivityEntry();
      return false;
    }

    saveProgress();
    const returnPosition = player.position.clone();
    const infirmaryPosition = crownfordInfirmaryPosition();
    const activity = game.exploration.arenaActivity;
    Object.assign(activity, defaultArenaActivity(), {
      active: true,
      phase: "intermission",
      seed: Math.floor(Math.random() * 4294967296),
      redraws: unlockedRedraws(game.exploration.discovered),
      exitOpen: true,
      activityId: "arena-" + Date.now().toString(36),
      center: { x: 0, z: 0 },
      radius: arenaRadius,
      participants: arenaParticipantsForRoom(),
      startedBy: online.localId,
      returnPosition: { x: returnPosition.x, z: returnPosition.z },
      returnYaw: game.cameraYaw,
      returnPitch: game.cameraPitch,
      infirmaryPosition: { x: infirmaryPosition.x, z: infirmaryPosition.z }
    });

    closeQuestDialog(false);
    hideActivityResult(true);
    restoreGameplayControlAfterActivityEntry();
    parkHorseNear(returnPosition);
    suspendWilderness();
    clearPlayerProjectiles();
    setArenaVisible(true);
    applyOutdoorAtmosphere(0.008);
    game.wave = 0;
    game.nextWaveIn = 0;
    placePartyMember(player.position, activity, online.localId);
    player.velocity.set(0, 0, 0);
    player.yaw = 0;
    player.group.position.copy(player.position);
    player.group.rotation.y = 0;
    game.cameraYaw = 0;
    game.cameraPitch = CAMERA_PITCH_DEFAULT;
    updateCamera(1);
    syncBell();
    playSfx("arenaStart", 1.1);
    sendOnlineMessage({ kind: "state", state: serializePlayerState() });
    sendWorldSnapshot(true);
    updateHud();
    return true;
  }

  function applyDungeonFirstClearBoon(dungeonId) {
    const def = dungeonDefinition(dungeonId);
    const dungeonClears = progression.exploration.dungeonClears || (progression.exploration.dungeonClears = {});
    if (dungeonClears[def.id]) {
      return false;
    }
    dungeonClears[def.id] = true;
    addProgressionBoon(def.firstClearBoon);
    player.health = player.maxHealth;
    player.guard = player.maxGuard;
    player.mana = player.maxMana;
    return true;
  }

  function endCrownringArenaActivity(reason = "yield") {
    const activity = game.exploration.arenaActivity;
    if (!arenaActivityActive()) {
      return false;
    }
    const defeated = reason === "defeat";
    const activityId = activity.activityId;
    clearArenaActivityActors(activity.activityId);
    exitLocalArenaActivity(reason, { personalFall: defeated });
    resetArenaActivityState();
    game.exploration.arenaActivity.activityId = activityId;
    game.exploration.arenaActivity.endedReason = reason;
    syncBell();
    saveProgress();
    updateHud();
    if (!defeated) restoreGameplayControlAfterActivityEntry();
    if (isJoinedClient()) {
      game.exploration.arenaActivity.localOptOutActivityId = activityId;
    }
    sendOnlineMessage({ kind: defeated ? "arenaDefeated" : "arenaLeaveRequest", state: serializePlayerState() });
    sendWorldSnapshot(true);
    return true;
  }

  const bell = document.getElementById("bell");
  const bloodOath = document.getElementById("bloodOath");
  const sigilCards = document.getElementById("sigilCards");
  const trialReadout = document.getElementById("trialReadout");
  const trialsButton = document.getElementById("trialsButton");

  const redraw = document.getElementById("redraw");

  function unlockedRedraws(discovered) {
    const stag = progression.exploration.quests.stag?.state === "done";
    return Math.ceil(beacons.filter(mark => discovered.has(mark.id)).length / 2) + (stag ? 1 : 0);
  }

  function atBell() {
    return localPlayerInArenaActivity() && game.exploration.arenaActivity.phase === "intermission";
  }

  function hasSigil(id) {
    return localPlayerInArenaActivity() && game.exploration.arenaActivity.sigils.includes(id);
  }

  function syncBell() {
    const active = game.state === "playing" && atBell() && !handheldIsPortrait();
    if (!active) {
      bell.hidden = true;
      return;
    }
    const ring = game.exploration.arenaActivity;
    const wave = ring.wave + 1;
    const key = ring.activityId + "/" + wave;
    const signature = [key, ring.participants.length, ring.localXpEarned, ring.pot, ring.oath, ring.redraws, ring.redrawn].join("/");
    if (!bell.hidden && signature === bell.dataset.signature) return;
    if (bell.hidden) {
      clearAttackInput();
      player.blockHeld = player.blocking = false;
      handheldInput?.reset();
      if (chat.open) closeChatInput();
      document.exitPointerLock?.();
      clearPlayerProjectiles();
      bell.hidden = false;
      bell.scrollTop = 0;
    }
    const guest = isJoinedClient();
    if (key !== bell.dataset.key || guest) bloodOath.checked = ring.oath;
    bell.dataset.key = key;
    bell.dataset.signature = signature;
    const plan = encounter(wave, ring.oath, ring.participants.length, ring.seed);
    const purse = payout(wave, true, false);
    const write = (id, value) => { document.getElementById(id).textContent = value; };
    write("bellRecord", characterDisplayName() + "  ·  Best " + getCharacterProgress().bestWave);
    write("bellVitals", Math.ceil(player.health) + " / " + player.maxHealth + " HP");
    write("bellKicker", "Crownring  ·  Wave " + wave);
    write("bellTitle", plan.title);
    write("bellRoster", plan.roster + "   ·   " + purse.xp + " XP");
    const tip = helpClassGuide.find(entry => entry.character === player.character).tagline;
    const lesson = wave === 1 ? "Face north. " + tip + " Hit the guard when its shield drops."
      : wave === 2 ? "Watch the side gate. Step out of red and strike gold for +50% damage." : plan.hint;
    write("bellHint", lesson);
    bloodOath.disabled = guest;
    write("oathValue", "+" + purse.bonus + " bonus XP");
    const keep = ring.sigils.at(-1);
    const slots = keep ? "Keep " + sigils[keep].name + (ring.sigils.length === 2 ? " · Replace " + sigils[ring.sigils[0]].name : "") : "Sigils last two waves";
    write("bellLoadout", (guest ? "Host chooses" : "Pick a sigil to fight") + "  ·  " + slots);
    redraw.hidden = guest || !ring.redraws || ring.redrawn;
    redraw.textContent = "Redraw  ·  " + ring.redraws + " left";
    sigilCards.replaceChildren();
    draft(wave, ring.sigils, ring.seed, ring.redrawn).forEach((id, index) => {
      const item = sigils[id];
      const card = document.createElement("button");
      card.type = "button";
      card.dataset.sigil = id;
      card.disabled = guest;
      card.innerHTML = (handheldMode ? "" : "<kbd>" + (index + 1) + "</kbd>")
        + '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="' + item.icon + '"/></svg>'
        + "<strong>" + item.name + "</strong><span>" + item.text + "</span>";
      card.addEventListener("click", () => ringBell(id));
      sigilCards.append(card);
    });
    const result = ring.lastClear ? (ring.lastClear.flawless ? "Flawless! " : "Cleared! ")
      + "+" + ring.lastClear.xp + " XP  ·  +" + ring.lastClear.crowns + " crowns  ·  " + ring.pot + " bonus at stake"
      : "No HP lost earns 10 bonus XP. Base XP is safe.";
    write("bellEarnings", result);
    write("bellRisk", (ring.wave ? "Next wave restores 10 HP. " : "") + "Leave between waves to keep bonuses.");
    write("bankTrial", ring.pot ? "Bank +" + ring.pot + " XP" : ring.wave ? "Retire" : "Leave");
  }

  function prepareTrialWave(ring) {
    ring.strikes = new Map();
    ring.ward = ring.sigils.includes("ward");
    ring.untouched = true;
    const heal = (ring.wave > 1 ? 10 : 0) + (ring.sigils.includes("bloom") ? 22 : 0);
    player.health = Math.min(player.maxHealth, player.health + heal);
    player.mana = player.maxMana;
    player.guard = player.maxGuard;
    placePartyMember(player.position, ring, online.localId);
    player.velocity.set(0, 0, 0);
    player.group.position.copy(player.position);
    player.yaw = player.group.rotation.y = game.cameraYaw = 0;
    game.cameraPitch = CAMERA_PITCH_DEFAULT;
    player.attacking = player.blocking = false;
    player.attackCooldown = player.parryWindow = player.invulnTimer = player.rollTimer = 0;
    player.parryRecovery = player.secondaryCooldown = 0;
    player.blockHeld = false;
    resetTechnique(player);
    updateCamera(1);
    syncBell();
    restoreGameplayControlAfterActivityEntry();
  }

  function ringBell(id) {
    if (game.state !== "playing" || !atBell() || isJoinedClient()) return;
    const ring = game.exploration.arenaActivity;
    if (!draft(ring.wave + 1, ring.sigils, ring.seed, ring.redrawn).includes(id)) return;
    ring.sigils = [...ring.sigils.slice(-1), id];
    ring.phase = "wave";
    ring.exitOpen = false;
    ring.wave += 1;
    game.wave = ring.wave;
    prepareTrialWave(ring);
    const plan = encounter(ring.wave, ring.oath, ring.participants.length, ring.seed);
    for (const spawn of plan.enemies) {
      const gate = getGateEntrance(spawn.entrance, spawn.type);
      const enemy = createEnemyOfType(spawn.type, gate.startX, gate.startZ, Math.min(12, ring.wave));
      enemy.vanguard = spawn.vanguard;
      const health = enemy.vanguard ? Math.max(plan.health, .84) : plan.health;
      enemy.health = enemy.maxHealth = Math.ceil(enemy.maxHealth * health);
      enemy.speed *= plan.speed;
      enemy.damageMul = (enemy.damageMul || 1) * plan.damage;
      tagArenaActor(enemy);
      setEnemyEntrance(enemy, gate, spawn.delay);
      game.enemies.push(enemy);
    }
    playSfx("waveStart", 1);
    showBanner(plan.title + (ring.oath ? "  ·  Blood oath" : ""), 1.6);
    sendWorldSnapshot(true);
    updateHud();
  }

  function recordClear(ring, wave, oath) {
    if (!localPlayerInArenaActivity() || wave <= ring.rewardedWave || wave !== ring.wave) return;
    ring.rewardedWave = wave;
    const reward = payout(wave, oath, ring.untouched);
    const crowns = credit(progression.exploration.purse, wavePay(wave,oath,ring.untouched));
    ring.lastClear = { ...reward, crowns, flawless: ring.untouched };
    ring.localXpEarned += reward.xp;
    ring.pot += reward.bonus;
    const progress = getCharacterProgress();
    progress.bestWave = Math.max(progress.bestWave, wave);
    updateQuestProgress("crownringTrial", 1);
    awardExplorationXp(reward.xp);
    playSfx(wave % 4 === 0 ? "arenaMilestone" : "waveClear", 1);
  }

  function finishTrialWave() {
    const ring = game.exploration.arenaActivity;
    if (ring.phase !== "wave") return;
    ring.phase = "intermission";
    ring.exitOpen = true;
    ring.clearedBy = ring.participants.slice();
    ring.redrawn = false;
    ring.lastOath = ring.oath;
    ring.oath = false;
    clearSharedWorldActors({ enemies: false });
    recordClear(ring, ring.wave, ring.lastOath);
    if (online.connected) {
      sendOnlineMessage({
        kind: "arenaReward", activityId: ring.activityId, participants: ring.clearedBy,
        wave: ring.wave, oath: ring.lastOath
      });
    }
    promotePendingArenaParticipants();
    syncBell();
    sendWorldSnapshot(true);
  }

  function handleArenaReward(message) {
    const ring = game.exploration.arenaActivity;
    if (!isJoinedClient() || !messageFromKnownHost(message) || message.activityId !== ring.activityId
        || !Array.isArray(message.participants) || !message.participants.includes(online.localId)) return;
    recordClear(ring, message.wave, !!message.oath);
  }

  // Keep the actual wilderness actors (and their director records) alive off
  // scene. They must never be targets in the Crownring or part of its snapshots.
  function suspendWilderness() {
    const enemies = game.enemies.filter(enemy => !enemy.dead);
    const potions = game.potions;
    game.exploration.suspended = { enemies, potions };
    for (const actor of [...enemies, ...potions]) scene.remove(actor.group);
    game.enemies = [];
    game.potions = [];
    clearSharedWorldActors({ enemies: false, potions: false });
  }

  function restoreWilderness() {
    const actors = game.exploration.suspended;
    if (!actors) return;
    game.exploration.suspended = null;
    game.enemies = actors.enemies;
    game.potions = actors.potions;
    for (const actor of [...game.enemies, ...game.potions]) scene.add(actor.group);
  }

  function clearExplorationWorld() {
    visit.close();
    signs.close(false);
    game.exploration.signs = [];
    game.exploration.doors = [];
    game.exploration.atlas = null;
    game.exploration.windRun = null;
    game.exploration.lightGates = null;
    game.exploration.sky?.dispose();
    game.exploration.sky=null;
    game.exploration.moonGarden?.dispose();
    game.exploration.moonGarden = null;
    game.exploration.churchyards?.dispose();
    game.exploration.churchyards = null;
    game.exploration.wildSites?.dispose();
    game.exploration.wildSites = null;
    game.exploration.wildQuests = null;
    game.exploration.waterways?.dispose();
    game.exploration.waterways = null;
    doorHint.hidden = true;
    gathering.clear();
    game.exploration.suspended = null;
    game.exploration.lookouts = [];
    game.exploration.hoards = [];
    game.exploration.landmarkRotors = [];
    game.exploration.crownDrops?.dispose();
    game.exploration.crownDrops = null;
    game.exploration.groundVertices = null;
    game.exploration.hillside = null;
    game.exploration.flowers?.dispose();
    game.exploration.woodland?.dispose();
    game.exploration.woodland=null;
    game.exploration.verge?.dispose();
    game.exploration.verge = null;
    game.exploration.flowers = null;
    game.valleyBounds = null;
    game.explorationBatches?.dispose();
    game.explorationBatches = null;
    for (const site of game.exploration.caves) {
      site.rescue?.group.removeFromParent();
      if (site.art) disposeCave(site.art.root);
      disposeCave(site.mouth);
    }
    game.exploration.caves=[];
    for (const site of game.exploration.delves) site.art.dispose();
    game.exploration.delves = [];
    if (game.explorationGroup) {
      scene.remove(game.explorationGroup);
      game.explorationGroup = null;
    }
    for (const npc of game.npcs) {
      scene.remove(npc.group);
    }
    for (const item of game.questItems) {
      if (item.group.parent) {
        item.group.parent.remove(item.group);
      }
    }
    if (game.exploration.horse) {
      scene.remove(game.exploration.horse.group);
      game.exploration.horse.dispose?.();
      game.exploration.horse = null;
    }
    game.npcs.length = 0;
    game.questItems.length = 0;
    game.quests.length = 0;
    game.activeNpc = null;
    game.activeBench = null;
    game.dialogNpc = null;
    game.exploration.lakes.length = 0;
    game.exploration.villages.length = 0;
    game.exploration.biomes.length = 0;
    game.exploration.herbNodes.length = 0;
    game.exploration.potionBenches.length = 0;
    game.exploration.colliders.length = 0;
    game.exploration.colliderGrid.clear();
    game.exploration.roads.length = 0;
    game.exploration.roadJunctions.length = 0;
    game.exploration.terrainFlatZones.length = 0;
    game.exploration.city = null;
    game.exploration.arenaCity = null;
    game.exploration.duties = null;
    game.exploration.brood = null;
    game.exploration.dungeonPois = [];
    game.exploration.respawnTownId = "";
    game.exploration.respawnLocal = null;
    game.exploration.respawnPoint = null;
    game.exploration.discovered = new Set();
    game.exploration.completed = false;
    game.exploration.allQuestsCelebrated = false;
    game.exploration.wilds.seedPoints.length = 0;
    game.exploration.wilds.timer = 0;
    game.exploration.wilds.cursor = 0;
    resetArenaActivityState();
    game.exploration.xp = getCharacterProgress().xp;
    closeQuestDialog();
    updateQuestLog();
  }

  function explorationSeed() {
    // Room members share the code-derived world. A solo resume keeps that
    // terrain even after leaving the room or changing a join code.
    return online.roomCode ? "explore-" + online.roomCode : progression.exploration.seed || "explore-" + randomRoomCode();
  }

  function fieldXp(amount) {
    return fieldBoon("archive") ? Math.floor(amount * 1.2) : amount;
  }

  function awardExplorationXp(amount, allowBoon = true) {
    if (game.mode !== "exploration" || amount <= 0) {
      return;
    }
    const characterProgress = getCharacterProgress();
    const beforeLevel = getCharacterLevel();
    if (allowBoon) amount = fieldXp(amount);
    characterProgress.xp += Math.max(0, Math.floor(amount));
    game.exploration.xp = characterProgress.xp;
    const afterLevel = getCharacterLevel();
    if (afterLevel > beforeLevel) {
      // A mid-fight level grants a small heal without wiping cooldowns,
      // refilling resources or cancelling the current attack.
      const alive = player.health > 0;
      applyProgressionStats(false);
      player.health = alive ? Math.min(player.maxHealth, player.health + Math.ceil(player.maxHealth * .15)) : 0;
      showBanner("Level " + afterLevel + " reached - " + levelRewardText(afterLevel), 3);
      spawnImpact(player.position, 0x7ae8ff, 24);
      playSfx("level", 1.2);
    }
    saveProgress();
    updateHud();
  }

  // Losing a fight costs a quarter of progress, at most one hard hunt.
  function applyDeathLevelPenalty() {
    if (game.mode !== "exploration") {
      return null;
    }
    const characterProgress = getCharacterProgress();
    const beforeLevel = levelFromXp(characterProgress.xp);
    const targetXp = xpForLevel(beforeLevel);
    if (beforeLevel === maxLevel || characterProgress.xp <= targetXp) {
      return null;
    }
    const lost = Math.min(60, Math.ceil((characterProgress.xp - targetXp) / 4));
    characterProgress.xp -= lost;
    game.exploration.xp = characterProgress.xp;
    applyProgressionStats(false);
    updateHud();
    return { level: beforeLevel, lost };
  }

  function makeCone(radius, height, segments, material, x, y, z) {
    const segmentCount = segments || 16;
    const mesh = new THREE.Mesh(
      cachedPrimitiveGeometry(
        "cone",
        [radius, height, segmentCount],
        () => new THREE.ConeGeometry(radius, height, segmentCount)
      ),
      material
    );
    mesh.position.set(x || 0, y || 0, z || 0);
    return addShadow(mesh);
  }

  // Triangular gable end (isoceles), base on local X spanning `width`, apex up
  // at `height`, extruded thin along Z by `depth`. Geometry is cached/shared by
  // dimension so repeated houses reuse one buffer.
  function makeGable(width, height, depth, material, x, y, z) {
    const geometry = cachedPrimitiveGeometry("gable", [width, height, depth], () => {
      const halfW = width / 2;
      const shape = new THREE.Shape();
      shape.moveTo(-halfW, 0);
      shape.lineTo(halfW, 0);
      shape.lineTo(0, height);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
      geo.translate(0, 0, -depth / 2);
      return geo;
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x || 0, y || 0, z || 0);
    return addShadow(mesh);
  }

  // A row of merlons (crenellations) running along local +X, centered on the
  // parent origin (offset by options.x). The caller positions/rotates the
  // parent group. Reuses cached box geometry, so a whole battlement is cheap.
  function addMerlonRow(parent, length, options = {}) {
    const merlonW = options.merlonW || 0.52;
    const gap = options.gap || 0.46;
    const height = options.height || 0.5;
    const depth = options.depth || 0.34;
    const material = options.material || materials.cityWall;
    const baseY = options.y || 0;
    const z = options.z || 0;
    const x0 = options.x || 0;
    const unit = merlonW + gap;
    const count = Math.max(1, Math.floor((length + gap) / unit));
    const span = count * unit - gap;
    const start = x0 - span / 2 + merlonW / 2;
    for (let i = 0; i < count; i += 1) {
      parent.add(makeBox(merlonW, height, depth, material, start + i * unit, baseY + height / 2, z));
    }
  }

  // A ring of merlons around the top of a round tower.
  function addCrenelRing(parent, radius, options = {}) {
    const count = options.count || 10;
    const merlonW = options.merlonW || 0.36;
    const height = options.height || 0.44;
    const depth = options.depth || 0.28;
    const material = options.material || materials.cityWall;
    const baseY = options.y || 0;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * TAU;
      const merlon = makeBox(merlonW, height, depth, material, Math.cos(angle) * radius, baseY + height / 2, Math.sin(angle) * radius);
      merlon.rotation.y = angle;
      parent.add(merlon);
    }
  }

  // Join all four sides at the tower centres. Only the side carrying the
  // road has a break, and both ends of that break run into solid gate piers.
  function addCityWalls(group, x, z, city) {
    const { halfX, halfZ, entrance, offset, span, wall, gate, rim } = city;
    const west = entrance === "west";
    addGatehouse(group, x + (west ? -halfX : offset), z + (west ? offset : -halfZ), {
      span, height: gate, rotation: west ? Math.PI / 2 : 0, banner: materials.cityBannerRed
    });
    for (let i = 1; i < rim.length; i++) {
      const [ax,az] = rim[i-1], [bx,bz,rise] = rim[i];
      const angle = Math.atan2(az-bz, bx-ax);
      addCurtainWall(group, x+(ax+bx)/2, z+(az+bz)/2, Math.hypot(bx-ax,bz-az), angle, wall);
      if (rise == null && i%2 === 0 && i < rim.length-1) {
        // Turn the hanging standards into the town on both circuits.
        const sign = new THREE.Group();
        const side = west ? 1 : -1;
        sign.rotation.y = angle + (west ? Math.PI : 0);
        const u = x+(ax+bx)/2, v = z+(az+bz)/2;
        sign.position.set(u+side*.94*Math.sin(angle),explorationGroundLocalY(u,v)+wall-.52,
          v+side*.94*Math.cos(angle));
        for (const post of [-1,1]) sign.add(makeBox(.14,.15,.4,materials.wood,post,0,.18));
        architecture.hangingFlag(sign,0,0,0,west ? materials.blue : materials.cityBannerRed,2.23);
        group.add(sign);
      }
      if (rise != null) {
        const tower = addWallTower(group, x+bx, z+bz, {
          radius: city.radius, height: city.tower+rise, coneHeight: city.roof,
          finial: !west, cone: rise !== 0 || !west, colliderPad: .39,
          banner: rise ? materials.cityBannerRed : materials.blue
        });
        tower.rotation.y = Math.atan2(-bz,bx);
      }
    }
  }

  function addCurtainWall(group, cx, cz, length, angle, height) {
    const material = materials.cityWall;
    const thickness = 1.24;
    const seg = new THREE.Group();
    seg.position.set(cx, 0, cz);
    seg.rotation.y = angle;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const groundAt = (u, side) => explorationGroundLocalY(
      cx + u*cos + side*sin, cz - u*sin + side*cos
    );
    // Ground varies most near the Bellwater slope. Size each terrace from
    // its full range, including both faces, so neither end exposes daylight.
    const pieces = Math.ceil(length / 8);
    const pieceLength = length / pieces;
    const samples = Math.ceil(pieceLength / .75);
    for (let i = 0; i < pieces; i++) {
      const start = -length / 2 + i * pieceLength;
      const uCenter = start + pieceLength / 2;
      let low = Infinity, high = -Infinity;
      for (let j = 0; j <= samples; j++) {
        for (const side of [-thickness / 2, 0, thickness / 2]) {
          const y = groundAt(start + pieceLength * j / samples, side);
          low = Math.min(low, y);
          high = Math.max(high, y);
        }
      }
      const level = Math.round(high * 4) / 4;
      const piece = new THREE.Group();
      piece.position.set(uCenter, level, 0);
      const footingDepth = level - low + 1;
      const baseHeight = height * 0.32 + footingDepth;
      const base = makeBox(pieceLength, baseHeight, thickness + 0.3, material, 0, baseHeight / 2 - footingDepth, 0);
      const body = makeBox(pieceLength, height, thickness, material, 0, height / 2, 0);
      piece.add(base, body);
      // Projecting buttresses cover the joint between adjacent terraces,
      // including sub-pixel seams after batching into float vertex buffers.
      const pierHeight = height + footingDepth - .39;
      piece.add(makeBox(.68, pierHeight, thickness + .36, material,
        -pieceLength / 2, pierHeight / 2 - footingDepth, 0));
      piece.add(makeBox(pieceLength, .21, thickness + .3, materials.darkStone, 0, height - .29, 0));
      piece.add(makeBox(pieceLength, .18, thickness + .39, material, 0, height - .09, 0));
      if (i === 0) {
        piece.add(makeCylinder(.91,.91,.24,10,materials.darkStone,-pieceLength/2,height-.29,0));
        piece.add(makeCylinder(.94,.9,.21,10,material,-pieceLength/2,height-.08,0));
      }
      // Single centered crenellated parapet keeps the silhouette readable while
      // halving the merlon draw calls vs a double-faced parapet. Per-piece rows
      // make the parapet step with the terrain like terraced construction.
      addMerlonRow(piece, pieceLength, {
        material,
        y: height,
        z: 0,
        height: .91,
        depth: thickness + .08,
        merlonW: 1.09,
        gap: .84
      });
      seg.add(piece);
      addExplorationCollider(...footprint(seg, pieceLength / 2, thickness / 2 + .15, uCenter));
    }
    group.add(seg);
    return seg;
  }

  // Round wall tower with a corbelled, crenellated head and optional conical roof.
  function addWallTower(group, cx, cz, options = {}) {
    const radius = options.radius || 1.1;
    const height = options.height || 4.4;
    const material = options.material || materials.cityWall;
    const roofMaterial = options.roofMaterial || materials.cityRoof;
    const tower = new THREE.Group();
    setExplorationLocalGroundPosition(tower, cx, cz);
    const shaft = makeCylinder(radius, radius * 1.18, height, 14, material, 0, height / 2, 0);
    const corbel = makeCylinder(radius + 0.18, radius + 0.04, 0.3, 14, material, 0, height + 0.15, 0);
    // Footing continues below grade so towers on a flat-zone blend slope do
    // not show a gap under the downhill side of the shaft.
    let below = 1.7;
    for (let i=0;i<14;i++) {
      const theta=i*TAU/14;
      const y=explorationGroundLocalY(cx+radius*1.32*Math.cos(theta),cz+radius*1.32*Math.sin(theta));
      below=Math.max(below,tower.position.y-y+.5);
    }
    const footing = makeCylinder(radius * 1.18, radius * 1.32, below, 14, material, 0, -below/2, 0);
    tower.add(shaft, corbel, footing);
    addCrenelRing(tower, radius + 0.06, {
      material,
      y: height + 0.3,
      count: options.merlons || 9,
      merlonW: Math.max(0.26, radius * 0.42),
      height: 0.46,
      depth: 0.26
    });
    if (options.cone !== false) {
      const coneHeight = options.coneHeight || 1.7;
      tower.add(makeCone(radius + 0.22, coneHeight, 14, roofMaterial, 0, height + 0.3 + coneHeight / 2, 0));
      if (options.finial) {
        tower.add(makeSphere(0.12, materials.gold, 0, height + 0.3 + coneHeight + 0.12, 0));
      }
    }
    if (options.banner) {
      const banner = makeBox(.12, 2.37, 1.07, options.banner, radius + .11, height * .62, 0);
      tower.add(banner);
    }
    group.add(tower);
    addExplorationCollider(cx, cz, radius + (options.colliderPad || 0.45), "structure");
    return tower;
  }

  // The open passage is visible from both directions. Projecting stones
  // step in above rider height, with the raised grille tucked under the walk.
  function addGatehouse(group, cx, cz, options) {
    const { span, height, rotation = 0, banner } = options;
    const gate = new THREE.Group();
    setExplorationLocalGroundPosition(gate, cx, cz);
    gate.rotation.y = rotation;
    const towerW = settlement.gateTowerWidth, towerH = height + 2.86, depth = 3.52;
    const stone = materials.cityWall;
    const lintel = height + .5, walk = lintel + 1.46;
    const battlement = { material: stone, height: .79, depth: .48, merlonW: .66, gap: .42 };
    for (const side of [-1, 1]) {
      const px = side * (span + towerW) / 2;
      let below=.62;
      for (const dx of [-towerW/2,0,towerW/2]) for (const dz of [-depth/2,0,depth/2]) {
        const x = cx + (px+dx)*Math.cos(rotation) + dz*Math.sin(rotation);
        const z = cz - (px+dx)*Math.sin(rotation) + dz*Math.cos(rotation);
        below=Math.max(below,gate.position.y-explorationGroundLocalY(x,z)+.5);
      }
      gate.add(makeBox(towerW, towerH + below, depth, stone, px, (towerH - below) / 2, 0));
      gate.add(makeBox(towerW + .21, 1.24, depth + .21, materials.darkStone, px, .25, 0));
      gate.add(makeBox(towerW + .31, .32, depth + .32, materials.darkStone, px, towerH - .23, 0));
      gate.add(makeBox(towerW + .4, .23, depth + .4, stone, px, towerH, 0));
      for (const face of [-1, 1]) {
        addMerlonRow(gate, towerW + .31, { ...battlement, x: px, y: towerH + .115, z: face * 1.67 });
        const trim = new THREE.Group();
        trim.position.set(px, 0, face * depth / 2);
        trim.rotation.y = face > 0 ? Math.PI : 0;
        gate.add(trim);
        architecture.light(trim, 0, towerH - 1.78, 0, 0, materials.cityRoof, architecture.glass, 1.14, .56);
        if (banner) architecture.hangingFlag(trim, 0, height - .13, -.07, banner, 1.91);
      }
      for (let i = 0; i < 3; i++) {
        const step = (i + 1) * .385;
        gate.add(makeBox(step + .12, .46, depth - .51, i === 2 ? materials.darkStone : stone,
          side * (span / 2 - step / 2 + .045), lintel - 1.07 + i * .42, 0));
      }
      addExplorationCollider(...footprint(gate, towerW / 2 + .11, depth / 2 + .11, px));
    }
    gate.add(makeBox(span, walk - lintel, depth - .61, stone, 0, (walk + lintel) / 2, 0));
    gate.add(makeBox(span, .22, depth - .38, materials.darkStone, 0, walk - .11, 0));
    for (const side of [-1, 1]) {
      addMerlonRow(gate, span, { ...battlement, y: walk, z: side * 1.25 });
      const seal = new THREE.Group();
      seal.position.set(0, lintel + .61, side * 1.46);
      seal.rotation.y = side > 0 ? Math.PI : 0;
      gate.add(seal);
      architecture.disc(seal, 0, 0, -.045, .69, materials.cityRoof, .15);
      architecture.sun(seal, 0, 0, -.16, .61);
    }
    gate.add(makeBox(span, .17, .21, materials.iron, 0, lintel - .075, 0));
    for (let i = -3; i <= 3; i++) gate.add(makeBox(.126, .45, .14, materials.iron, i * .59, lintel - .217, 0));
    group.add(gate);
    return gate;
  }

  // A higher central mass and lower scalloped edges leave daylight beneath each crown.
  function addCanopyCluster(parent, material, cx, cy, cz, baseRadius, random, options = {}) {
    const blobs = options.blobs || 4;
    const spread = options.spread || baseRadius * .72;
    const geometry = cachedPrimitiveGeometry("foliage", [], () => new THREE.DodecahedronGeometry(1, 0));
    for (let i = 0; i < blobs; i++) {
      const radius = baseRadius * (i === 0 ? 1 : .65 + random() * .31);
      const angle = (i - 1 + random() * .62) * TAU / Math.max(1, blobs - 1);
      const dist = i === 0 ? 0 : spread * (.76 + random() * .4);
      const mat = options.accent && random() > .62 ? options.accent : material;
      const blob = addShadow(new THREE.Mesh(geometry, mat));
      const lift = i === 0 ? 0 : (random() - .72) * spread * .73;
      const depth = radius * (.79 + random() * .19);
      blob.rotation.y = angle;
      blob.position.set(cx + Math.cos(angle) * dist, Math.max(5.6 + depth, cy + lift), cz + Math.sin(angle) * dist);
      blob.scale.set(1.12 * radius, depth, .98 * radius);
      parent.add(blob);
    }
  }

  function biomeTerrainInfluence(biome, localX, localZ) {
    if (!biome) {
      return 0;
    }
    const dx = localX - biome.x;
    const dz = localZ - biome.z;
    const rotation = -(biome.rotation || 0);
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const rx = Math.max(1, biome.rx);
    const rz = Math.max(1, biome.rz);
    const bx = dx * cos - dz * sin;
    const bz = dx * sin + dz * cos;
    const normalized = (bx * bx) / (rx * rx) + (bz * bz) / (rz * rz);
    return clamp(1 - normalized, 0, 1);
  }

  function terrainLineInfluence(localX, localZ, fromX, fromZ, toX, toZ, width) {
    const dx = toX - fromX;
    const dz = toZ - fromZ;
    const lengthSq = dx * dx + dz * dz;
    if (lengthSq <= 0.0001) {
      return 0;
    }
    const t = clamp(((localX - fromX) * dx + (localZ - fromZ) * dz) / lengthSq, 0, 1);
    const closestX = fromX + dx * t;
    const closestZ = fromZ + dz * t;
    const distance = Math.hypot(localX - closestX, localZ - closestZ);
    return 1 - smoothstep(width * 0.35, width, distance);
  }

  function terrainPeakInfluence(localX, localZ, centerX, centerZ, radius, power = 1.25) {
    const distance = Math.hypot(localX - centerX, localZ - centerZ);
    const normalized = clamp(1 - distance / Math.max(1, radius), 0, 1);
    return Math.pow(smoothstep(0, 1, normalized), power);
  }

  function explorationRawTerrainHeight(localX, localZ, seed = game.exploration.seed || "explore-local") {
    const distance = Math.hypot(localX, localZ);
    const edgeRise = game.exploration.radius * 0.78;
    const seedPhase = hashString(seed) * 0.0001;
    let height = Math.sin(localX * 0.13 + seedPhase) * 0.08 + Math.cos(localZ * 0.11) * 0.07;
    height += Math.sin((localX + localZ) * 0.024 + seedPhase * 0.7) * 0.34;
    height += Math.cos((localX - localZ) * 0.018 - seedPhase * 0.45) * 0.26;

    const wildernessMask = smoothstep(22, 86, distance);
    const meadowRidgeA = terrainLineInfluence(localX, localZ, -44, 10, 112, 118, 38);
    const meadowRidgeB = terrainLineInfluence(localX, localZ, -158, 26, -12, 164, 34);
    const northEscarpment = terrainLineInfluence(localX, localZ, -32, 78, 164, 144, 46);
    const westShoulder = terrainLineInfluence(localX, localZ, -180, -14, -42, 108, 39);
    const southernHollow = terrainLineInfluence(localX, localZ, -120, -118, 82, -18, 42);
    const eastKnoll = terrainPeakInfluence(localX, localZ, 98, -34, 86, 1.18);
    const westKnoll = terrainPeakInfluence(localX, localZ, -112, 12, 76, 1.2);
    const crownVale = terrainPeakInfluence(localX, localZ, 28, 92, 94, 1.05);
    const southVale = terrainPeakInfluence(localX, localZ, -22, -108, 96, 1.08);
    // Rolling hills: stacked swell octaves (two mid-frequency, one broad, plus
    // a very-low-frequency ground swell) carve real valleys and viewpoints
    // into the wilderness while each individual slope stays walkable.
    const rollingSwell = Math.sin(localX * 0.031 - localZ * 0.019 + seedPhase * 0.5) * 0.92
      + Math.cos(localX * 0.018 + localZ * 0.027 - seedPhase * 0.35) * 0.72
      + Math.sin((localX + localZ) * 0.012 + seedPhase * 0.25) * 0.6
      + Math.sin(localX * 0.0082 - localZ * 0.0064 + seedPhase * 0.18) * 1.15;
    // Cliff step stacked on the broad escarpment rise so the north line reads
    // as a real terrace edge rather than a gentle bank.
    const escarpmentCliff = smoothstep(0.3, 0.78, northEscarpment);
    height += wildernessMask * rollingSwell;
    height += wildernessMask * meadowRidgeA * (1.85 + Math.sin(localZ * 0.05 + seedPhase) * 0.34);
    height += wildernessMask * meadowRidgeB * (1.5 + Math.cos(localX * 0.047 - seedPhase) * 0.28);
    height += wildernessMask * northEscarpment * (1.55 + Math.sin(localX * 0.038 + seedPhase) * 0.3);
    height += wildernessMask * escarpmentCliff * 1.7;
    height += wildernessMask * westShoulder * (1.2 + Math.cos(localZ * 0.04 - seedPhase) * 0.24);
    height += wildernessMask * eastKnoll * 2.35;
    height += wildernessMask * westKnoll * 1.95;
    height -= wildernessMask * crownVale * 0.92;
    height -= wildernessMask * southVale * 1.3;
    height -= wildernessMask * southernHollow * (1.15 + Math.sin((localX - localZ) * 0.028) * 0.26);

    const mountain = game.exploration.biomes.find(biome => biome.id === "mountain");
    const desert = game.exploration.biomes.find(biome => biome.id === "desert");
    const swamp = game.exploration.biomes.find(biome => biome.id === "swamp");
    const briar = game.exploration.biomes.find(biome => biome.id === "briar");
    const mountainInfluence = biomeTerrainInfluence(mountain, localX, localZ);
    if (mountainInfluence > 0) {
      const ridge = Math.sin(localX * 0.052 + localZ * 0.018 + seedPhase) * 0.48
        + Math.cos(localZ * 0.064 - seedPhase) * 0.32;
      const crest = Math.pow(Math.max(0, Math.sin((localX - localZ) * 0.038 + seedPhase * 0.55)), 1.45);
      // Sharp parallel ridgelines via a folded (absolute-value) sine, so the
      // Dragonspine reads as serrated peaks rather than one smooth dome. The
      // higher fold exponent narrows each crest into a knife edge.
      const ridgeLine = Math.pow(1 - Math.abs(Math.sin((localX + localZ) * 0.03 + seedPhase * 0.6)), 1.9);
      const pass = terrainLineInfluence(localX, localZ, mountain.x - 34, mountain.z - 48, mountain.x + 58, mountain.z + 16, 22);
      const sidePass = terrainLineInfluence(localX, localZ, mountain.x - 64, mountain.z + 30, mountain.x + 20, mountain.z + 74, 18);
      height += mountainInfluence * (1.2 + ridge * 1.9) + Math.pow(mountainInfluence, 1.75) * 9.8;
      height += Math.pow(mountainInfluence, 1.35) * crest * 3.1;
      height += Math.pow(mountainInfluence, 1.5) * ridgeLine * 3.6;
      // Deep saddles between the serrated crests so the skyline notches hard.
      height -= Math.pow(mountainInfluence, 1.45) * (1 - ridgeLine) * 1.35;
      // Carved passes keep a traversable route through the higher massif;
      // carved deeper to match the taller massing so road grades stay sane.
      height -= pass * mountainInfluence * 3.4;
      height -= sidePass * mountainInfluence * 2.6;
    }
    const desertInfluence = biomeTerrainInfluence(desert, localX, localZ);
    if (desertInfluence > 0) {
      const dune = Math.sin(localX * 0.076 + localZ * 0.024 + seedPhase) * 0.24
        + Math.cos(localZ * 0.088 - seedPhase) * 0.16;
      const duneBand = Math.sin(localX * 0.04 - localZ * 0.018 + seedPhase * 0.7) * 0.28;
      // Long crescent dune crests rolling across the sands for a wind-shaped
      // look; the higher exponent pinches each crest steeper and narrower.
      const crescent = Math.pow(Math.max(0, Math.sin(localX * 0.03 + localZ * 0.05 + seedPhase * 0.4)), 2.6);
      const mesa = terrainPeakInfluence(localX, localZ, desert.x - 26, desert.z + 34, 72, 1.4);
      height += desertInfluence * (dune * 3.3 + duneBand * 2.5);
      height += desertInfluence * crescent * 2.2;
      height += desertInfluence * mesa * 2.6;
    }
    const swampInfluence = biomeTerrainInfluence(swamp, localX, localZ);
    if (swampInfluence > 0) {
      const bogBasin = terrainPeakInfluence(localX, localZ, swamp.x - 12, swamp.z + 18, 82, 1.1);
      height -= swampInfluence * 0.62;
      height -= Math.pow(swampInfluence, 1.5) * 0.6;
      height -= swampInfluence * bogBasin * 0.9;
      height += Math.sin(localX * 0.09 + localZ * 0.04) * swampInfluence * 0.11;
    }
    const briarInfluence = biomeTerrainInfluence(briar, localX, localZ);
    if (briarInfluence > 0) {
      const hollow = terrainPeakInfluence(localX, localZ, briar.x + 8, briar.z - 6, 74, 1.2);
      const rootRidge = Math.sin(localX * 0.07 - localZ * 0.041 + seedPhase) * 0.24
        + Math.cos(localZ * 0.058 + seedPhase * 0.4) * 0.18;
      height -= Math.pow(briarInfluence, 1.2) * hollow * 0.72;
      height += briarInfluence * rootRidge * 1.25;
      height += Math.pow(briarInfluence, 1.65) * 0.7;
    }

    if (distance > edgeRise) {
      height += (distance - edgeRise) * 0.016;
    }
    return height;
  }

  function registerExplorationFlatZone(localX, localZ, radius, blend = 7, height = null, strength = 0.92) {
    const targetHeight = Number.isFinite(height)
      ? height
      : explorationRawTerrainHeight(localX, localZ);
    game.exploration.terrainFlatZones.push({
      x: localX,
      z: localZ,
      radius: Math.max(1, radius),
      blend: Math.max(0.5, blend),
      height: targetHeight,
      strength: clamp(strength, 0, 1)
    });
    return targetHeight;
  }

  function explorationTerrainHeight(localX, localZ, seed = game.exploration.seed || "explore-local") {
    const ground = game.exploration.groundVertices;
    if (ground && seed === game.exploration.seed) {
      return groundHeight(ground, EXPLORATION_TERRAIN_SIZE, EXPLORATION_TERRAIN_SEGMENTS, localX, localZ);
    }
    let height = explorationRawTerrainHeight(localX, localZ, seed);
    for (const zone of game.exploration.terrainFlatZones) {
      const distance = Math.hypot(localX - zone.x, localZ - zone.z);
      if (distance >= zone.radius + zone.blend) {
        continue;
      }
      const falloff = 1 - smoothstep(zone.radius, zone.radius + zone.blend, distance);
      height = lerp(height, zone.height, falloff * zone.strength);
    }
    return height;
  }

  function explorationGroundWorldY(worldX, worldZ, offset = 0) {
    const activity = activeCombatActivity();
    if (activity) {
      const centerX = activity.center?.x || 0;
      const centerZ = activity.center?.z || 0;
      const radius = (activity.radius || arenaRadius) + 24;
      if (Math.hypot(worldX - centerX, worldZ - centerZ) <= radius) {
        return offset;
      }
    }
    if (localPlayerInArenaActivity() && Math.hypot(worldX, worldZ) <= arenaRadius + 24) {
      return offset;
    }
    if (game.mode !== "exploration" && !game.explorationGroup) {
      return offset;
    }
    return explorationGroundLocalY(worldX - game.exploration.origin.x, worldZ - game.exploration.origin.z, offset);
  }

  function explorationGroundLocalY(localX, localZ, offset = 0) {
    if (localX>700) {
      const cave=game.exploration.caves.find(c=>Math.abs(localX-c.plan.offset)<75);
      if (cave) return caveSection(cave.plan,-localZ).y+offset;
    }
    return walkingHeight(localX, localZ, explorationTerrainHeight) + offset;
  }

  function setExplorationLocalGroundPosition(object, localX, localZ, offset = 0) {
    object.position.set(localX, explorationGroundLocalY(localX, localZ, offset), localZ);
    return object;
  }

  function setupExplorationFlatZones() {
    const mountain = game.exploration.biomes.find(biome => biome.id === "mountain");
    const desert = game.exploration.biomes.find(biome => biome.id === "desert");
    const swamp = game.exploration.biomes.find(biome => biome.id === "swamp");
    const briar = game.exploration.biomes.find(biome => biome.id === "briar");
    const zones = [];
    const landmarkZones = [
      { x: -game.exploration.origin.x, z: -game.exploration.origin.z, radius: arenaRadius + 24, blend: 18, height: 0, strength: 1.0 },
      { x: 0, z: -2, radius: 24, blend: 11, strength: 1.0 },
      { x: 0, z: -17, radius: 6, blend: 6, strength: 0.8 },
      { x: 0, z: 86, radius: 7, blend: 7, strength: 0.75 },
      { x: 58, z: -48, radius: 6, blend: 7, strength: 0.72 },
      { x: -64, z: 42, radius: 6, blend: 7, strength: 0.72 },
      { ...townSite("crownford",14,135), radius: 58, blend: 18, strength: 0.98 },
      { ...townSite("crownring",161,51), radius: 48, blend: 16, strength: 0.98 },
      { x: -104, z: -78, radius: 18, blend: 9, strength: 0.82 },
      { x: 155, z: -134, radius: 19, blend: 9, strength: 0.82 },
      { x: -268, z: 90, radius: 19, blend: 9, strength: 0.82 },
      { x: 18, z: -207, radius: 16, blend: 8, strength: 0.78 },
      { x: 158, z: 14, radius: 17, blend: 8, strength: 0.78 }
    ];
    zones.push(...landmarkZones);
    if (mountain) {
      zones.push(
        { x: 78, z: 112, radius: 7, blend: 8, strength: 0.72 }
      );
    }
    if (desert) {
      zones.push(
        { x: desert.x - 22, z: desert.z + 18, radius: 12, blend: 8, strength: 0.86 },
        { x: -82, z: -92, radius: 6, blend: 7, strength: 0.66 },
        { x: -58, z: -74, radius: 7, blend: 8, strength: 0.72 }
      );
    }
    if (swamp) {
      zones.push(
        { x: swamp.x - 4, z: swamp.z + 3, radius: 13, blend: 8, strength: 0.86 },
        { x: -92, z: 128, radius: 7, blend: 8, strength: 0.72 }
      );
    }
    if (briar) {
      zones.push(
        { x: briar.x + 12, z: briar.z - 10, radius: 15, blend: 9, strength: 0.84 },
        { x: briar.x - 30, z: briar.z + 18, radius: 11, blend: 8, strength: 0.78 },
        { x: 98, z: -72, radius: 7, blend: 8, strength: 0.72 }
      );
    }
    for (const zone of zones) {
      registerExplorationFlatZone(zone.x, zone.z, zone.radius, zone.blend, zone.height ?? null, zone.strength);
    }
  }

  // Keep quest items and wild encounters in the inhabited part of the valley.
  const HEARTLAND_RADIUS = 350;
  const EXPLORATION_TERRAIN_SIZE = terrainHalf * 2;
  const EXPLORATION_TERRAIN_SEGMENTS = terrainHalf;
  const LAKE_SURFACE_LIFT = 0.084;
  const LAKE_SURFACE_RENDER_ORDER = 3;
  const ROAD_SURFACE_RENDER_ORDER = 4;
  materials.path.polygonOffset = true;
  materials.path.polygonOffsetFactor = -1;
  materials.path.polygonOffsetUnits = -1;

  const laneSurface=materials.path.clone();
  laneSurface.color.setHex(0xffffff);
  laneSurface.vertexColors=true;

  function roadSurface(positions,indices) {
    const road=paveRoad(THREE,positions,indices,EXPLORATION_TERRAIN_SIZE/EXPLORATION_TERRAIN_SEGMENTS,explorationTerrainHeight);
    return tintRoad(THREE,road,game.exploration.biomes,biomeTerrainInfluence);
  }

  // Subdivide road waypoints so ribbon cross-sections track the terrain at
  // least every maxSpacing units; with the more dramatic relief, waypoint-only
  // sampling would let long spans sink into or float over the ground.
  function densifyRoadPoints(points, maxSpacing = 7) {
    const result = [points[0]];
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1];
      const b = points[i];
      const length = Math.hypot(b.x - a.x, b.z - a.z);
      const steps = Math.max(1, Math.ceil(length / maxSpacing));
      for (let step = 1; step <= steps; step += 1) {
        const t = step / steps;
        result.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
      }
    }
    return result;
  }

  function createRoadRibbonGeometry(waypoints, width) {
    const points = densifyRoadPoints(waypoints, 1.6);
    const positions = [];
    const indices = [];
    for (let i = 0; i < points.length; i += 1) {
      const point = points[i];
      const prev = points[Math.max(0, i - 1)];
      const next = points[Math.min(points.length - 1, i + 1)];

      let normalX = 0;
      let normalZ = 1;
      let miterScale = 1;
      if (i === 0 || i === points.length - 1) {
        const other = i === 0 ? next : prev;
        const dx = i === 0 ? other.x - point.x : point.x - other.x;
        const dz = i === 0 ? other.z - point.z : point.z - other.z;
        const length = Math.max(0.001, Math.hypot(dx, dz));
        normalX = -dz / length;
        normalZ = dx / length;
      } else {
        const prevDx = point.x - prev.x;
        const prevDz = point.z - prev.z;
        const nextDx = next.x - point.x;
        const nextDz = next.z - point.z;
        const prevLength = Math.max(0.001, Math.hypot(prevDx, prevDz));
        const nextLength = Math.max(0.001, Math.hypot(nextDx, nextDz));
        const prevNormalX = -prevDz / prevLength;
        const prevNormalZ = prevDx / prevLength;
        const nextNormalX = -nextDz / nextLength;
        const nextNormalZ = nextDx / nextLength;
        normalX = prevNormalX + nextNormalX;
        normalZ = prevNormalZ + nextNormalZ;
        const normalLength = Math.hypot(normalX, normalZ);
        if (normalLength < 0.001) {
          normalX = nextNormalX;
          normalZ = nextNormalZ;
        } else {
          normalX /= normalLength;
          normalZ /= normalLength;
          const denom = Math.max(0.24, Math.abs(normalX * nextNormalX + normalZ * nextNormalZ));
          miterScale = clamp(1 / denom, 0.72, 1.65);
        }
      }

      const span=bridgeAt(point.x,point.z,5);
      const apron=span ? 1-smoothstep(11,16,Math.abs(point.z-span.z)) : 0;
      const wear=.09*Math.sin(point.x*1.7+point.z*.51)+.07*Math.cos(point.z*1.91-point.x*.21);
      const edge=lerp(width*.5+wear,2.32,apron)*miterScale;
      // Per-edge ground samples keep the ribbon hugging cross-sloped terrain.
      const lx = point.x + normalX * edge;
      const lz = point.z + normalZ * edge;
      const rx = point.x - normalX * edge;
      const rz = point.z - normalZ * edge;
      positions.push([lx,lz], [rx,rz]);
      // Stop the path underneath the first deck board, leaving the bed bare.
      if (i < points.length - 1 && !bridgeAt((point.x+next.x)/2,(point.z+next.z)/2,-.95)) {
        const base = i * 2;
        indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      }
    }
    return roadSurface(positions,indices);
  }

  function createRoadJunctionGeometry(x, z, radius) {
    const positions = [[x,z]];
    const indices = [];
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const angle = (i / steps) * TAU;
      const px = x + Math.cos(angle) * radius;
      const pz = z + Math.sin(angle) * radius;
      positions.push([px,pz]);
      if (i > 0) {
        indices.push(0, i + 1, i);
      }
    }
    return roadSurface(positions,indices);
  }

  function addExplorationRoadRibbon(group, points, width) {
    if (points.length < 2) {
      return null;
    }
    const path = new THREE.Mesh(createRoadRibbonGeometry(points, width), laneSurface);
    path.renderOrder = ROAD_SURFACE_RENDER_ORDER;
    path.receiveShadow = true;
    group.add(path);
    for (let i = 0; i < points.length - 1; i += 1) {
      game.exploration.roads.push({
        fromX: points[i].x,
        fromZ: points[i].z,
        toX: points[i + 1].x,
        toZ: points[i + 1].z,
        width
      });
    }
    return path;
  }

  function addExplorationRoadJunction(group, x, z, width) {
    const radius = width * 0.62;
    const existing = game.exploration.roadJunctions.find(junction => (
      Math.hypot(junction.x - x, junction.z - z) < Math.max(0.7, Math.min(junction.radius, radius) * 0.8)
    ));
    if (existing) {
      return existing.mesh;
    }
    const junction = new THREE.Mesh(createRoadJunctionGeometry(x, z, radius), laneSurface);
    junction.renderOrder = ROAD_SURFACE_RENDER_ORDER;
    junction.receiveShadow = true;
    group.add(junction);
    game.exploration.roadJunctions.push({ x, z, radius, mesh: junction });
    return junction;
  }

  function distanceToRoadSegment(localX, localZ, road) {
    const dx = road.toX - road.fromX;
    const dz = road.toZ - road.fromZ;
    const lengthSq = dx * dx + dz * dz;
    if (lengthSq <= 0.0001) {
      return Math.hypot(localX - road.fromX, localZ - road.fromZ);
    }
    const t = clamp(((localX - road.fromX) * dx + (localZ - road.fromZ) * dz) / lengthSq, 0, 1);
    const closestX = road.fromX + dx * t;
    const closestZ = road.fromZ + dz * t;
    return Math.hypot(localX - closestX, localZ - closestZ);
  }

  function overlapsRoad(x, z, radius) {
    return game.exploration.roads.some(road =>
      distanceToRoadSegment(x, z, road) < road.width * .55 + radius);
  }

  function roadSegmentTouchesLake(a, b, lake, padding) {
    const steps = Math.max(8, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 5));
    const rx = lake.rx + padding;
    const rz = lake.rz + padding;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = a.x + (b.x - a.x) * t - lake.x;
      const z = a.z + (b.z - a.z) * t - lake.z;
      if ((x * x) / (rx * rx) + (z * z) / (rz * rz) < 1) {
        return true;
      }
    }
    return false;
  }

  function roadDetourPoints(a, b, lake, padding) {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const length = Math.max(0.001, Math.hypot(dx, dz));
    const ux = dx / length;
    const uz = dz / length;
    const nx = -dz / length;
    const nz = dx / length;
    const reach = Math.max(lake.rx, lake.rz) + padding;
    const candidates = [
      { x: lake.x + nx * reach, z: lake.z + nz * reach },
      { x: lake.x - nx * reach, z: lake.z - nz * reach }
    ];
    candidates.sort((left, right) => {
      const leftDistance = Math.hypot(left.x - a.x, left.z - a.z) + Math.hypot(b.x - left.x, b.z - left.z);
      const rightDistance = Math.hypot(right.x - a.x, right.z - a.z) + Math.hypot(b.x - right.x, b.z - right.z);
      return leftDistance - rightDistance;
    });
    const shoulder = Math.min(length * 0.32, reach * 0.7);
    return [
      { x: candidates[0].x - ux * shoulder, z: candidates[0].z - uz * shoulder },
      { x: candidates[0].x + ux * shoulder, z: candidates[0].z + uz * shoulder }
    ];
  }

  function routeRoadAroundLakes(points, width, lakes) {
    const routed = [points[0]];
    for (let i = 1; i < points.length; i += 1) {
      const from = routed[routed.length - 1];
      const to = points[i];
      const lake = lakes
        .find(candidate => roadSegmentTouchesLake(from, to, candidate, width + 2.2));
      if (lake) {
        routed.push(...roadDetourPoints(from, to, lake, Math.max(width + 5.5, 9.5)));
      }
      routed.push(to);
    }
    return routed;
  }

  function roadWindingSettings(style = "wild") {
    if (style === "formal") {
      return { spacing: 36, maxOffset: 2.15, strength: 0.075 };
    }
    if (style === "lane") {
      return { spacing: 20, maxOffset: 2.75, strength: 0.12 };
    }
    if (style === "mountain") {
      return { spacing: 24, maxOffset: 6.4, strength: 0.2 };
    }
    if (style === "desert") {
      return { spacing: 34, maxOffset: 5.6, strength: 0.17 };
    }
    if (style === "swamp") {
      return { spacing: 20, maxOffset: 6.0, strength: 0.22 };
    }
    if (style === "briar") {
      return { spacing: 18, maxOffset: 6.6, strength: 0.24 };
    }
    return { spacing: 28, maxOffset: 5.35, strength: 0.16 };
  }

  function roadWindingKey(a, b, style, index) {
    return [
      game.exploration.seed || "explore-local",
      style,
      index,
      Math.round(a.x * 10),
      Math.round(a.z * 10),
      Math.round(b.x * 10),
      Math.round(b.z * 10)
    ].join(":");
  }

  function addWindingRoadPoints(points, style = "wild") {
    if (points.length < 2) {
      return points.slice();
    }
    const settings = roadWindingSettings(style);
    const result = [points[0]];
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i];
      const b = points[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const length = Math.hypot(dx, dz);
      // Keep both riverbanks and the full bridge centreline aligned.
      const onSpan = dx===0 && bridgeAt(a.x,(a.z+b.z)/2);
      const steps = onSpan ? 0 : Math.max(0, Math.floor(length / settings.spacing));
      const nx = length > 0.001 ? -dz / length : 0;
      const nz = length > 0.001 ? dx / length : 0;
      const random = seededRandom(roadWindingKey(a, b, style, i));
      const phase = random() * TAU;
      const drift = (random() - 0.5) * 2;
      const segmentOffset = Math.min(settings.maxOffset, length * settings.strength);
      for (let step = 1; step <= steps; step += 1) {
        const t = step / (steps + 1);
        const ease = Math.sin(t * Math.PI);
        const wave = Math.sin(t * Math.PI * (1.35 + random() * 0.55) + phase);
        const smallTurn = (random() - 0.5) * 0.75;
        const offset = (wave * 0.62 + drift * 0.28 + smallTurn * 0.2) * segmentOffset * ease;
        result.push({
          x: a.x + dx * t + nx * offset,
          z: a.z + dz * t + nz * offset
        });
      }
      result.push(b);
    }
    return result;
  }

  // Keep all through roads outside Crownford, including its largest seeded footprint.
  const eastCrossroads = { x: 62, z: 85, junction: true };
  const westCrossroads = { x: -36, z: 84 };
  const villageForks = {
    east: { x: 58, z: -48 }, west: { x: -64, z: 42 },
    mountain: { x: 78, z: 112 }, desert: { x: -58, z: -74 },
    swamp: { x: -92, z: 128 }, briar: { x: 98, z: -72 }
  };

  function villageRadius(biome) {
    return ({desert:23.5,swamp:24.5,briar:25,mountain:23})[biome] || 22;
  }

  function villageRoadStart(village) {
    // Bring the last bend to the edge of the lots at a consistent angle.
    // The seeded town centre can shift relative to the previous junction.
    const leg={desert:[18,11],swamp:[20,-8],briar:[-20,9]}[village.biome];
    if (leg) return {x:village.localX+leg[0],z:village.localZ+leg[1]};
    if (village.biome==="mountain") return {x:village.localX-32,z:village.localZ+7};
    return village.localX>=0 ? {x:village.localX-25,z:village.localZ+9}
      : {x:village.localX+24,z:village.localZ-8};
  }

  function roadEntranceForVillage(village, approach) {
    const localX = village.localX ?? (village.x - game.exploration.origin.x);
    const localZ = village.localZ ?? (village.z - game.exploration.origin.z);
    const dx = approach.x - localX;
    const dz = approach.z - localZ;
    const distance = Math.max(0.001, Math.hypot(dx, dz));
    const inset = Math.max(5.5, village.radius * 0.46);
    return {
      x: localX + (dx / distance) * inset,
      z: localZ + (dz / distance) * inset
    };
  }

  function planExplorationRoads(villages, lakes) {
    const paths=[];
    function plan(points,width,style,beacon=false) {
      const winding=addWindingRoadPoints(points,style);
      const routed=routeRoadAroundLakes(winding,width,lakes);
      paths.push({points:routed,width,beacon});
    }
    const homeDoor = { x: 0, z: -3.1 * settlement.homestead - 1.65 };
    const homeJunction = { x: 0, z: -17 };
    const northFork = { x: 0, z: 78 };
    const { east: meadowEastFork, west: meadowWestFork, mountain: mountainFork,
      desert: desertFork, swamp: swampFork, briar: briarFork } = villageForks;

    plan([
      homeDoor,
      { ...homeJunction, junction: true, major: true },
      { x: -5.65, z: -6 },
      { x: -5.65, z: 5 },
      { x: -7, z: 18 },
      { x: -12, z: 25 }, { x: -12, z: 32 }, { x: -7, z: 37 }, {x:0,z:40},
      { x: 0, z: 72 },
      { ...northFork, junction: true, major: true }
    ], 3.15, "wild");

    // The final few metres to each seeded gate stay on the flat plazas.
    plan([northFork, {x:8,z:80}, {x:14,z:85}, {x:24,z:106}, {x:13,z:130}, fordApproach], 3.25, "formal");
    plan([northFork, {x: 29,z:79}, eastCrossroads, { x:81,z:80 },
      { x:94,z:69 }, { x:94,z:43 }, {x:104,z:35}, {x:117,z:32}, {x:138,z:49}, {x:167,z:50}, {x:185,z:33}, ringApproach], 3.05, "formal");
    for (const site of delves) {
      plan([...site.approach.map(([x,z])=>({x,z})),{x:site.x,z:site.z-5,junction:true}, {x:site.x,z:site.z-2.75}],2.4,"lane");
    }

    for (const {x:localX,z:localZ,biome} of villages) {
      const village = {localX,localZ,biome,radius:villageRadius(biome)};
      const approach = villageRoadStart(village);
      const entrance = roadEntranceForVillage(village, approach);
      // The outer villages share the approach to their regional beacon.
      // A second diagonal road used to cut through the neighbouring lots.
      if (biome==="mountain") {
        plan([eastCrossroads,{x:61,z:114},{...mountainFork,junction:true,major:true},{x:95,z:120}],2.85,biome);
      } else if (biome==="desert") {
        plan([homeJunction,{x:-21,z:-27},{x:-21,z:-53},{x:-48,z:-58},{...desertFork,junction:true,major:true}],2.75,biome);
      } else if (biome==="swamp") {
        plan([northFork,westCrossroads,{x:-66,z:124},{...swampFork,junction:true,major:true},{x:-116,z:138}],2.65,biome);
      } else if (biome==="briar") {
        plan([meadowEastFork,{x:76,z:-62},{...briarFork,junction:true,major:true}],2.55,biome);
      } else if (localX>=0) {
        plan([homeJunction,{x:28,z:-28},{x:28,z:-54},{x:43,z:-58},{...meadowEastFork,junction:true,major:true}],2.75,"wild");
        plan([briarFork,{x:98,z:-83},{x:114,z:-107},{x:102,z:-133},{x:81,z:-146},approach],2.75,"wild");
      } else {
        plan([homeJunction,{x:-17,z:-10},{x:-22,z:3},{x:-46,z:30},{...meadowWestFork,junction:true,major:true},
          {x:-78,z:39},{x:-86,z:42},{x:-86,z:71},{x:-113,z:85},{x:-145,z:81},{x:-175,z:102},approach],2.75,"wild");
      }
      // The regional roads skirt the roost, oasis, boardwalk and standing stones.
      const pass={
        mountain:[[190,142],[218,128],[246,140],[260,171]],
        desert:[[-166,-129],[-189,-153],[-213,-183],[-245,-182]],
        swamp:[[-171,134],[-206,148],[-237,135],[-267,152],[-291,164]],
        briar:[[183,-80],[214,-77],[239,-95],[268,-102]]
      }[biome];
      if (pass) plan([...pass.map(([x,z])=>({x,z})),approach],2.8,"formal");
      plan([approach,entrance],2.7,"formal");
      plan([{ ...entrance, junction: true }, { x: localX, z: localZ }], 2.2, "lane");
    }
    for (const road of ridgeRoads) {
      plan(road.map(([x,z])=>({x,z})),2.52,"lane",true);
    }
    for (const trail of windTrails) {
      // Fillet the racing line at the pennants. Reserve the inside of each turn.
      paths.push({points:trail.road.map(([x,z])=>({x,z})),width:3.35});
    }
    paths.push(...raidRoads());
    roundBends(paths);
    return paths;
  }

  function addExplorationRoadNetwork(group, paths) {
    const {city,arenaCity}=game.exploration;
    paths.push(
      {points:[fordApproach,city.roadAnchor], width:3.25},
      {points:[ringApproach,arenaCity.roadAnchor],width:3.05}
    );
    for (const {points,width,beacon} of paths) {
      const first=game.exploration.roads.length;
      addExplorationRoadRibbon(group,points,width);
      if (beacon) {
        for (let i=first;i<game.exploration.roads.length;i++) game.exploration.roads[i].beacon=true;
      }
      points.forEach((p,i)=>{
        if (!i || i===points.length-1 || p.junction)
          addExplorationRoadJunction(group,p.x,p.z,width*(p.major?1.08:.82));
      });
    }
    addLanternPost(group, 4.38, -3.64, 0, 1.28);
    addSignpost(group, 11.85, 2.88, -0.75, 1.35, materials.gold);
    addCart(group, 15, 8, -0.45, 1);
    addBarrel(group, 17.1, 9.1);
    addBarrel(group, 17.45, 8.1, 0.34, 0.82);
    addRoadsideWayfindingDecor(group);
  }

  const architecture = createArchitecture({ THREE, materials, makeBox, makeCylinder, makeGable, makeCone });

  // Props have a human-scale reference size. Retain some of the authored
  // variation between sites without shrinking seats, tools or headroom.
  // A solid is a radius for a round object or the local dimensions for
  // footprint(model, halfWidth, halfDepth, offsetX, offsetZ).
  function makeDecorGroup(group, x, z, rotation = 0, scale = 1, referenceSize = 0, solids = []) {
    const decor = new THREE.Group();
    const size = referenceSize ? referenceSize * (1 + (scale - 1) * 0.35) : scale;
    setExplorationLocalGroundPosition(decor, x, z);
    decor.rotation.y = rotation;
    decor.scale.setScalar(size);
    for (const solid of solids) {
      if (typeof solid === "number") {
        addExplorationCollider(x, z, solid * size, "decor");
      } else {
        const [cx, cz, radius, , box] = footprint(decor, ...solid);
        addExplorationCollider(cx, cz, radius, "decor", box);
      }
    }
    group.add(decor);
    return decor;
  }

  function offsetFromFacing(x, z, rotation, forward, side = 0) {
    const fx = -Math.sin(rotation);
    const fz = -Math.cos(rotation);
    const sx = Math.cos(rotation);
    const sz = -Math.sin(rotation);
    return {
      x: x + fx * forward + sx * side,
      z: z + fz * forward + sz * side
    };
  }

  function addCart(group, x, z, rotation, scale = 1) {
    // A long load bed on two axles. Leave room between the shafts for a
    // saddled horse, and keep the gaps alongside the shafts walkable.
    const cart = makeDecorGroup(group, x, z, rotation, scale, 1, [
      [1.34, 1.22], [0.064, 1, -1.03, -2.19], [0.064, 1, 1.03, -2.19]
    ]);
    // Rest both axles on the grade, including the sloped roadside pull-offs.
    const contact = new THREE.Object3D();
    const height = (side, axle) => {
      const point = offsetFromFacing(x, z, rotation, -axle * cart.scale.x, side * cart.scale.x);
      setExplorationLocalGroundPosition(contact, point.x, point.z);
      return contact.position.y;
    };
    const lf = height(-1.15, -0.67), rf = height(1.15, -0.67);
    const lr = height(-1.15, 0.67), rr = height(1.15, 0.67);
    cart.rotation.set(Math.atan2(lf + rf - lr - rr, 2.68 * cart.scale.x), rotation,
      Math.atan2(rf + rr - lf - lr, 4.6 * cart.scale.x), "YXZ");
    cart.position.y = Math.min(lf + rr, rf + lr) * 0.5;

    cart.add(makeBox(2.03, 0.2, 2.4, materials.paleWood, 0, 0.77, 0));
    for (const side of [-1, 1]) {
      cart.add(makeBox(1.9, 0.48, 0.11, materials.wood, 0, 1.1, side * 1.145));
      cart.add(makeBox(0.113, 0.59, 2.4, materials.wood, side * 0.96, 1.15, 0));
      cart.add(makeBox(0.15, 0.086, 2.43, materials.cityBannerRed, side * 0.96, 1.466, 0));
      const shaft = makeBox(0.106, 0.122, 2.29, materials.wood, side * 1.03, 0.972, -2.06);
      shaft.rotation.x = 0.19;
      const ferrule = makeBox(0.121, 0.137, 0.19, materials.gold, side * 1.03, 1.16, -3.04);
      ferrule.rotation.x = shaft.rotation.x;
      cart.add(shaft, ferrule);
      for (const end of [-1, 1]) {
        cart.add(makeBox(0.126, 0.792, 0.129, materials.darkLeather, side * 0.967, 1.082, end * 0.85));
      }
      cart.add(makeBox(1.624, 0.709, 0.94, materials.thatch, 0, 1.218, side * 0.511));
      for (const tie of [-1, 1]) {
        cart.add(makeBox(0.068, 0.742, 0.97, materials.rope, tie * 0.428, 1.22, side * 0.511));
      }
    }
    for (const axle of [-0.67, 0.67]) {
      cart.add(makeBox(2.41, 0.175, 0.157, materials.wood, 0, 0.6, axle));
      for (const side of [-1, 1]) {
        const wheel = makeCylinder(0.566, 0.566, 0.129, 12, materials.darkLeather, side * 1.15, 0.566, axle);
        const disc = makeCylinder(0.478, 0.478, 0.059, 12, materials.wood, side * 1.226, 0.566, axle);
        const hub = makeCylinder(0.138, 0.138, 0.162, 8, materials.gold, side * 1.267, 0.566, axle);
        wheel.rotation.z = disc.rotation.z = hub.rotation.z = Math.PI / 2;
        cart.add(wheel, disc, hub);
        for (let i = 0; i < 4; i++) {
          const spoke = makeBox(0.044, 0.943, 0.066, materials.paleWood, side * 1.256, 0.566, axle);
          spoke.rotation.x = i * Math.PI / 4;
          cart.add(spoke);
        }
      }
    }
    return cart;
  }

  function addBucket(group, x, z, rotation = 0, scale = 1) {
    const bucket = makeDecorGroup(group, x, z, rotation, scale, 1.1, [0.25]);
    const body = makeCylinder(0.216, 0.162, 0.354, 10, materials.wood, 0, 0.173, 0);
    const rim = makeCylinder(0.23, 0.23, 0.035, 10, materials.rope, 0, 0.36, 0);
    const handle = new THREE.Mesh(cachedPrimitiveGeometry("bucket-handle", [], () =>
      new THREE.TorusGeometry(0.2, 0.015, 6, 16, Math.PI)), materials.iron);
    handle.position.set(0, 0.323, 0);
    bucket.add(body, rim, handle, makeCylinder(0.197, 0.186, 0.053, 10, materials.iron, 0, 0.089, 0));
    bucket.add(makeCylinder(0.188, 0.188, 0.021, 10, architecture.blue, 0, 0.382, 0));
    return bucket;
  }

  function addBroom(group, x, z, rotation = 0, scale = 1) {
    const broom = makeDecorGroup(group, x, z, rotation, scale, 0, [[0.166, 0.166, -0.169, 0]]);
    const handle = makeCylinder(0.025, 0.035, 1.121, 7, materials.paleWood, -0.12, 0.793, 0.218);
    handle.rotation.set(0.411, 0, -0.09);
    const brush = makeCylinder(0.064, 0.166, 0.36, 7, materials.thatch, -0.169, 0.172, 0);
    const tie = makeCylinder(0.093, 0.118, 0.053, 7, materials.cityBannerRed, -0.169, 0.25, 0);
    broom.add(handle, brush, tie);
    return broom;
  }

  function addWoodPile(group, x, z, rotation = 0, scale = 1) {
    const pile = makeDecorGroup(group, x, z, rotation, scale, 1.36, [[0.3, 0.489]]);
    for (let i = 0; i < 6; i++) {
      const row = i < 3 ? 0 : i < 5 ? 1 : 2;
      const px = i < 3 ? (i - 1) * 0.2 : i < 5 ? (i - 3.5) * 0.2 : 0;
      const y = 0.095 + row * 0.171;
      const length = 0.83 + i % 2 * 0.126;
      const log = makeCylinder(0.1, 0.1, length, 8, materials.wood, px, y, 0);
      const cut = makeCylinder(0.071, 0.071, length + 0.022, 8, materials.paleWood, px, y, 0);
      log.rotation.x = cut.rotation.x = Math.PI / 2;
      pile.add(log, cut);
    }
    return pile;
  }

  function addTrough(group, x, z, rotation = 0, scale = 1) {
    const trough = makeDecorGroup(group, x, z, rotation, scale, 1.58, [[0.64, 0.33]]);
    const base = makeBox(1.18, 0.2, 0.44, materials.wood, 0, 0.22, 0);
    const sideA = makeBox(1.26, 0.32, 0.1, materials.wood, 0, 0.36, -0.28);
    const sideB = makeBox(1.26, 0.32, 0.1, materials.wood, 0, 0.36, 0.28);
    const water = makeBox(1.046, 0.035, 0.463, materials.water, 0, 0.454, 0);
    for (const sign of [-1, 1]) {
      trough.add(makeBox(0.125, 0.317, 0.46, materials.wood, sign * 0.576, 0.358, 0));
      trough.add(makeBox(0.142, 0.184, 0.591, materials.darkLeather, sign * 0.43, 0.089, 0));
    }
    trough.add(base, sideA, sideB, water);
    return trough;
  }

  function addBarrel(group, x, z, rotation = 0, scale = 1) {
    const barrel = makeDecorGroup(group, x, z, rotation, scale, 1.38, [0.37]);
    const body = makeCylinder(0.29, 0.348, 0.38, 12, materials.wood, 0, 0.548, 0);
    barrel.add(makeCylinder(0.348, 0.29, 0.368, 12, materials.wood, 0, 0.176, 0));
    barrel.add(makeCylinder(0.242, 0.242, 0.047, 12, materials.paleWood, 0, 0.727, 0));
    const bandA = makeCylinder(0.355, 0.355, 0.045, 12, materials.iron, 0, 0.22, 0);
    const bandB = makeCylinder(0.355, 0.355, 0.045, 12, materials.iron, 0, 0.55, 0);
    barrel.add(body, bandA, bandB);
    return barrel;
  }

  function addCrateStack(group, x, z, rotation = 0, scale = 1) {
    const stack = makeDecorGroup(group, x, z, rotation, scale, 1.32, [[0.367, 0.32, -0.317, 0], [0.31, 0.29, 0.387, 0.11]]);
    const crateA = makeBox(0.72, 0.52, 0.62, materials.paleWood, -0.317, 0.26, 0);
    const crateB = makeBox(0.62, 0.42, 0.56, materials.wood, 0.387, 0.21, 0.11);
    const crateC = makeBox(0.5, 0.36, 0.46, materials.basket, -0.261, 0.7, -0.012);
    crateC.rotation.y = 0.25;
    stack.add(crateA, crateB, crateC);
    for (const side of [-1, 1]) {
      stack.add(makeBox(0.733, 0.053, 0.633, materials.darkLeather, -0.317, 0.26 + side * 0.219, 0));
      stack.add(makeBox(0.052, 0.436, 0.572, materials.rope, 0.387 + side * 0.188, 0.21, 0.11));
    }
    const brace = makeBox(0.688, 0.065, 0.036, materials.darkLeather, -0.317, 0.26, -0.318);
    brace.rotation.z = 0.568;
    stack.add(brace);
    return stack;
  }

  function addLanternPost(group, x, z, rotation = 0, scale = 1) {
    const post = makeDecorGroup(group, x, z, rotation, scale, 1.47, [0.245]);
    const pole = makeCylinder(0.078, 0.106, 3.56, 8, materials.wood, 0, 1.742, 0);
    const arm = makeBox(0.973, 0.101, 0.107, materials.wood, 0.338, 3.267, 0);
    const brace = makeBox(0.067, 0.624, 0.066, materials.paleWood, 0.218, 3.016, 0);
    brace.rotation.z = -Math.PI / 4;
    post.add(pole, arm, brace, makeCone(0.125, 0.254, 6, materials.gold, 0, 3.601, 0));
    post.add(makeCylinder(0.14, 0.223, 0.517, 8, materials.darkStone, 0, 0.212, 0));
    architecture.lantern(post, 0.696, 3.225, 0);
    return post;
  }

  function addBench(group, x, z, rotation = 0, scale = 1) {
    const bench = makeDecorGroup(group, x, z, rotation, scale, 1.25, [[0.675, 0.216]]);
    const seat = makeBox(1.35, 0.16, 0.38, materials.paleWood, 0, 0.42, 0);
    const legA = makeBox(0.12, 0.48, 0.12, materials.wood, -0.48, 0.24, -0.08);
    const legB = makeBox(0.12, 0.48, 0.12, materials.wood, 0.48, 0.24, -0.08);
    bench.add(seat, legA, legB);
    for (const side of [-1, 1]) bench.add(makeBox(0.142, 0.134, 0.431, materials.wood, side * 0.48, 0.059, 0));
    return bench;
  }

  // Potion bench: an interactable brewing work table placed near every
  // settlement well (and the Crownford beacon plaza). Players press E beside
  // it to brew gathered valley herbs into pouch potions. Biome-styled frame,
  // terrain-conforming via makeDecorGroup, collider so it reads as furniture.
  function addPotionBench(group, village, bx, bz, rotation) {
    const benchStyles = {
      desert: { top: materials.adobe, frame: materials.wood },
      mountain: { top: materials.paleWood, frame: materials.darkStone },
      swamp: { top: materials.swampPlank, frame: materials.swampPlank },
      briar: { top: materials.rootwood, frame: materials.rootwood },
      city: { top: materials.paleWood, frame: materials.darkStone }
    };
    const style = benchStyles[village.biome] || { top: materials.paleWood, frame: materials.wood };
    const bench = makeDecorGroup(group, bx, bz, rotation, 1, 1.26, [[0.85, 0.39]]);
    const top = makeBox(1.7, 0.1, 0.78, style.top, 0, 0.86, 0);
    const apron = makeBox(1.58, 0.12, 0.66, style.frame, 0, 0.76, 0);
    const legA = makeBox(0.13, 0.82, 0.13, style.frame, -0.72, 0.41, -0.27);
    const legB = makeBox(0.13, 0.82, 0.13, style.frame, 0.72, 0.41, -0.27);
    const legC = makeBox(0.13, 0.82, 0.13, style.frame, -0.72, 0.41, 0.27);
    const legD = makeBox(0.13, 0.82, 0.13, style.frame, 0.72, 0.41, 0.27);
    const rackPost = makeBox(0.07, 0.72, 0.07, style.frame, 0.66, 1.27, 0.26);
    const rackArm = makeBox(0.66, 0.06, 0.06, style.frame, 0.36, 1.6, 0.26);
    bench.add(top, apron, legA, legB, legC, legD, rackPost, rackArm);
    const tools = fieldGoods.benchGoods(bench);
    game.exploration.potionBenches.push({
      ...tools,
      x: game.exploration.origin.x + bx,
      z: game.exploration.origin.z + bz,
      villageId: village.id
    });
    return bench;
  }

  function addBannerPole(group, x, z, rotation = 0, scale = 1) {
    const banner = makeDecorGroup(group, x, z, rotation, scale, 1.42, [0.24]);
    banner.add(makeCylinder(0.06, 0.091, 4.232, 8, materials.wood, 0, 2.083, 0));
    banner.add(makeCone(0.122, 0.367, 6, materials.gold, 0, 4.339, 0));
    banner.add(makeCylinder(0.165, 0.211, 0.254, 7, materials.stone, 0, 0.084, 0));
    architecture.hangingFlag(banner, 0.463, 3.89, 0, materials.cityBannerRed, 0.975);
    return banner;
  }

  function addTrainingDummy(group, x, z, rotation = 0, scale = 1) {
    const dummy = makeDecorGroup(group, x, z, rotation, scale, 1.35, [0.3, [0.59, 0.055]]);
    const pole = makeCylinder(0.055, 0.08, 1.55, 8, materials.wood, 0, 0.78, 0);
    const body = makeBox(0.52, 0.72, 0.24, materials.basket, 0, 1.02, 0);
    const arms = makeBox(1.18, 0.08, 0.08, materials.wood, 0, 1.22, 0);
    const helm = makeCylinder(0.24, 0.28, 0.18, 10, materials.iron, 0, 1.48, 0);
    dummy.add(pole, body, arms, helm);
    architecture.disc(dummy, 0, 1.043, -0.131, 0.236, materials.cityBannerRed);
    architecture.disc(dummy, 0, 1.043, -0.164, 0.161, materials.bone);
    architecture.disc(dummy, 0, 1.043, -0.197, 0.081, materials.cityBannerRed);
    dummy.add(makeCylinder(0.169, 0.292, 0.277, 7, materials.darkLeather, 0, 0.098, 0));
    return dummy;
  }

  function addSignpost(group, x, z, rotation = 0, scale = 1, markerMaterial = materials.paleWood) {
    const sign = makeDecorGroup(group, x, z, rotation, scale, 1.39, [[0.96, 0.076, 0.084, 0]]);
    const post = makeCylinder(0.055, 0.075, 1.45, 7, materials.wood, 0, 0.72, 0);
    const armA = makeBox(0.92, 0.18, 0.08, materials.paleWood, 0.42, 1.22, 0);
    const armB = makeBox(0.72, 0.16, 0.08, materials.wood, -0.34, 0.96, 0);
    const cap = makeCone(0.14, 0.24, 5, markerMaterial, 0, 1.56, 0);
    armA.rotation.z = -0.08;
    armB.rotation.z = 0.06;
    sign.userData.roadSign = true;
    sign.add(post, armA, armB, cap);
    for (const side of [-1, 1]) {
      const arrow = makeGable(side > 0 ? 0.273 : 0.244, 0.188, 0.094, markerMaterial, side > 0 ? 0.849 : -0.681,
        side > 0 ? 1.186 : 0.94, 0);
      arrow.rotation.z = -side * Math.PI / 2;
      sign.add(arrow);
    }
    return sign;
  }

  function addRoadsideSupplyStop(group, x, z, rotation = 0, scale = 1, style = "meadow") {
    const side = offsetFromFacing(x, z, rotation, 0, style === "meadow" ? 2.83 : 1.86);
    if (style === "desert") {
      addCrateStack(group, x, z, rotation + 0.2, scale * 0.84);
      addBucket(group, side.x, side.z, rotation - 0.4, scale * 1.05);
      addBucket(group, side.x + Math.cos(rotation) * 0.65, side.z - Math.sin(rotation) * 0.65, rotation + 0.18, scale * 0.88);
      addDryBush(group, x - Math.cos(rotation) * 1.74, z + Math.sin(rotation) * 1.74, () => 0.44);
      return;
    }
    if (style === "swamp") {
      addBench(group, x, z, rotation + 0.12, scale * 0.96);
      addBucket(group, side.x, side.z, rotation, scale * 0.95);
      addReeds(group, x - Math.cos(rotation) * 1.82, z + Math.sin(rotation) * 1.82, () => 0.42);
      return;
    }
    if (style === "mountain") {
      addCrateStack(group, x, z, rotation - 0.25, scale * 0.88);
      addBarrel(group, side.x, side.z, rotation + 0.18, scale * 0.9);
      addWoodPile(group, x - Math.cos(rotation) * 2.21, z + Math.sin(rotation) * 2.21, rotation + 0.5, scale * 0.9);
      return;
    }
    addCart(group, x, z, rotation, scale * 0.92);
    addCrateStack(group, side.x, side.z, rotation - 0.18, scale * 0.82);
    addTrough(group, x - Math.cos(rotation) * 2.86, z + Math.sin(rotation) * 2.86, rotation + 0.1, scale * 0.86);
  }

  function addRoadsideWayfindingDecor(group) {
    // Road bends move with the seed. Move an entire stop together so the
    // carriage, trough and stock stay on one shoulder, clear of passing riders.
    const { origin, roadJunctions } = game.exploration;
    function besideRoad(build, radius, x, z, ...options) {
      for (let i = 0; i <= 144; i++) {
        const angle = i * 2.399963;
        const distance = Math.sqrt(i) * 0.86;
        const px = x + Math.sin(angle) * distance;
        const pz = z + Math.cos(angle) * distance;
        if (overlapsRoad(px, pz, radius + 0.38)) continue;
        if (roadJunctions.some(j => Math.hypot(j.x - px, j.z - pz) < j.radius + radius)) continue;
        if (!clearFooting(px + origin.x, pz + origin.z, radius + 0.34)) continue;
        build(group, px, pz, ...options);
        return;
      }
    }
    // Give travellers a fresh bearing at the high pass and outer junctions.
    besideRoad(addSignpost, 1.64, 174.6, 144.8, -.15, 1, materials.blue);
    besideRoad(addSignpost, 1.64, -154.6, -122.3, -.58, .98, materials.dryBrush);
    besideRoad(addSignpost, 1.64, 93.2, -75.6, .29, 1, materials.broadleaf);
    besideRoad(addSignpost, 1.64, -156.7, 129.3, -.8, .97, materials.reed);
    besideRoad(addSignpost, 1.64, -5.4, 43.4, .28, 1.06, materials.gold);
    besideRoad(addSignpost, 1.64, 66.4, 89.5, -.64, 1.01, materials.cityRoof);
    besideRoad(addSignpost, 1.64, 89.7, 71.3, -.47, 1.01, materials.cityRoof);
    besideRoad(addSignpost, 1.64, 4.7, -18.0, -0.18, 0.95, materials.flower);
    besideRoad(addLanternPost, 0.44, -4.6, -19.2, 0.24, 0.86);
    besideRoad(addWoodPile, 0.82, 5.9, -13.2, 0.42, 0.86);
    besideRoad(addTrough, 1.23, -5.8, -13.7, -0.24, 0.9);
    besideRoad(addSignpost, 1.64, -4.9, 81.5, -0.5, 1.0, materials.cityRoof);
    besideRoad(addLanternPost, 0.44, 5.0, 83.8, -0.15, 0.88);
    besideRoad(addRoadsideSupplyStop, 4.15, -8.6, 82.2, -0.52, 0.92);
    besideRoad(addSignpost, 1.64, 53.5, -52.0, 0.68, 0.92, materials.broadleaf);
    besideRoad(addRoadsideSupplyStop, 4.15, 60.8, -49.8, 0.72, 0.82);
    besideRoad(addSignpost, 1.64, -59.0, 47.0, -0.82, 0.92, materials.broadleaf);
    besideRoad(addRoadsideSupplyStop, 4.15, -67.4, 43.6, -0.78, 0.82);
    besideRoad(addSignpost, 1.64, 75.0, 117.5, 0.9, 0.96, materials.darkStone);
    besideRoad(addLanternPost, 0.44, 82.5, 107.8, 0.5, 0.82);
    besideRoad(addRoadsideSupplyStop, 4.15, 84.0, 119.8, 0.9, 0.9, "mountain");
    besideRoad(addSignpost, 1.64, -64.5, -70.8, -0.95, 0.96, materials.dryBrush);
    besideRoad(addBucket, 0.34, -61.4, -77.0, 0.2, 0.92);
    besideRoad(addRoadsideSupplyStop, 4.15, -68.8, -79.4, -0.85, 0.92, "desert");
    besideRoad(addSignpost, 1.64, -98.5, 132.0, -0.5, 0.96, materials.reed);
    besideRoad(addLanternPost, 0.44, -88.6, 123.4, -0.7, 0.78);
    besideRoad(addRoadsideSupplyStop, 4.15, -101.2, 124.2, -0.5, 0.88, "swamp");

    const city = game.exploration.city;
    if (city) {
      const gate = city.roadAnchor || { x: city.localX, z: city.localZ - 44 };
      besideRoad(addBannerPole, 0.44, gate.x - 7.4, gate.z - 2.8, 0.12, 0.96);
      besideRoad(addBannerPole, 0.44, gate.x + 7.4, gate.z - 2.8, -0.12, 0.96);
      besideRoad(addCrateStack, 1.12, gate.x - 10.2, gate.z + 4.4, 0.18, 0.84);
      besideRoad(addBarrel, 0.55, gate.x + 10.2, gate.z + 4.6, -0.12, 0.84);
      besideRoad(addBench, 1.02, gate.x - 5.85, gate.z + 3.35, 0.12, 0.92);
      besideRoad(addTrough, 1.23, gate.x + 5.8, gate.z + 3.5, -0.1, 0.88);
    }
    const arenaCity = game.exploration.arenaCity;
    if (arenaCity) {
      const gate = arenaCity.roadAnchor || { x: arenaCity.localX - 34, z: arenaCity.localZ - 18 };
      besideRoad(addBannerPole, 0.44, gate.x - 6.2, gate.z - 5.6, 0.08, 0.88);
      besideRoad(addBannerPole, 0.44, gate.x - 6.2, gate.z + 4.5, -0.08, 0.88);
      besideRoad(addLanternPost, 0.44, gate.x - 9.3, gate.z + 4.7, 0.18, 0.78);
      besideRoad(addTrainingDummy, 0.97, gate.x - 6.2, gate.z + 6.2, -0.25, 0.82);
      besideRoad(addBarrel, 0.55, gate.x - 4.1, gate.z + 6.2, -0.2, 0.78);
    }
  }

  function addBiomeVillageProp(group, village, random) {
    const x = village.localX;
    const z = village.localZ;
    if (village.biome === "desert") {
      addBucket(group, x - 1.6, z + 1.2, random() * TAU, 1.25);
      addBucket(group, x - 2.25, z + 1.6, random() * TAU, 1.05);
      addCrateStack(group, x + 1.12, z + 4.21, 0.35, 0.9);
    } else if (village.biome === "mountain") {
      addCrateStack(group, x + 2.8, z + 2.6, -0.4, 1.0);
      addBarrel(group, x + 4.37, z + 1.57, 0.2, 0.9);
      addLanternPost(group, x - 4.52, z - 2.8, -0.7, 0.92);
    } else if (village.biome === "swamp") {
      addBench(group, x - 2.8, z + 2.4, 0.38, 0.95);
      addBucket(group, x - 1.9, z - 0.36, 0.2, 1.05);
      addLanternPost(group, x + 3.61, z + 1.44, 0.4, 0.88);
    } else if (village.biome === "briar") {
      addCharcoalClamp(group, x + 3.4, z + 1.9, -0.35, 0.96);
      addBench(group, x - 2.2, z + 4.25, 0.52, 0.95);
      addLanternPost(group, x + 0.7, z + 3.6, -0.24, 0.9);
      addBramblePatch(group, x - 4.4, z - 1.6, random, 0.85);
    } else {
      addCart(group, x + 4.37, z + 2.57, 2.58, 0.95);
      if (x > 0) addBench(group, x - 5.25, z - 1.98, Math.PI / 2, 0.95);
      else addBench(group, x - 3.5, z + 1.7, 0.5, 0.95);
      addLanternPost(group, x - 0.32, z + 3.69, -0.15, 0.95);
    }
  }

  function addVillageDecor(group, village, houses, random) {
    const x = village.localX;
    const z = village.localZ;
    const desert = village.biome === "desert";
    addBucket(group, x + (desert ? 0.23 : 1.15), z + (desert ? 1.97 : 1.36), 0.2, 1.05);
    addBucket(group, x + (desert ? 0.68 : 1.59), z + (desert ? 2.55 : 1.87), -0.15, 0.9);
    addCrateStack(group, x - 2.6, z - (village.biome === "mountain" ? 3.87 : 2.2), random() * TAU, 0.92);
    addBiomeVillageProp(group, village, random);
    for (let i = 0; i < Math.min(2, houses.length); i += 1) {
      const house = houses[i];
      // Keep the brush outside the step and the handle against the wall.
      const front = { swamp: 2.35, mountain: 2.2, desert: 2.1, briar: 2.125 }[village.biome] || 2.3;
      const broomSpot = offsetFromFacing(house.x, house.z, house.rotation, (front + 0.454) * house.scale,
        (i === 0 ? -2.036 : 2.18) * house.scale);
      addBroom(group, broomSpot.x, broomSpot.z, house.rotation, house.scale);
    }
  }

  function addCrownfordDecor(group, city, random) {
    const x = city.localX;
    const z = city.localZ;
    addCart(group, x - 19.5, z - 28.5, 1.28, 1.05);
    addCrateStack(group, x - 20.1, z - 25.8, -0.24, 1.05);
    addBarrel(group, x - 19.1, z - 23.6, 0.1, 1.0);
    addLanternPost(group, x - 13.5, z - 17.5, -0.2, 1.05);
    addLanternPost(group, x + 13.5, z - 16.5, 0.2, 1.05);
    addLanternPost(group, x + 32.6, z - 9.5, Math.PI / 2, 1.0);
    addBannerPole(group, x - 35.6, z + 13.5, Math.PI / 2, 1.05);
    addBannerPole(group, x - 17.5, z + 28.5, -0.18, 1.05);
    addBench(group, x + 6.3, z + 20.6, -.52);
    addLanternPost(group, x - 14.6, z + 17.7, .2);
    addLanternPost(group, x + 7, z + 14.7, -.2);
    addTrainingDummy(group, x - 12.0, z - 15.0, -0.25, 1.05);
    addTrainingDummy(group, x - 15.5, z - 12.6, 0.18, 0.95);
    addBucket(group, x + 32.07, z - 5.5, 0.2, 1.0);
    addBench(group, x + 21.1, z + 9.7, -0.4, 1.0);
  }

  function addStable(group, x, z) {
    const stable = new THREE.Group();
    setExplorationLocalGroundPosition(stable, x, z);
    const postTop = 3.13;
    for (const [px, pz] of [[-1.8, -1.2], [1.8, -1.2], [-1.8, 1.2], [1.8, 1.2]]) {
      stable.add(makeBox(0.18, postTop, 0.18, materials.wood, px, postTop / 2, pz));
    }
    stable.add(makePitchedHouseRoof({
      width: 4.8, depth: 3.4, wallWidth: 3.8, wallDepth: 2.4,
      wallTop: postTop, rise: 1.04, thickness: 0.22,
      roofMaterial: materials.roof, ridgeMaterial: materials.wood
    }));
    // Plates sit on the posts and carry the roof rather than leaving it afloat.
    for (const pz of [-1.2, 1.2]) {
      stable.add(makeBox(3.9, 0.16, 0.2, materials.wood, 0, postTop - 0.08, pz));
    }
    const railBack = makeBox(3.8, 0.16, 0.14, materials.wood, 0, 0.88, 1.2);
    const railLeft = makeBox(0.14, 0.16, 2.3, materials.wood, -1.8, 0.8, 0);
    const hay = makeBox(1.1, 0.584, 0.78, materials.thatch, 0.75, 0.288, 0.568);
    hay.rotation.y = 0.18;
    stable.add(railBack, railLeft, hay);
    stable.add(makeBox(0.142, 0.161, 2.299, materials.wood, 1.8, 0.8, 0));
    for (const side of [-1, 1]) {
      stable.add(makeBox(0.315, 0.46, 0.315, materials.darkStone, side * 1.8, 0.208, -1.2));
      const strut = makeBox(0.105, 0.957, 0.112, materials.paleWood, side * 1.469, postTop - 0.404, -1.2);
      strut.rotation.z = side * Math.PI / 4;
      stable.add(strut);
      stable.add(makeBox(0.17, 1.159, 0.134, materials.wood, side * 1.8, 0.554, 0));
    }
    stable.add(makeBox(0.151, 0.125, 0.644, materials.wood, -1.8, 2.567, -1.428));
    architecture.lantern(stable, -1.8, 2.51, -1.671);
    // A small painted tack plaque leaves the opening clear below the beam.
    stable.add(makeBox(0.833, 0.466, 0.11, materials.cityBannerRed, 0, postTop + 0.055, -1.791));
    architecture.sun(stable, 0, postTop + 0.055, -1.849, 0.214);
    stable.add(makeBox(3.558, 0.653, 0.108, materials.paleWood, 0, 0.481, 1.202));

    stable.rotation.y = -0.1;
    stable.scale.set(settlement.stable.width, settlement.stable.height, settlement.stable.depth);
    group.add(stable);
    // Keep the front open. Riders can actually shelter between the rails.
    for (const side of [-1, 1]) addExplorationCollider(...footprint(stable, .15, 1.34, side * 1.8));
    addExplorationCollider(...footprint(stable, 1.9, .11, 0, 1.2));
    addExplorationCollider(...footprint(stable, .61, .43, .75, .568));
    return stable;
  }

  function biomeContains(biome, x, z, padding = 0) {
    const dx = x - biome.x;
    const dz = z - biome.z;
    const rotation = -(biome.rotation || 0);
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const localX = dx * cos - dz * sin;
    const localZ = dx * sin + dz * cos;
    const rx = Math.max(1, biome.rx - padding);
    const rz = Math.max(1, biome.rz - padding);
    return (localX * localX) / (rx * rx) + (localZ * localZ) / (rz * rz) <= 1;
  }

  function biomeAt(localX, localZ) {
    for (const biome of game.exploration.biomes) {
      if (biome.id !== "meadow" && biomeContains(biome, localX, localZ)) {
        return biome.id;
      }
    }
    return "meadow";
  }

  // A closed shell with a door-sized opening; the header spans the complete
  // opening so narrow plank doors never leave holes beside or above them.
  function makeHouseShell(width, depth, floorY, wallTop, doorHeight, doorWidth, material, thickness = 0.24) {
    const shell = new THREE.Group();
    const wallHeight = wallTop - floorY;
    const wallY = floorY + wallHeight / 2;
    const frontZ = -(depth - thickness) / 2;
    const sideWidth = (width - doorWidth) / 2;
    const headerHeight = wallHeight - doorHeight;
    shell.add(makeBox(width, wallHeight, thickness, material, 0, wallY, -frontZ));
    for (const sign of [-1, 1]) {
      shell.add(makeBox(thickness, wallHeight, depth - 2 * thickness, material, sign * (width - thickness) / 2, wallY, 0));
      shell.add(makeBox(sideWidth, wallHeight, thickness, material, sign * (width + doorWidth) / 4, wallY, frontZ));
    }
    shell.add(makeBox(doorWidth, headerHeight, thickness, material, 0, wallTop - headerHeight / 2, frontZ));
    return shell;
  }

  // Ridge runs along X. Derive both slopes and the side gables from the same
  // wall dimensions: roof undersides meet the wall tops, including overhangs.
  function makePitchedHouseRoof({ width, depth, wallWidth, wallDepth, wallTop, rise, thickness = 0.22,
    roofMaterial, wallMaterial = null, ridgeMaterial = materials.wood, gableThickness = 0.24 }) {
    const roof = new THREE.Group();
    const halfWallDepth = wallDepth / 2;
    const eaveZ = depth / 2;
    const pitch = Math.atan2(rise, halfWallDepth);
    const eaveY = wallTop - (eaveZ - halfWallDepth) * Math.tan(pitch);
    const ridgeY = wallTop + rise;
    const slopeLength = Math.hypot(eaveZ, ridgeY - eaveY);
    const centerY = (ridgeY + eaveY) / 2 + thickness / (2 * Math.cos(pitch));
    for (const sign of [-1, 1]) {
      const panel = makeBox(width, thickness, slopeLength, roofMaterial, 0, centerY, sign * eaveZ / 2);
      panel.rotation.x = sign * pitch;
      roof.add(panel);
      if (wallMaterial) {
        const gable = makeGable(wallDepth, rise, gableThickness, wallMaterial,
          sign * (wallWidth - gableThickness) / 2, wallTop, 0);
        gable.rotation.y = Math.PI / 2;
        roof.add(gable);
      }
    }
    roof.add(makeBox(width + 0.06, 0.14, 0.24, ridgeMaterial, 0,
      ridgeY + thickness / Math.cos(pitch) + 0.025, 0));
    architecture.eaves(roof, width, depth, wallWidth, wallTop, rise, pitch, eaveY, thickness, ridgeMaterial);
    return roof;
  }

  function addDesertHouse(group, x, z, scale, variant) {
    const house = new THREE.Group();
    setExplorationLocalGroundPosition(house, x, z);
    house.scale.setScalar(scale);
    const walls = materials.adobe;
    const wallTop = 2.86;
    house.add(makeBox(4.9, 0.16, 4.2, materials.desert, 0, 0.08, 0));
    house.add(makeHouseShell(4.9, 4.2, 0.16, wallTop, 2.4, 0.98, walls, 0.26));
    house.add(makeBox(5.55, 0.28, 4.86, materials.dryBrush, 0, wallTop + 0.14, 0));
    const shade = makeBox(2.2, 0.08, 1.0, materials.cloth, 0, 2.65, -2.42);
    shade.rotation.x = -0.18;
    const dx = variant % 2 ? -1.2 : 1.1;
    const dome = makeCylinder(0.746, 0.824, 0.464, 12, materials.blue, dx, wallTop + 0.51, 0.85);
    house.add(makeCylinder(0.23, 0.748, 0.447, 12, materials.blue, dx, wallTop + 0.965, 0.85));
    house.add(makeCylinder(0.223, 0.267, 0.089, 12, materials.gold, dx, wallTop + 1.195, 0.85));
    house.add(makeCone(0.142, 0.422, 8, materials.gold, dx, wallTop + 1.445, 0.85));
    for (const side of [-1, 1]) {
      const stripe = makeBox(0.113, 0.09, 1.016, materials.gold, side * 0.864, 2.656, -2.422);
      stripe.rotation.x = shade.rotation.x;
      house.add(stripe);
    }
    house.add(makeBox(2.24, 0.127, 0.122, materials.wood, 0, 2.5, -2.82));
    architecture.house(house, "desert", 4.9, 4.2, 0.16, wallTop);
    const door = makeBox(0.98, 2.4, 0.1, materials.darkLeather, 0, 1.36, -2.12);
    house.add(shade, dome, door);
    // Front posts support the outer edge of the cloth canopy.
    for (const px of [-1.02, 1.02]) {
      house.add(makeCylinder(0.045, 0.055, 2.52, 7, materials.wood, px, 1.26, -2.82));
    }
    group.add(house);
    return house;
  }

  function addMountainHouse(group, x, z, scale, variant) {
    const house = new THREE.Group();
    setExplorationLocalGroundPosition(house, x, z);
    house.scale.setScalar(scale);
    const wall = variant % 2 ? materials.mountainPlaster : materials.stone;
    const wallTop = 2.96;
    house.add(makeBox(5.0, 0.16, 4.4, materials.darkStone, 0, 0.08, 0));
    house.add(makeHouseShell(5.0, 4.4, 0.16, wallTop, 2.4, 1.02, wall, 0.28));
    house.add(makePitchedHouseRoof({
      width: 6.05, depth: 5.2, wallWidth: 5.0, wallDepth: 4.4, wallTop, rise: 1.71,
      thickness: 0.3, roofMaterial: architecture.frost, wallMaterial: wall, ridgeMaterial: materials.cityRoof
    }));
    architecture.house(house, "mountain", 5.0, 4.4, 0.16, wallTop);
    for (const side of [-1, 1]) house.add(makeBox(1.955, 0.184, 0.178, materials.wood, side * 1.576, 0.257, -2.218));
    for (const side of [-1, 1]) {
      house.add(makeBox(0.393, 0.77, 0.355, materials.darkStone, side * 2.408, 0.466, -2.12));
      house.add(makeBox(0.434, 0.136, 0.412, materials.pineSnow, side * 2.408, 0.897, -2.12));
    }
    const chimney = makeBox(0.48, 2.389, 0.48, materials.darkStone, 1.32, 4.358, 0.72);
    const chimneyCap = makeBox(0.64, 0.16, 0.64, materials.darkStone, 1.32, 5.591, 0.72);
    const door = makeBox(1.02, 2.4, 0.1, materials.wood, 0, 1.36, -2.22);
    house.add(chimney, chimneyCap, door);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const icicle = makeCone(0.067, 0.231 + 0.079 * j, 5, materials.pineSnow,
          side * (2.112 + 0.131 * j), 2.673 - 0.038 * j, -2.602);
        icicle.rotation.x = Math.PI;
        house.add(icicle);
      }
    }
    group.add(house);
    return house;
  }

  function addSwampHouse(group, x, z, scale, variant) {
    const house = new THREE.Group();
    setExplorationLocalGroundPosition(house, x, z);
    house.scale.setScalar(scale);
    const platformY = 0.71;
    const wallTop = 3.41;
    house.add(makeBox(5.7, 0.18, 4.8, materials.swampPlank, 0, 0.62, 0));
    for (const [px, pz] of [[-2.35, -1.95], [2.35, -1.95], [-2.35, 1.95], [2.35, 1.95]]) {
      house.add(makeCylinder(0.116, 0.166, 0.649, 8, materials.wood, px, 0.291, pz));
    }
    house.add(makeHouseShell(4.5, 3.7, platformY, wallTop, 2.4, 0.98, materials.swampPlank));
    house.add(makeBox(0.98, 2.4, 0.1, materials.darkLeather, 0, platformY + 1.2, -1.87));
    // A four-sided hip roof meets a full eave course, rather than cutting
    // its diamond corners through the walls.
    const roof = makeCone(1, 1.05, 4, materials.thatch, 0, wallTop + 0.525, 0);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(5.55 / Math.SQRT2, 1, 4.72 / Math.SQRT2);
    house.add(roof, makeBox(5.559, 0.187, 4.725, materials.rootwood, 0, wallTop - 0.09, 0));
    architecture.house(house, "swamp", 4.5, 3.7, platformY, wallTop);
    for (const sign of [-1, 1]) {
      house.add(makeBox(1.88, 0.1, 0.08, materials.wood, sign * 1.64, 1.28, -2.32));
      for (const px of [sign * 0.72, sign * 2.55]) {
        house.add(makeBox(0.09, 0.62, 0.09, materials.wood, px, 1.0, -2.32));
      }
    }
    // Three supported treads connect the raised deck to the ground.
    for (let i = 0; i < 3; i += 1) {
      const height = platformY * (i + 1) / 3;
      house.add(makeBox(1.26, height, 0.301, materials.swampPlank, 0, height / 2, -3.151 + i * 0.3));
    }
    group.add(house);
    return house;
  }

  function addBriarHouse(group, x, z, scale, variant) {
    const house = new THREE.Group();
    setExplorationLocalGroundPosition(house, x, z);
    house.scale.setScalar(scale);
    const wall = variant % 2 ? materials.rootwood : materials.paleWood;
    const wallTop = 2.92;
    house.add(makeBox(5.25, 0.22, 4.45, materials.stone, 0, 0.11, 0));
    house.add(makeHouseShell(5.0, 4.25, 0.22, wallTop, 2.4, 1.02, wall, 0.28));
    house.add(makePitchedHouseRoof({
      width: 5.95, depth: 5.1, wallWidth: 5.0, wallDepth: 4.25, wallTop, rise: 1.67,
      thickness: 0.26, roofMaterial: materials.mossRoof, wallMaterial: wall, ridgeMaterial: materials.rootwood
    }));
    const door = makeBox(1.02, 2.4, 0.1, materials.darkLeather, 0, 1.42, -2.15);
    architecture.house(house, "briar", 5, 4.25, 0.22, wallTop);
    house.add(makeBox(1.643, 0.167, 0.107, materials.briarLeaf, 0, 2.736, -2.213));
    house.add(door);
    for (const side of [-1, 1]) {
      const root = makeCylinder(0.101, 0.221, 1.819, 7, materials.rootwood, side * 2.531, 0.842, -2.167);
      root.rotation.set(0.134, 0, side * 0.112);
      house.add(root);
    }
    group.add(house);
    return house;
  }

  function addExplorationHouse(group, x, z, scale, variant, biome = "meadow", rotation = 0) {
    const style = meadowHouseStyles[variant % meadowHouseStyles.length];
    const [builder, halfWidth, halfDepth] = {
      desert: [addDesertHouse, 2.495, 2.15],
      mountain: [addMountainHouse, 2.603, 2.29],
      swamp: [addSwampHouse, 2.85, 2.4],
      briar: [addBriarHouse, 2.683, 2.318]
    }[biome] || [addMeadowHouse, 2.73, 2.43];
    const house = builder(group, x, z, scale, variant);
    house.rotation.y = rotation;
    house.userData.entrance = { depth: halfDepth, variant, biome };

    // Keep sills, handles and doorways at human height across lot sizes.
    house.scale.y = 1.445 + (scale - 1.4) * .4;
    addExplorationCollider(...footprint(house, halfWidth, halfDepth));
    if (biome === "meadow" && !style.porch) {
      addExplorationCollider(...footprint(house, .435, 1.243, 3.04, .05));
    }
    if (biome === "meadow" || biome === "desert" || biome === "swamp") {
      const porchWidth = biome === "desert" ? 1.1 : .82;
      addExplorationCollider(...footprint(house, porchWidth, .45, 0, -halfDepth - .32));
    }
    // Terrain is almost flat in villages. Sink a narrow footing into the last
    // few centimetres of grade rather than suspending the downhill side.
    if (biome === "swamp") {
      for (const px of [-2.35, 2.35]) for (const pz of [-1.95, 1.95]) {
        house.add(makeCylinder(0.166, 0.18, 0.36, 8, materials.wood, px, -0.142, pz));
      }
    } else {
      house.add(makeBox(2 * halfWidth - 0.268, 0.318, 2 * halfDepth - 0.245, materials.darkStone, 0, -0.143, 0));
    }
    return house;
  }

  // Grassland/meadow cottage: stone-founded, half-timbered plaster walls, a
  // pitched gabled roof with eaves + filled gables + ridge, a capped chimney,
  // framed shuttered windows with flower boxes, and either a front porch or a
  // side lean-to for footprint variety. The local footprint is 5.2 x 4.6.
  function addMeadowHouse(group, x, z, scale, variant) {
    const style = meadowHouseStyles[variant % meadowHouseStyles.length];
    const wallMat = style.wall;
    const roofMat = style.roof;
    const timber = meadowHouse.timber;
    const house = new THREE.Group();
    setExplorationLocalGroundPosition(house, x, z);
    house.scale.setScalar(scale);
    const parts = [];
    const wallTop = 3.22;

    const glassMat = architecture.glass;

    // Stone base course + interior floor.
    parts.push(makeBox(5.46, 0.5, 4.86, meadowHouse.foundation, 0, 0.25, 0));
    parts.push(makeBox(5.13, 0.12, 4.557, materials.paleWood, 0, 0.52, 0));

    // The door starts above the foundation, with a header closing the wall.
    parts.push(makeHouseShell(5.2, 4.6, 0.5, wallTop, 2.48, 1.04, wallMat));

    // Half-timber framing over the plaster: sill, top plate, corner posts,
    // a mid rail and a few diagonal braces.
    parts.push(makeBox(5.28, 0.16, 0.16, timber, 0, 0.45, -2.32));
    parts.push(makeBox(5.28, 0.16, 0.16, timber, 0, 0.45, 2.32));
    parts.push(makeBox(5.34, 0.18, 0.2, timber, 0, wallTop - 0.06, -2.32));
    parts.push(makeBox(5.34, 0.18, 0.2, timber, 0, wallTop - 0.06, 2.32));
    parts.push(makeBox(0.16, 0.16, 4.62, timber, -2.62, 0.45, 0));
    parts.push(makeBox(0.16, 0.16, 4.62, timber, 2.62, 0.45, 0));
    parts.push(makeBox(0.2, 0.18, 4.7, timber, -2.62, wallTop - 0.06, 0));
    parts.push(makeBox(0.2, 0.18, 4.7, timber, 2.62, wallTop - 0.06, 0));
    for (const cx of [-2.54, 2.54]) {
      for (const cz of [-2.24, 2.24]) {
        parts.push(makeBox(0.2, 2.72, 0.2, timber, cx, 1.86, cz));
      }
    }
    // Short upper-corner braces connect posts to the top plate, above the
    // complete window/shutter envelope rather than crossing the openings.
    const braceRun = 0.71;
    const braceLength = braceRun * Math.SQRT2;
    const braceY = wallTop - 0.06 - braceRun / 2;
    for (const cx of [-2.63, 2.63]) {
      for (const sign of [-1, 1]) {
        const brace = makeBox(0.14, braceLength, 0.14, timber, cx, braceY, sign * (2.24 - braceRun / 2));
        brace.rotation.x = -sign * Math.PI / 4;
        parts.push(brace);
      }
    }
    for (const sign of [-1, 1]) {
      const brace = makeBox(0.14, braceLength, 0.16, timber, sign * (2.54 - braceRun / 2), braceY, -2.34);
      brace.rotation.z = sign * Math.PI / 4;
      parts.push(brace);
    }

    parts.push(makePitchedHouseRoof({
      width: 5.9, depth: 5.4, wallWidth: 5.2, wallDepth: 4.6, wallTop, rise: 1.87,
      roofMaterial: roofMat, wallMaterial: wallMat, ridgeMaterial: timber, gableThickness: 0.22
    }));

    // Capped chimney rising through the back slope.
    parts.push(makeBox(0.5, 2.0, 0.5, materials.darkStone, 1.55, 4.14, 1.45));
    parts.push(makeBox(0.64, 0.18, 0.64, materials.darkStone, 1.55, 5.16, 1.45));
    parts.push(makeBox(0.16, 0.22, 0.16, materials.darkStone, 1.42, 5.32, 1.45));
    parts.push(makeBox(0.16, 0.22, 0.16, materials.darkStone, 1.68, 5.32, 1.45));

    // Plank door and jambs sit on the floor; solid steps reach the threshold.
    parts.push(makeBox(1.04, 2.4, 0.1, materials.wood, 0, 1.78, -2.34));
    parts.push(makeBox(0.16, 2.56, 0.14, timber, -0.59, 1.8, -2.36));
    parts.push(makeBox(0.16, 2.56, 0.14, timber, 0.59, 1.8, -2.36));
    parts.push(makeBox(1.34, 0.16, 0.14, timber, 0, 3.04, -2.36));
    for (let i = 0; i < 3; i += 1) {
      const stepHeight = 0.58 * (i + 1) / 3;
      parts.push(makeBox(1.34, stepHeight, 0.34, meadowHouse.foundation, 0, stepHeight / 2, -3.02 + i * 0.3));
    }
    parts.push(makeSphere(0.05, materials.iron, 0.3, 1.55, -2.42));

    // Framed, shuttered windows with flower boxes. makeWindow builds a panel
    // facing -Z that gets rotated/placed onto each wall.
    const makeWindow = () => {
      const win = new THREE.Group();
      win.add(makeBox(0.58, 0.46, 0.05, glassMat, 0, 0, -0.02));
      win.add(makeBox(0.74, 0.1, 0.1, timber, 0, 0.27, -0.04));
      win.add(makeBox(0.74, 0.1, 0.1, timber, 0, -0.27, -0.04));
      win.add(makeBox(0.1, 0.64, 0.1, timber, -0.36, 0, -0.04));
      win.add(makeBox(0.1, 0.64, 0.1, timber, 0.36, 0, -0.04));
      win.add(makeBox(0.06, 0.52, 0.06, timber, 0, 0, -0.05));
      win.add(makeBox(0.6, 0.06, 0.06, timber, 0, 0, -0.05));
      win.add(makeBox(0.8, 0.08, 0.2, timber, 0, -0.32, -0.08));
      const shutterL = makeBox(0.3, 0.56, 0.05, materials.paleWood, -0.52, 0, -0.08);
      shutterL.rotation.y = 0.5;
      const shutterR = makeBox(0.3, 0.56, 0.05, materials.paleWood, 0.52, 0, -0.08);
      shutterR.rotation.y = -0.5;
      win.add(shutterL, shutterR);
      return win;
    };
    const makePlanter = (px, pz, rotY) => {
      const planter = new THREE.Group();
      planter.add(makeBox(0.78, 0.18, 0.2, meadowHouse.planter, 0, 0, 0));
      planter.add(makeBox(0.74, 0.12, 0.16, meadowHouse.leaf, 0, 0.12, 0));
      for (let i = 0; i < 4; i += 1) {
        const bloom = makeSphere(0.045, style.bloom, -0.27 + i * 0.18, 0.2, 0);
        bloom.castShadow = false;
        planter.add(bloom);
      }
      planter.position.set(px, 1.28, pz);
      planter.rotation.y = rotY;
      return planter;
    };

    const winA = makeWindow();
    winA.position.set(-1.4, 1.82, -2.32);
    const winB = makeWindow();
    winB.position.set(1.4, 1.82, -2.32);
    parts.push(winA, winB);
    parts.push(makePlanter(-1.4, -2.46, 0), makePlanter(1.4, -2.46, 0));
    const winSide = makeWindow();
    winSide.position.set(style.porch ? 2.62 : -2.62, 1.85, 0.45);
    winSide.rotation.y = (style.porch ? -1 : 1) * Math.PI / 2;
    parts.push(winSide);

    if (style.porch) {
      architecture.light(house, -2.597, 1.85, -0.27, Math.PI / 2, timber);
      parts.push(makeBox(0.13, 2.94, 0.13, timber, -0.73, 1.47, -3.04));
      parts.push(makeBox(0.13, 2.94, 0.13, timber, 0.73, 1.47, -3.04));
      const awning = makeBox(1.92, 0.12, 1.05, roofMat, 0, 3.12, -2.86);
      awning.rotation.x = -0.22;
      parts.push(awning);
      parts.push(makeBox(1.86, 0.12, 0.14, timber, 0, 3.0, -3.04));
    } else {
      // Side lean-to woodshed (kept inside the house collider radius).
      parts.push(makeBox(0.13, 1.34, 0.13, timber, 3.32, 0.67, -0.95));
      parts.push(makeBox(0.13, 1.34, 0.13, timber, 3.32, 0.67, 1.05));
      const shedRoof = makeBox(1.2, 0.12, 2.5, roofMat, 2.96, 1.55, 0.05);
      shedRoof.rotation.z = -0.46;
      parts.push(shedRoof);
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const height = i === 2 ? 0.364 : 0.129;
          const log = makeCylinder(0.136, 0.136, 0.883, 8, materials.wood,
            i === 2 ? 3.04 : 2.905 + i * 0.27, height, 0.05 + sign * 0.458);
          log.rotation.x = Math.PI / 2;
          parts.push(log);
        }
      }
    }
    architecture.house(house, "meadow", 5.2, 4.6, 0.58, wallTop);
    for (const part of parts) {
      house.add(part);
    }
    group.add(house);
    return house;
  }

  function bough(r, h, y, mat, turn) {
    const mesh = addShadow(new THREE.Mesh(firTier, mat));
    mesh.position.y = y;
    mesh.rotation.y = turn;
    mesh.scale.set(r, h, r);
    return mesh;
  }

  // Shared tapered cylinders join exact endpoints, even on a leaning trunk.
  function plantStem(material, start, end, radius, taper = .42, sides = 6) {
    // Branch ends meet the next limb or disappear into foliage.
    const open = material === materials.wood || material === materials.rootwood
      || material === materials.willowLeaf || material === materials.reed;
    const stem = open ? addShadow(new THREE.Mesh(
      cachedPrimitiveGeometry("branch", [taper, sides], () => new THREE.CylinderGeometry(taper, 1, 1, sides, 1, true)),
      material
    )) : makeCylinder(taper, 1, 1, sides, material);
    const axis = new THREE.Vector3().subVectors(end, start);
    stem.position.addVectors(start, end).multiplyScalar(.5);
    stem.scale.set(radius, axis.length(), radius);
    stem.quaternion.setFromUnitVectors(up, axis.normalize());
    return stem;
  }

  // The root collar fills the same footprint used by movement and seeded
  // scatter. Its fluted skirt extends below the ground on the downhill side.
  function treeTrunk(tree, material, top, lean, footprint, girth) {
    const collar = cachedPrimitiveGeometry("root-collar", [], () => {
      const geometry = new THREE.CylinderGeometry(1, 1, 1, 14, 3, true);
      const vertices = geometry.attributes.position;
      for (let i = 0; i < vertices.count; i++) {
        const ring = Math.floor(i / 15);
        const flute = i % 15 % 2;
        const radius = [.46, flute ? .64 : .8, flute ? .7 : 1, flute ? .7 : 1][ring];
        vertices.setXYZ(i, vertices.getX(i) * radius, [1.08, .38, .04, -.92][ring], vertices.getZ(i) * radius);
      }
      geometry.computeVertexNormals();
      return geometry;
    });
    const roots = addShadow(new THREE.Mesh(collar, material));
    roots.scale.set(footprint, 1, footprint);
    const trunk = plantStem(material, new THREE.Vector3(0, -.38, 0),
      new THREE.Vector3(lean * top, top, 0), girth * footprint, .43, 9);
    tree.add(roots, trunk);
  }

  function finishTree(group, tree, crown, x, z, random, footprint) {
    tree.rotation.y = random() * TAU;
    const breadth = .89 + random() * .23;
    crown.scale.set(breadth, 1, breadth);
    tree.add(crown);
    if (Math.hypot(x, z) > 92) tree.traverse(child => { child.castShadow = false; });
    group.add(tree);
    addExplorationCollider(x, z, footprint, "tree");
  }

  function addFir(group, x, z, random, alpine) {
    const tree = new THREE.Group(), crown = new THREE.Group();
    setExplorationLocalGroundPosition(tree, x, z);
    const age = random();
    const height = (alpine ? 12.6 : 10.2) + age * 6.9 - Math.max(0, .12 - age) * 15;
    const lean = alpine ? (random() - .5) * .078 : 0;
    const snow = alpine && random() > .5;
    const tiers = alpine ? 4 : 3;
    const footprint = alpine ? .9 : .82;
    // cutFir ranges from -.63 at its hanging tips to +.5 at its peak.
    // Hold the skirt above horseback eye level as the tree grows.
    const skirt = 5.85 + .72 * age;
    const rise = (height - skirt) / (1.13 + (tiers - 1) * .48);
    const width = Math.min((height - skirt) * .39, (alpine ? 2.36 : 2.08) + 1.16 * age);
    treeTrunk(tree, materials.wood, height - rise * .53, lean, footprint, .63 + .12 * age);
    for (let i = 0; i < tiers; i++) {
      const radius = width * (1 - i * .53 / (tiers - 1)) * (.94 + random() * .12);
      const mat = snow && i === tiers - 1 ? materials.pineSnow : (i === 0 ? materials.pineDeep : materials.pine);
      const y = skirt + rise * (.63 + i * .48);
      const tier = bough(radius, rise, y, mat, i * 1.94);
      tier.position.x = y * lean;
      tier.rotation.z = -Math.atan(lean);
      crown.add(tier);
    }
    finishTree(group, tree, crown, x, z, random, footprint);
  }

  function addExplorationTree(group, x, z, random) {
    if (random() > .52) return addFir(group, x, z, random, false);
    const tree = new THREE.Group(), crown = new THREE.Group();
    setExplorationLocalGroundPosition(tree, x, z);
    const age = random();
    const radius = 1.55 + 2 * age;
    const height = 6.35 + radius + age * .85;
    const lean = (random() - .5) * .09;
    const footprint = .82;
    treeTrunk(tree, materials.wood, height, lean, footprint, .68 + age * .1);
    const forks = 1 + Math.floor(random() * 2);
    for (let i = 0; i < forks; i++) {
      const spread = radius * (.48 + random() * .32);
      const y = 5.66 + (height - 5.66) * random() * .36;
      const angle = i * Math.PI + random() * 1.65;
      const tip = new THREE.Vector3(height * lean + Math.cos(angle) * spread, height, Math.sin(angle) * spread);
      crown.add(plantStem(materials.wood, new THREE.Vector3(lean * y, y, 0), tip, .19 + random() * .12));
    }
    const russet = Math.sin(x * .3 + z) > .25;
    addCanopyCluster(crown, russet ? autumn : materials.broadleaf, height * lean, height, 0,
      radius * (.95 + random() * .1), random, {
        accent: random() > .5 ? (russet ? autumnTip : materials.broadleafLight) : (russet ? autumn : materials.broadleafDeep)
      });
    finishTree(group, tree, crown, x, z, random, footprint);
  }

  function addMountainPine(group, x, z, random) {
    addFir(group, x, z, random, true);
  }

  function cactusBloom(point, radius) {
    const geometry = cachedPrimitiveGeometry("bloom", [], () => new THREE.IcosahedronGeometry(1, 0));
    const bloom = new THREE.Mesh(geometry, materials.flower);
    bloom.position.copy(point);
    bloom.position.y += radius * .44;
    bloom.scale.set(radius, radius * .82, radius);
    return bloom;
  }

  function addDesertCactus(group, x, z, random) {
    const cactus = new THREE.Group();
    setExplorationLocalGroundPosition(cactus, x, z);
    if (random() > .78) {
      const count = 1 + Math.floor(random() * 3);
      for (let i = 0; i < count; i++) {
        const radius = (count === 1 ? .32 : .19) + random() * .08;
        const height = .6 + random() * .76;
        const angle = TAU * (i + random() * .21) / count;
        const dist = (.42 - radius) * (.84 + random() * .16);
        const tip = new THREE.Vector3(Math.cos(angle) * dist, height, Math.sin(angle) * dist);
        cactus.add(plantStem(materials.cactus, new THREE.Vector3(tip.x, -.24, tip.z), tip, radius, .84, 10));
        if (random() > .5) cactus.add(cactusBloom(tip, .12));
      }
      cactus.rotation.y = random() * TAU;
      group.add(cactus);
      addExplorationCollider(x, z, .42, "tree");
      return;
    }
    const height = 6.5 + random() * 2.15;
    const tip = new THREE.Vector3(0, height, 0);
    cactus.add(plantStem(materials.cactus, new THREE.Vector3(0, -.4, 0), tip, .48, .71, 10));
    const arms = 1 + Math.floor(random() * 2);
    for (let i = 0; i < arms; i++) {
      const angle = i * Math.PI + (random() - .5) * 1.1;
      // The arms spread outside the column only above a rider and the default camera.
      const y = 5.36 + random() * .42 + (height - 6.5) * .31;
      const reach = .88 + random() * .5;
      const rise = .1 + random() * .18;
      const thickness = .155 + random() * .1;
      const elbow = new THREE.Vector3(Math.cos(angle) * reach, y + rise, Math.sin(angle) * reach);
      const lift = elbow.clone();
      lift.y += .52 + random() * Math.min(1.16, height - lift.y - .32);
      const base = elbow.clone();
      base.y -= thickness * .82;
      cactus.add(plantStem(materials.cactus, new THREE.Vector3(0, y, 0), elbow, thickness, .9, 8),
        plantStem(materials.cactus, base, lift, thickness, .8, 8));
      if (random() > .55) cactus.add(cactusBloom(lift, .12 + random() * .065));
    }
    if (random() > .5) cactus.add(cactusBloom(tip, .19));
    cactus.rotation.y = random() * TAU;
    group.add(cactus);
    addExplorationCollider(x, z, .48, "tree");
  }

  function addDryBush(group, x, z, random) {
    const bush = new THREE.Group();
    setExplorationLocalGroundPosition(bush, x, z);
    const count = 3 + Math.floor(random() * 3);
    for (let i = 0; i < count; i++) {
      const radius = .085 + random() * .068;
      const height = .43 + random() * .57;
      const base = new THREE.Vector3((random() - .5) * .46, -.21, (random() - .5) * .46);
      const tip = new THREE.Vector3(base.x * 2 + (random() - .5) * .48, height, base.z * 2 + (random() - .5) * .48);
      const tuft = plantStem(materials.dryBrush, base, tip, radius, .12);
      tuft.castShadow = false;
      bush.add(tuft);
    }
    bush.rotation.y = random() * TAU;
    group.add(bush);
  }

  function addReeds(group, x, z, random, count = 5 + Math.floor(random() * 5)) {
    const reeds = new THREE.Group();
    setExplorationLocalGroundPosition(reeds, x, z);
    for (let i = 0; i < count; i++) {
      const height = .68 + random() * .96;
      const base = new THREE.Vector3((random() - .5) * 1.04, -.36, (random() - .5) * 1.04);
      const tip = new THREE.Vector3(base.x + (random() - .5) * .47, height, base.z + (random() - .5) * .47);
      const reed = plantStem(materials.reed, base, tip, .032, .5, 5);
      reed.castShadow = false;
      reeds.add(reed);
      if (random() > .58) {
        const axis = new THREE.Vector3().subVectors(tip, base).normalize();
        const head = plantStem(materials.dryBrush, tip.clone().addScaledVector(axis, -.04),
          tip.clone().addScaledVector(axis, .23), .044, .72, 5);
        head.castShadow = false;
        reeds.add(head);
      }
    }
    reeds.rotation.y = random() * TAU;
    group.add(reeds);
  }

  function addSwampWillow(group, x, z, random) {
    const tree = new THREE.Group(), crown = new THREE.Group();
    setExplorationLocalGroundPosition(tree, x, z);
    const age = random();
    const height = 7.48 + 3.14 * age;
    const lean = (random() - .5) * .18;
    const footprint = .95;
    treeTrunk(tree, materials.wood, height, lean, footprint, .71 + age * .08);
    for (let i = 0; i < 3; i++) {
      const angle = i * TAU / 3 + random() * .5;
      const root = new THREE.Vector3(Math.cos(angle) * .74, -.48, Math.sin(angle) * .74);
      tree.add(plantStem(materials.wood, root, new THREE.Vector3(lean, 1.18, 0), .21, .62));
    }
    const heads = [];
    for (let i = 0; i < 5; i++) {
      const angle = i * TAU / 5 + random() * .4;
      const spread = 1.08 + age * 1.08;
      const head = new THREE.Vector3(lean * height + Math.cos(angle) * spread,
        height + random() * .57, Math.sin(angle) * spread);
      const radius = (1.58 + age * 1.02) * (.9 + random() * .21);
      heads.push({ head, radius });
      crown.add(plantStem(materials.wood, new THREE.Vector3(lean * 5.7, 5.7, 0), head, .22, .34));
      addCanopyCluster(crown, materials.willowLeaf, head.x, head.y, head.z,
        radius, random, { blobs: 2, spread: radius * .58 });
    }
    for (let i = 0; i < 8; i++) {
      const { head, radius } = heads[Math.round(i * 5 / 8) % 5];
      const angle = i * TAU / 8 + random() * .35;
      const length = 1.9 + age * 1.43 + random() * 1.26;
      const radial = radius * (.55 + random() * .22);
      const anchor = new THREE.Vector3(head.x + Math.cos(angle) * radial, head.y, head.z + Math.sin(angle) * radial);
      const end = new THREE.Vector3(anchor.x + (random() - .5) * .65, Math.max(5.5, head.y - length), anchor.z + (random() - .5) * .65);
      const vine = plantStem(materials.willowLeaf, anchor, end, radius * .123, .08, 5);
      vine.castShadow = false;
      crown.add(vine);
    }
    finishTree(group, tree, crown, x, z, random, footprint);
  }

  function addBriarOak(group, x, z, random) {
    const tree = new THREE.Group(), crown = new THREE.Group();
    setExplorationLocalGroundPosition(tree, x, z);
    const age = random();
    const height = 7.97 + age * 4.32;
    const lean = (random() - .5) * .124;
    const footprint = 1.1;
    treeTrunk(tree, materials.rootwood, height, lean, footprint, .76 + age * .1);
    const limbs = 4 + Math.floor(random() * 2);
    for (let i = 0; i < limbs; i++) {
      const angle = i * TAU / limbs + random() * .5;
      const dx = Math.cos(angle), dz = Math.sin(angle);
      const bend = .56 + random() * .39;
      const y = 5.88 + random() * .93;
      const thickness = .25 + random() * .15;
      const spread = 1.31 + age * 1.14;
      const head = new THREE.Vector3(lean * height + dx * spread * (.84 + random() * .42),
        height + random() * .82, dz * spread * (.84 + random() * .42));
      const start = new THREE.Vector3(lean * y, y, 0);
      const elbow = start.clone().lerp(head, .53);
      elbow.y = y + bend;
      crown.add(plantStem(materials.rootwood, start, elbow, thickness, .74),
        plantStem(materials.rootwood, elbow.clone().lerp(head, -.13), head, thickness * .76));
      const radius = (1.64 + age * 1.18) * (.92 + random() * .21);
      addCanopyCluster(crown, materials.briarLeaf, head.x, head.y, head.z,
        radius, random, { blobs: 3, spread: radius * .68, accent: materials.broadleafDeep });
      if (random() > .6) {
        const thorn = elbow.clone().add(new THREE.Vector3(dx * .67, .29, dz * .67));
        crown.add(plantStem(materials.briarThorn, elbow, thorn, .17, .02, 5));
      }
    }
    const moss = new THREE.Mesh(cachedPrimitiveGeometry("foliage", [], () => new THREE.DodecahedronGeometry(1, 0)), materials.mossRoof);
    moss.position.set(lean * 1.4 - .32, 1.4, .12);
    moss.scale.set(.68, .24, .58);
    tree.add(moss);
    finishTree(group, tree, crown, x, z, random, footprint);
  }

  function addBramblePatch(group, x, z, random, scale = 1) {
    const patch = new THREE.Group();
    setExplorationLocalGroundPosition(patch, x, z);
    const count = 5 + Math.floor(random() * 5);
    for (let i = 0; i < count; i++) {
      const angle = random() * TAU;
      const radius = random() * .49;
      const height = .46 + random() * .51;
      const base = new THREE.Vector3(Math.cos(angle) * radius, -.22 - random() * .08, Math.sin(angle) * radius);
      const end = new THREE.Vector3(base.x * .76 + (random() - .5) * .34, height, base.z * .76 + (random() - .5) * .34);
      const reach = Math.max(1, Math.hypot(end.x, end.z) / .48);
      end.x /= reach;
      end.z /= reach;
      const turn = angle + (random() - .5) * 1.4;
      const tip = end.clone().add(new THREE.Vector3(Math.cos(turn) * .1, .13 + random() * .14, Math.sin(turn) * .1));
      tip.x += (random() - .5) * .22;
      const length = Math.max(1, Math.hypot(tip.x, tip.z) / .56);
      tip.x /= length;
      tip.z /= length;
      patch.add(plantStem(materials.rootwood, base, end, .054, .6, 5),
        plantStem(materials.briarThorn, end, tip, .088, .02, 5));
    }
    patch.rotation.y = random() * TAU;
    patch.scale.setScalar(scale);
    group.add(patch);
    addExplorationCollider(x, z, .58 * scale, "tree");
  }

  function addCharcoalClamp(group, x, z, rotation = 0, scale = 1) {
    const clamp = makeDecorGroup(group, x, z, rotation, scale);
    const mound = makeCone(0.82, 0.62, 12, materials.charcoal, 0, 0.31, 0);
    mound.scale.set(1.15, 0.82, 0.92);
    const vent = makeCylinder(0.06, 0.08, 0.62, 8, materials.darkStone, 0.16, 0.65, -0.08);
    const logA = makeCylinder(0.07, 0.08, 1.12, 8, materials.rootwood, -0.44, 0.12, 0.52);
    logA.rotation.z = Math.PI / 2;
    const logB = makeCylinder(0.06, 0.08, 0.96, 8, materials.rootwood, 0.42, 0.12, 0.5);
    logB.rotation.z = Math.PI / 2;
    clamp.add(mound, vent, logA, logB);
    addExplorationCollider(x, z, 0.9 * scale, "structure");
  }

  function addBogPool(group, x, z, rx, rz, random) {
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.045, 36), materials.bogWater.clone());
    setExplorationLocalGroundPosition(pool, x, z, LAKE_SURFACE_LIFT);
    pool.scale.set(rx, 1, rz);
    pool.rotation.y = random() * TAU;
    pool.renderOrder = LAKE_SURFACE_RENDER_ORDER;
    pool.receiveShadow = true;
    group.add(pool);
    for (let i = 0; i < 7; i += 1) {
      const angle = random() * TAU;
      const radius = 0.92 + random() * 0.2;
      addReeds(group, x + Math.cos(angle) * rx * radius, z + Math.sin(angle) * rz * radius, random, 3 + Math.floor(random() * 4));
    }
  }

  // Natural outcrops have striated faces. Keep the cut block pattern on masonry.
  const outcrops = [0x646880, 0x34475b, 0xd1834a, 0x536079, 0x7b8996].map(color =>
    new THREE.MeshStandardMaterial({ color, flatShading: true,
      roughness: 1, map: createMaterialDetailTexture("schist", "sand") }));
  function addExplorationRock(group, x, z, random, large = false) {
    const biome = biomeAt(x, z);
    const baseMat = outcrops[{ mountain: 4, desert: 2, swamp: 1 }[biome] ?? 0];
    const accentMat = biome === "desert" ? outcrops[2] : outcrops[3];
    const cluster = new THREE.Group();
    setExplorationLocalGroundPosition(cluster, x, z);
    const baseY = explorationGroundLocalY(x, z);
    cluster.rotation.y = random() * TAU;
    const cos = Math.cos(cluster.rotation.y), sin = Math.sin(cluster.rotation.y);
    const mainRadius = large ? 1.15 + random() * 1.5 : .4 + random() * .8;
    const footprint = large ? mainRadius * 1.08 : Math.max(.42, mainRadius * .82);
    const addChunk = (radius, material, ox, oz, main) => {
      const detail = radius > .83 ? 1 : 0;
      const geometry = cachedPrimitiveGeometry("rockico", [detail], () => {
        const rock = new THREE.IcosahedronGeometry(1, detail);
        const vertices = rock.attributes.position;
        // Slant the strata while keeping the footprint circular.
        for (let i = 0; i < vertices.count; i++) {
          const y = vertices.getY(i);
          vertices.setY(i, y * (1.21 - .23 * Math.abs(y)) + .17 * vertices.getX(i) - .13 * vertices.getZ(i));
        }
        rock.computeVertexNormals();
        return rock;
      });
      const chunk = new THREE.Mesh(geometry, material);
      // Satellites rotate with the outcrop. Sample the slope at the final
      // horizontal coordinates so the chips stay planted after rotation.
      const ground = explorationGroundLocalY(x + cos * ox + sin * oz, z - sin * ox + cos * oz);
      const width = .94 + random() * .07;
      const height = (main && large ? 1.06 : .72) + random() * .34;
      const depth = .91 + random() * .1;
      const lift = (main ? .05 : .12) + random() * .14;
      chunk.position.set(ox, ground - baseY + radius * lift, oz);
      chunk.rotation.y = random() * TAU;
      const relief = (biome === "mountain" ? 1.07 : .92) + random() * .13;
      chunk.scale.set(radius * width, radius * height * relief, radius * depth);
      addShadow(chunk);
      chunk.castShadow = large;
      cluster.add(chunk);
    };
    addChunk(footprint, baseMat, 0, 0, true);
    const satellites = large ? 2 + Math.floor(random() * 2) : (random() > .5 ? 1 : 0);
    for (let i = 0; i < satellites; i++) {
      const angle = random() * TAU;
      const inset = .8 + random() * .2;
      const radius = footprint * (.18 + random() * .25);
      const dist = footprint - radius * inset;
      addChunk(radius, random() > .5 ? baseMat : accentMat, Math.cos(angle) * dist, Math.sin(angle) * dist, false);
    }
    if (overlapsRoad(x, z, mainRadius * 1.25)) return;
    group.add(cluster);
    const collider = addExplorationCollider(x, z, footprint, "rock");
    if (collider && !large) collider.clearance = footprint * 1.3;
  }

  function addCaveMouths(group) {
    const world = game.exploration;
    for (const plan of raidSites) {
      const pad=plan.raid ? raidLanding(plan,explorationGroundLocalY) : caveLanding(plan,explorationGroundLocalY,
        (x,z)=>Math.hypot(x,z)>world.radius-9 || isExplorationBlocked(x,z) || overlapsRoad(x,z,5.4),
        (x,z,r)=>clearFooting(x+world.origin.x,z+world.origin.z,r));
      if (!pad) continue;
      const mouth=caveMouth(plan,pad.rise);
      mouth.position.set(pad.x,pad.y,pad.z);
      mouth.rotation.y=pad.yaw;
      group.add(mouth);
      // Index the solid parts separately. One world-aligned box around a
      // rotated arch would put the camera inside the rock on the way out.
      const walls=[];
      for (const [side,forward,r] of [[-3.62,.32,2],[3.62,.32,2],[0,-1.45,2.4]]) {
        const p=pad.at(side,forward);
        const c=addExplorationCollider(p.x,p.z,r,"stone");
        walls.push(new THREE.Box3(new THREE.Vector3(c.x-r,pad.y-1,c.z-r),
          new THREE.Vector3(c.x+r,pad.y+5.6,c.z+r)));
      }
      const entry=explorationToWorld(pad.entry.x,pad.entry.z);
      world.caves.push({
        plan, mouth, walls, entry, x:world.origin.x+plan.offset, z:world.origin.z,
        mask:progression.exploration.caveFinds[plan.id] || 0, stocked:false, vacant:0
      });
      world.dungeonPois.push({id:plan.id,name:plan.name,localX:pad.entry.x,localZ:pad.entry.z,radius:13,biome:plan.biome,cave:plan});
    }
  }

  function currentCave() {
    return game.mode === "exploration" && caveAt(game.exploration,player.position);
  }

  function addCaveFoe(site,spawn) {
    const {plan}=site;
    const {x,z}=cavePoint(site,spawn);
    const enemy=createEnemyOfType(spawn.type,x,z,Math.min(5,1+plan.index));
    enemy.delveId=plan.id;
    enemy.delveRoom=site;
    enemy.room=spawn.room;
    const guardian=spawn.type===plan.guardian;
    if (guardian) {
      enemy.scale*=1.32;
      enemy.group.scale.setScalar(enemy.scale);
      enemy.radius*=1.32;
    }
    dressCaveEnemy(enemy,plan);
    seedExplorationEnemy(enemy,new THREE.Vector3(x,0,z),site.random,guardian ? 19 : 13,1.5);
    tuneCaveFoe(enemy,site,guardian);
  }

  function stockCave(site,party) {
    const members=party.map(t=>t.local
      ? {level:getCharacterLevel(),cleared:progression.exploration.dungeonClears[site.plan.id] && site.plan.id}
      : online.remotePlayers.get(t.id));
    beginDescent(site,game.exploration.seed,party.length,veteranLevel(site.plan,members));
    const {plan}=site;
    site.random=seededRandom(game.exploration.seed+plan.id);
    for (const spawn of plan.spawns) {
      if (!plan.raid || spawn.type!==plan.guardian) addCaveFoe(site,spawn);
    }
  }

  function raidBlast(target,fraction) {
    const damage=Math.ceil(target.maxHealth*fraction);
    applyCombatTargetDamage(target,damage,damage,new THREE.Vector3(0,0,1),0,.15);
    spawnImpact(target.position,0xff805e,18);
  }

  function caveGuardian(site) {
    return game.enemies.find(e=>!e.dead && e.delveId===site.plan.id && e.type===site.plan.guardian);
  }

  function updateCaves(dt,host) {
    const world=game.exploration, here=currentCave();
    const targets=host ? combatTargets() : [];
    for (const site of world.caves) {
      if (host) {
        const party=targets.filter(t=>caveAt(world,t.position)===site);
        if (!site.stocked && party.some(t=>site.z-t.position.z>=12)) stockCave(site,party);
        site.vacant=party.length ? 0 : site.vacant+dt;
        if (site.stocked && site.vacant>(site.run?.complete ? 5 : 90)) {
          for (const e of game.enemies) if (e.delveId===site.plan.id) {
            scene.remove(e.group);
            e.dead=true;
          }
          resetDescent(site);
        } else if (site.stocked && party.length) {
          const foes=game.enemies.filter(e=>!e.dead && e.delveRoom===site);
          stepRaid(site,dt,party,foes,spawn=>addCaveFoe(site,spawn),raidBlast);
        }
      }
      if (site!==here || site.artPlan!==site.plan) {
        if (site.art) {
          site.rescue?.group.removeFromParent();
          site.rescue = null;
          disposeCave(site.art.root);
          site.art=null;
        }
        if (site!==here) continue;
      }
      if (!site.art) {
        site.artPlan=site.plan;
        site.art=caveInterior(site.plan);
        site.art.root.position.set(site.plan.offset,0,0);
        game.explorationGroup.add(site.art.root);
        if (!site.plan.raid && !progression.exploration.dungeonClears[site.plan.id]) {
          const {plan}=site, rope=plan.ropes[2];
          site.rescue=createFamiliar(plan.id);
          const guest=site.rescue.group;
          guest.position.set(rope.x+1.65,caveSection(plan,rope.d).y+(plan.id==="amber" ? 0 : 1.32),-rope.d+.8);
          guest.rotation.y=Math.PI;
          guest.scale.setScalar(1.22);
          site.art.root.add(guest);
        }
      }
      const spring=site.run?.spring;
      if (spring && player.health>0 && horizontalDistanceSq(player.position,spring)<36) {
        player.health=Math.min(player.maxHealth,player.health+dt*player.maxHealth*.04);
      }
      if (site.run?.cast && site.lastTrial!==site.run.cast.kind) {
        playSfx("rune");
        showBanner(site.plan.boss+" · "+raidText(site,caveGuardian(site)).split(" · ")[0],1.65);
      }
      site.lastTrial=site.run?.cast?.kind;
      site.rescue?.animate(quietMotion.checked ? 0 : sceneryTime,0,0,0);
      site.art.update(player.position,site,quietMotion.checked ? 0 : sceneryTime);
      if (!site.warned && site.z-player.position.z>site.plan.end-27) {
        site.warned=true;
        showBanner(site.plan.boss+" · "+site.plan.hint,4);
      }
    }
  }

  function caveAction() {
    const site=currentCave();
    if (!site) {
      const mouth=game.exploration.caves.find(c=>horizontalDistanceSq(player.position,c.entry)<3.6**2);
      return mouth && {site:mouth,kind:"descend",action:mouth.plan.raid ? "Enter raid" : "Descend",label:mouth.plan.name+" · Lv "+mouth.plan.level};
    }
    const {plan,mask}=site;
    const near=p=>canReachDelvePoint(player.position,cavePoint(site,p),3.4);
    const index=plan.relics.findIndex((p,i)=>!(mask & (1<<i)) && near(p));
    if (index>=0 && plan.raid) {
      const guards=site.run?.guards[index];
      return {site,index,kind:"attune",action:"Inspect",
        label:guards ? "Guards left · "+guards : "Stand by the "+plan.relic};
    }
    if (index>=0) return {site,index,kind:"relic",action:"Gather",label:plan.relic};
    const rope=plan.ropes.findIndex(near);
    if (rope<0) return null;
    if (rope===2 && !progression.exploration.dungeonClears[plan.id]) {
      const ready=mask===3 && site.run?.complete;
      return {site,kind:ready ? "claim" : "sealed",action:ready ? "Claim & climb" : "Inspect",
        label:ready ? (plan.raid ? apparelDefs[plan.id].name : "Rescue "+familiars[plan.id].name) : "Sealed ascent"};
    }
    return {site,kind:"ascend",action:"Climb",label:"Return to the valley"};
  }

  function useCaveAction({site,kind,index}) {
    const {plan}=site;
    const saved=progression.exploration;
    if (kind==="attune") {
      showBanner("Clear this patrol, then stand beside the gold stone for 1.5s");
      return true;
    }
    if (kind==="relic") {
      site.mask |= 1<<index;
      saved.caveFinds[plan.id]=site.mask;
      spawnImpact(player.group.position,0xffd377,18,"boon");
      playSfx("rune");
      showBanner(plan.relic+" · "+(site.mask===3 ? "2/2 · Find the deep ascent" : "1/2"));
      saveProgress();
      return true;
    }
    if (kind==="sealed") {
      showBanner(site.mask!==3 ? (plan.raid ? "Attune both gold stones" : "Gather both gold fragments · Follow the compass") : "Defeat "+plan.boss);
      return true;
    }
    const enter=kind==="descend";
    if (isPlayerMounted() || game.exploration.horse?.vault || game.exploration.windRun || player.passage ||
        player.attacking || player.draw || player.rollTimer>0) {
      showBanner("Finish your current action first");
      return true;
    }
    if (kind==="claim") {
      if (!site.run?.complete || site.mask!==3 || saved.dungeonClears[plan.id]) return true;
      if (plan.raid) {
        claimDelveGear(plan.id);
        saved.dungeonClears[plan.id]=true;
      } else if (!claimBond(saved,site,caveGuardian(site))) return true;
    }
    if (enter) {
      site.warned=false;
      game.exploration.discovered.add(plan.id);
      const start=cavePoint(site,plan.ropes[0]);
      player.position.set(start.x,0,start.z);
      if (route?.label===plan.name) resumeQuestRoute();
    } else player.position.copy(site.entry);
    player.velocity.set(0,0,0);
    player.group.position.copy(player.position);
    player.group.position.y=explorationGroundWorldY(player.position.x,player.position.z);
    game.cameraYaw=player.yaw=player.group.rotation.y=enter ? 0 : site.mouth.rotation.y+Math.PI;
    game.cameraPitch=enter ? -.27 : VALLEY_PITCH;
    followCamera=shoulderRig();
    updateCaves(0,canSimulateSharedWorld());
    updateCamera(1);
    if (kind==="claim") {
      payCrowns(plan.crowns);
      awardExplorationXp(plan.xp);
      const call = saved.familiar === plan.id ? " follows you" : " rescued · Call in Familiars";
      showBanner((plan.raid ? apparelDefs[plan.id].name+" · Unlocked in Attire" : familiars[plan.id].name+call)+" · +"+fieldXp(plan.xp)+" XP · +"+plan.crowns+" crowns",5);
    } else showBanner(enter ? (plan.raid ? "Clear patrols and stand on both gold stones. " : "Gather two gold fragments. ")+raidRoles[player.character]
      : "Back in Suncrest Vale",6);
    if (plan.raid && (enter || kind==="claim")) {
      const event=game.exploration.wildQuests.recordGates(game.exploration.caves,saved.dungeonClears,true);
      if (event?.completed) wildFeedback(event);
    }
    playSfx(kind === "claim" ? "level" : "cavern");
    saveProgress();
    updateHud();
    updateQuestLog();
    sendOnlineMessage({kind:"state",state:serializePlayerState()});
    return true;
  }

  function addValleyDelves(group, random) {
    const world = game.exploration;
    for (const plan of delves) {
      const {x,z,id,name,biome} = plan;
      const root = new THREE.Group();
      root.rotation.y = Math.PI;
      setExplorationLocalGroundPosition(root,x,z);
      group.add(root);
      const art = buildDelve({THREE,materials,box:makeBox,cylinder:makeCylinder,cone:makeCone,group:root,plan});
      const point = p => explorationToWorld(x-p.x,z-p.z);
      const rect = p => ({x:world.origin.x+x-p.x,z:world.origin.z+z-p.z,w:p.w,d:p.d});
      function barrier(wall) {
        const [cx,cz,r,,box] = footprint(root,wall.w/2,wall.d/2,wall.x,wall.z);
        return addExplorationCollider(cx,cz,r,"delve",box);
      }
      plan.walls.forEach(barrier);
      const door = barrier(plan.gate);
      for (const prop of [...plan.runes,plan.chest,plan.altar]) {
        addExplorationCollider(x-prop.x,z-prop.z,prop===plan.altar ? 1 : .84,"delveProp");
      }
      // An older save could be standing on what used to be open ground.
      // Let anyone resuming inside the cache walk back out through the door.
      const saved = progression.exploration;
      const solved = online.role !== "join" && (saved.openVaults.includes(id) || inTreasury(plan,saved.position));
      const site = {
        plan, art, door, seen:0, mask:solved ? 3 : 0, seconds:0, paid:false,
        bounds:rect({x:0,z:-plan.depth/2,w:plan.width+1,d:plan.depth+1}),
        walls:plan.walls.map(rect), gate:rect(plan.gate),
        runes:plan.runes.map(point), chest:point(plan.chest), altar:point(plan.altar),
        remaining:plan.enemies.length, vacant:0, cycle:0, rank:0
      };
      world.delves.push(site);
      world.dungeonPois.push({id,name,localX:x,localZ:z,radius:12,biome});
      if (plan.keeper) {
        const npc = createFriendlyNpc(world.origin.x+x+4.5,world.origin.z+z-5,random,2.2,plan.keeper,null,biome);
        npc.dungeonId = id;
        npc.serviceType = "dungeon";
        game.npcs.push(npc);
      }
      syncDelve(site);
    }
  }

  function hoardPosition(find) {
    if (find.court) return find.court;
    if (!find.moth) {
      const anchor = find.beacon ? beacons.find(mark => mark.id === find.theme) : delves.find(plan => plan.theme === find.theme);
      const sign = find.beacon ? 1 : -1;
      return { x: anchor.x + sign * find.x, z: anchor.z + sign * find.z };
    }
    const world = game.exploration;
    const place = [...world.villages, ...world.dungeonPois].find(p => p.id === find.anchor);
    const center = place ? { x: place.localX, z: place.localZ }
      : windTrails.find(t => t.id === find.anchor) || caverns.find(c => c.id === find.anchor);
    return mothCacheSpot(center, (x,z) => isExplorationBlocked(x,z)
      || !clearFooting(x + world.origin.x, z + world.origin.z, 1.8), explorationGroundLocalY);
  }

  function placeHoards(group) {
    const world = game.exploration;
    const purse = progression.exploration.purse;
    world.hoards = [];
    for (const find of hoards) {
      if (purse.found.includes(find.id)) continue;
      const spot = hoardPosition(find);
      if (!spot) continue;
      const {x,z} = spot;
      const art = makeHoard({THREE, moth: find.moth});
      group.add(setExplorationLocalGroundPosition(art.group,x,z));
      art.group.visible = false;
      world.hoards.push({find,art,point:explorationToWorld(x,z)});
    }
  }

  function gatherTreasure() {
    const world = game.exploration;
    // This runs for the local hero on both host and guest. A party member’s
    // follower and the shared world snapshot never grant or consume a find.
    const save = progression.exploration;
    const companion = selectedFamiliar(save);
    for (let i = world.hoards.length-1; i >= 0; i--) {
      const {find,art,point} = world.hoards[i];
      const distance = horizontalDistanceSq(player.position,point);
      art.group.visible = find.moth
        ? companion === "glowroot" && distance <= 12**2 && !wallBetween(player.position,point)
        : distance < 38**2;
      if (!art.group.visible) continue;
      if (find.moth || !quietMotion.checked) art.animate(quietMotion.checked ? 0 : sceneryTime, camera);
      if (distance > 1.85**2 || (!find.moth && wallBetween(player.position,point))) continue;
      const result = collectHoard(save.purse,find.id,companion);
      world.hoards.splice(i,1);
      art.group.visible = false;
      if (!result) continue;
      if (find.court) {
        const site=find.court;
        world.atlas.uncover(site.x,site.z,45);
        showBanner(site.name+" · "+site.region,2.8);
        updateQuestMap();
      }
      const label = find.moth ? "Giltwing" : find.beacon ? "Beacons" : "Treasure";
      const set = result.bonus ? "Set complete" : label + " " + result.count + "/" + result.total;
      announceCrowns(result.amount,find.name+" · "+set);
      playSfx("crowns");
      spawnImpact(player.group.position,0xffd260,14,"boon");
      saveProgress();
    }
  }

  function stockDelve(site) {
    const {plan} = site;
    const random = seededRandom(game.exploration.seed + plan.id + site.cycle);
    site.rank = rematchRank(plan, progression.exploration.dungeonClears);
    const foes = plan.enemies.concat(plan.reinforcements.slice(0, site.rank));
    for (const [type,dx,dz] of foes) {
      const pos = explorationToWorld(plan.x-dx,plan.z-dz);
      const enemy = createEnemyOfType(type,pos.x,pos.z,plan.theme === "tide" ? 1 : 2);
      enemy.delveId = plan.id;
      enemy.delveRoom = site;
      seedExplorationEnemy(enemy,pos,random,plan.theme === "tide" ? 8.5 : 11,1.5);
    }
    site.remaining = foes.length;
    site.paid = false;
    site.vacant = 0;
  }

  function syncDelve(site) {
    const claimed = hasDelveGear(site.plan.theme);
    const open = site.mask === 3;
    const cleared = !site.remaining;
    const key = site.mask + 4*claimed + 8*cleared + 16*site.paid;
    if (site.artKey === key) return;
    const animate = site.artKey !== undefined;
    site.artKey = key;
    site.door.disabled = open;
    site.claimed = claimed;
    site.art.sync({lit:[!!(site.mask&1),!!(site.mask&2)],open,claimed,cleared,paid:site.paid,animate});
  }

  function currentDelve() {
    if (game.exploration.sky?.air) return;
    return game.exploration.delves.find(({bounds:b}) =>
      Math.abs(player.position.x-b.x) <= b.w/2 && Math.abs(player.position.z-b.z) <= b.d/2);
  }

  function wallBetween(a,b) {
    const cave=caveAt(game.exploration,a);
    const other=caveAt(game.exploration,b);
    if (cave!==other) return true;
    if (cave) return caveObstructed(cave,a,b);
    return delveObstructed(game.exploration.delves,a,b);
  }

  function canReachDelvePoint(from,to,reach=3.3) {
    return horizontalDistanceSq(from,to) < reach*reach && !wallBetween(from,to);
  }

  function delveAction() {
    const cave=caveAction();
    if (cave) return cave;
    const site = currentDelve();
    if (!site) return null;
    const {plan,mask,remaining} = site;
    const near = point => canReachDelvePoint(player.position,point);
    if (mask === 3 && near(site.chest) && !hasDelveGear(plan.theme)) {
      return {site,action:"Open",label:"Hidden cache · "+vaultPay+" crowns",kind:"cache"};
    }
    if (!site.paid && near(site.altar)) {
      return {site,action:remaining ? "Inspect" : "Claim",label:remaining ? "Sealed altar" : "Altar · "+fieldXp(plan.clearXp)+" XP · "+altarPay(plan.tier,site.rank)+" crowns",kind:"altar"};
    }
    for (let index=0;index<2;index++) {
      if (!(mask & (1<<index)) && near(site.runes[index])) {
        return {site,index,action:plan.theme === "tide" ? "Turn" : "Light",label:plan.runes[index].name,kind:"rune"};
      }
    }
    if (mask !== 3 && horizontalDistanceSq(player.position,site.gate) < 14) {
      return {site,action:"Read",label:"Sealed door",kind:"clue"};
    }
    return null;
  }

  function rememberVault(site) {
    const opened = progression.exploration.openVaults;
    if (opened.includes(site.plan.id)) return;
    opened.push(site.plan.id);
    saveProgress();
  }

  function activateSeal(site,index) {
    if (!touchSeal(site,index)) return;
    syncDelve(site);
    if (site.mask === 3) rememberVault(site);
    sendWorldSnapshot(true);
  }

  function useDelveAction() {
    const next = delveAction();
    if (!next) return false;
    if (next.site.plan.sections) return useCaveAction(next);
    const {site,index,kind} = next, {plan} = site;
    if (kind === "clue" || (plan.theme === "sun" && index === 1 && !site.mask)) {
      showBanner(plan.hint,3);
      return true;
    }
    if (kind === "rune") {
      if (isJoinedClient()) sendOnlineMessage({kind:"delveSeal",site:plan.id,index});
      else activateSeal(site,index);
      return true;
    }
    if (kind === "altar") {
      if (site.remaining) {
        showBanner("Defeat the remaining guardians · "+site.remaining);
        return true;
      }
      site.paid = true;
      payCrowns(altarPay(plan.tier,site.rank));
      awardExplorationXp(plan.clearXp);
      const boon = applyDungeonFirstClearBoon(plan.id);
      const next = delves[delves.indexOf(plan)+1];
      const nextSite = next && !game.exploration.discovered.has(next.id) &&
        !progression.exploration.leads.includes(next.id) && next;
      if (nextSite) learnPlace(progression.exploration,nextSite.id);
      const stat = plan.firstClearBoon;
      const resource = player.maxGuard ? "Guard" : player.character === "wizard" ? "Magica" : player.character === "ranger" ? "Focus" : "Vigor";
      showBanner("+"+fieldXp(plan.clearXp)+" XP"+(boon ? " · +"+stat.health+" HP · +"+(player.maxGuard ? stat.guard : stat.mana)+" "+resource : "")+
        (nextSite ? " · "+nextSite.name+" on the Map" : ""),4);
    } else {
      const reward = claimDelveGear(plan.theme);
      if (!reward) return true;
      payCrowns(vaultPay);
      syncDelve(site);
      const worn = getCharacterProgress().equipment.apparel === plan.theme;
      showBanner(reward.name+(worn ? " · Worn · "+reward.summary : " · Journal → Attire"),4);
    }
    playSfx("beacon",1);
    spawnImpact(player.group.position,0xffd377,18,"boon");
    saveProgress();
    updateHud();
    updateQuestLog();
    return true;
  }

  // The party shares physical doors and encounters. Each traveller claims
  // the altar and cache in person. Only refill after everyone has left.
  function updateDelves(dt) {
    if (arenaActivityActive()) return;
    const here = currentDelve();
    const host = canSimulateSharedWorld();
    updateCaves(dt,host);
    for (const site of game.exploration.delves) {
      if (host) {
        tickSeal(site,dt);
        if (site.remaining) {
          let count = 0;
          for (const enemy of game.enemies) if (!enemy.dead && enemy.delveId === site.plan.id) count++;
          site.remaining = count;
        } else {
          const nearby = combatTargets().some(t => horizontalDistanceSq(t.position,site.bounds) < 54**2);
          site.vacant = nearby ? 0 : site.vacant+dt;
          if (site.vacant >= 90) {
            site.cycle++;
            stockDelve(site);
          }
        }
      }
      if (site === here) {
        // A guest may resume this save solo inside the treasure room.
        if (site.mask === 3) rememberVault(site);
        site.runes.forEach((point,i) => {
          if (canReachDelvePoint(player.position,point,11)) site.seen |= 1<<i;
        });
        if (site.lastMask !== undefined && site.lastMask !== site.mask) {
          playSfx(site.mask === 3 ? "vault" : site.mask ? "rune" : "uiBack");
          showBanner(site.mask === 3 ? "Vault open · "+(site.plan.theme === "sun" ? "By the entrance" : "Beyond the altar")
            : site.mask ? site.plan.hint : "The flame faded · Try again",2.5);
        } else if (site.lastCount && !site.remaining) showBanner("Guardians slain · Claim the altar",3);
      }
      site.lastMask = site.mask;
      site.lastCount = site.remaining;
      syncDelve(site);
    }
  }

  function applyDelveSnapshot(states) {
    for (const site of game.exploration.delves) {
      const state = states?.[site.plan.id];
      if (!Array.isArray(state)) continue;
      const [mask,seconds,count,cycle,rank=0] = state;
      if (![mask,seconds,count,cycle,rank].every(Number.isInteger) || mask<0 || mask>3 ||
          rank<0 || rank>site.plan.reinforcements.length ||
          count<0 || count>site.plan.enemies.length+rank || cycle<site.cycle) continue;
      if (cycle !== site.cycle) site.paid = false;
      Object.assign(site,{mask,seconds,remaining:count,cycle,rank});
      syncDelve(site);
    }
  }

  const tuft = {
    geometry: meadowTuft(),
    material: new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })
  };

  weather.meadow(tuft.material);
  const woodlot = {
    grass:leaves(), fern:leaves(true), fir:firTier, tuft,
    wood:materials.wood.clone(), canopy:materials.broadleaf.clone()
  };
  woodlot.wood.color.setHex(0xffffff);
  woodlot.canopy.color.setHex(0xffffff);

  function addExplorationFlowers(group, random, count) {
    const { geometry, material } = tuft;
    const flowers = new THREE.InstancedMesh(geometry, material, count);
    flowers.castShadow = false;
    flowers.receiveShadow = false;
    flowers.instanceMatrix.setUsage(THREE.StaticDrawUsage);

    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    for (let i = 0; i < count; i += 1) {
      const point = randomExplorationPoint(random, 9, HEARTLAND_RADIUS - 34, (x, z) => biomeAt(x, z) === "meadow");
      const size = 0.75 + random() * 0.55;
      scale.set(size, 0.82 + random() * 0.45, size);
      matrix.compose(new THREE.Vector3(point.x, explorationGroundLocalY(point.x, point.z), point.z), quaternion, scale);
      flowers.setMatrixAt(i, matrix);
    }
    group.add(flowers);
    game.exploration.flowers = flowers;
    game.exploration.verge = plantVerge(group, game.exploration, tuft, explorationGroundLocalY, biomeAt, distanceToRoadSegment);
  }

  function randomPointInBiome(random, biomeId, padding = 7, filter = null) {
    const biome = game.exploration.biomes.find(entry => entry.id === biomeId);
    if (!biome) {
      return randomExplorationPoint(random, 20, HEARTLAND_RADIUS - 12, filter);
    }
    const rotation = biome.rotation || 0;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    for (let attempt = 0; attempt < 120; attempt += 1) {
      const angle = random() * TAU;
      const radius = Math.sqrt(random());
      const localX = Math.cos(angle) * biome.rx * radius;
      const localZ = Math.sin(angle) * biome.rz * radius;
      const x = biome.x + localX * cos - localZ * sin;
      const z = biome.z + localX * sin + localZ * cos;
      if (Math.hypot(x, z) < 16 || Math.hypot(x, z) > game.exploration.radius - padding || !biomeContains(biome, x, z, padding) || isExplorationBlocked(x, z)) {
        continue;
      }
      if (filter && !filter(x, z)) {
        continue;
      }
      return { x, z };
    }
    return { x: biome.x, z: biome.z };
  }

  function addExplorationLake(group, x, z, rx, rz, random) {
    // The lake's flat zone is registered up front in setupExplorationWorld
    // (before the ground mesh bakes) - do not re-register it here (T-025).
    const lake = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.055, 48), materials.water.clone());
    weather.water(lake);
    setExplorationLocalGroundPosition(lake, x, z, LAKE_SURFACE_LIFT);
    lake.scale.set(rx, 1, rz);
    lake.renderOrder = LAKE_SURFACE_RENDER_ORDER;
    lake.receiveShadow = true;
    group.add(lake);
    for (let i = 0; i < 14; i += 1) {
      const angle = random() * TAU;
      const radius = 1 + random() * 0.16;
      addExplorationRock(group, x + Math.cos(angle) * rx * radius, z + Math.sin(angle) * rz * radius, random);
    }
    game.exploration.lakes.push({
      x: game.exploration.origin.x + x,
      z: game.exploration.origin.z + z,
      rx,
      rz
    });
  }

  // Everyday NPCs use a separate seed so their wardrobe never shifts world generation.
  function npcAppearance(name, biome) {
    const rand = seededRandom("npc-look::" + name + "::" + biome);
    const pick = arr => arr[Math.floor(rand() * arr.length)];
    const garments = npcGarmentPalettes[biome] || npcGarmentPalettes.meadow;
    const headRoll = rand();
    const headwear = headRoll > 0.8 ? "hat" : headRoll > 0.6 ? "hood" : "none";
    const hairStyle = headwear === "none" ? pick(["short", "long", "bun", "short", "bald"]) : "short";
    return {
      garment: pick(garments),
      leg: pick(npcLegPalette),
      skin: pick(npcSkinPalette),
      hair: pick(npcHairPalette),
      trim: pick(npcTrimPalette),
      girth: 0.9 + rand() * 0.28,
      headwear,
      hairStyle,
      beard: rand() > 0.6,
      apron: rand() > 0.62
    };
  }

  function createFriendlyNpc(x, z, random, homeRadius = 5.5, name = "Villager", questId = null, biome = "meadow") {
    const group = new THREE.Group();
    group.position.set(x, explorationGroundWorldY(x, z), z);
    group.scale.setScalar(modelScale.npc);

    const { pose, head, leftArm, rightArm, leftLeg, rightLeg, questMarker } =
      valleyFolk.villager(group, name, biome, npcAppearance(name, biome));
    questMarker.visible = !!questId;
    scene.add(group);
    return {
      group,
      name,
      questId,
      pose,
      questMarker,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      head,
      home: new THREE.Vector3(x, explorationGroundWorldY(x, z), z),
      target: new THREE.Vector3(x, explorationGroundWorldY(x, z), z),
      homeRadius,
      walkTime: random() * 10,
      retarget: 0.5 + random() * 2,
      healCooldown: 0,
      greeting: 0,
      biome,
      friendly: true
    };
  }

  function createQuest(id, title, giver, body, objective, reward, type, target, options = {}) {
    options = mergeQuestDialogueOptions(id, options);
    return {
      id,
      title,
      giver,
      body,
      objective,
      reward,
      type,
      target,
      progress: 0,
      state: "available",
      startMethod: "npc",
      heard: false,
      rewardXp: Math.max(0, Math.floor(numberOrZero(options.rewardXp || 50))),
      prerequisite: options.prerequisite || null,
      dialogue: options.dialogue && typeof options.dialogue === "object" ? options.dialogue : {},
      conversationTags: Array.isArray(options.conversationTags) ? options.conversationTags.slice(0, 8) : [type]
    };
  }

  function getQuest(id) {
    return game.quests.find(quest => quest.id === id) || null;
  }

  function questPrerequisiteMet(quest) {
    if (!quest || quest.state !== "available") {
      return true;
    }
    if (quest.prerequisite === "horseUnlocked") {
      return localGodModeEnabled() || !!progression?.exploration?.horseUnlocked || game.exploration.horse?.mountId === "horse";
    }
    return true;
  }

  function questPrerequisiteStatus(quest) {
    if (quest && quest.prerequisite === "horseUnlocked") {
      return "Requires a loyal horse mount.";
    }
    return "";
  }

  const fieldGoods = createFieldGoods(materials);
  const gathering = createGathering(scene, () => !quietMotion.checked);
  const questItemGlowMaterialCache = new Map();

  function questItemGlowMaterial(color) {
    let material = questItemGlowMaterialCache.get(color);
    if (!material) {
      material = materials.questGlow.clone();
      material.color.setHex(color);
      questItemGlowMaterialCache.set(color, material);
    }
    return material;
  }

  // Find footing after all the structures, foliage and lake shapes exist.
  // Use the same world-space collision grid for roaming so an NPC can never
  // wander behind a closed wall or into a pool. No world seed draws here.
  function clearFooting(x, z, radius) {
    const {origin,waterways} = game.exploration;
    if (waterways && bankDistance(x-origin.x,z-origin.z) < 6+radius && !bridgeAt(x-origin.x,z-origin.z)) return false;
    for (const collider of explorationCollidersNear(x, z, radius)) {
      if (collider.box) {
        if (wallDistance(collider, x, z) < radius) return false;
      } else if ((x - collider.x) ** 2 + (z - collider.z) ** 2 < (radius + collider.radius) ** 2) return false;
    }
    for (const lake of game.exploration.lakes) {
      if (((x - lake.x) / (lake.rx + radius)) ** 2 + ((z - lake.z) / (lake.rz + radius)) ** 2 < 1) return false;
    }
    return true;
  }

  function settleFieldObjects() {
    const world = game.exploration;
    const occupied = [];
    function place(point, radius, walking = false) {
      // Search outwards only if an authored point or seeded spawn is blocked.
      for (let i = 0; i <= 480; i++) {
        const angle = i * 2.399963;
        const d = Math.sqrt(i) * .68;
        const x = point.x + Math.sin(angle) * d;
        const z = point.z + Math.cos(angle) * d;
        if (!clearFooting(x, z, radius)) continue;
        if (walking && !world.hillside.footing(x,z,walkingGrade)) continue;
        if (occupied.some(p => (x - p.x) ** 2 + (z - p.z) ** 2 < (radius + p.radius) ** 2)) continue;
        point.set(x, explorationGroundWorldY(x, z), z);
        occupied.push({ x, z, radius });
        return;
      }
    }
    for (const npc of game.npcs) {
      place(npc.home, .74, true);
      npc.group.position.copy(npc.home);
      npc.target.copy(npc.home);
    }
    for (const item of [...game.questItems, ...world.herbNodes]) {
      place(item.position, item.requiresMounted ? 1.4 : .64, item.questId === "skyDrake");
      item.group.position.copy(item.position).sub(world.origin);
      if (item.ring) fieldGoods.layMarker(item.ring, item.group, item.position, explorationGroundWorldY);
    }
  }

  function createQuestItem(group, questId, x, z, random, options = {}) {
    const itemGroup = new THREE.Group();
    setExplorationLocalGroundPosition(itemGroup, x, z);
    // Deterministic yaw variety without consuming the shared seeded random
    // (an extra random() here would shift every later world placement).
    itemGroup.rotation.y = (Math.abs(x * 7.31 + z * 3.17)) % TAU;
    const color = options.color || 0x9fffd1;
    const glow = questItemGlowMaterial(color);
    const kind = questId === ROADWARDEN_TACK_QUEST_ID ? "waymark" : questId;
    const bloom = fieldGoods.questItem(itemGroup, kind, glow);
    const ring = fieldGoods.marker(itemGroup, color, options.ringRadius || (kind === "herbs" ? .68 : .442));
    const light = new THREE.PointLight(color, options.lightIntensity || 0.75, options.lightDistance || 3.6, 1.8);
    light.position.y = options.stemHeight || 0.35;
    // Extra shoreline plants share the enamel and rays without adding
    // dynamic lights to the valley.
    if (!options.unlit) itemGroup.add(light);
    itemGroup.visible = false;
    group.add(itemGroup);
    game.questItems.push({
      group: itemGroup,
      bloom,
      ring,
      light,
      questId,
      color,
      collected: false,
      oneShot: !!options.oneShot,
      requiresMounted: !!options.requiresMounted,
      pickupRadius: Math.max(0.4, numberOrZero(options.pickupRadius) || 1.25),
      respawnTimer: 0,
      visibleActive: false,
      position: new THREE.Vector3(
        game.exploration.origin.x + x,
        explorationGroundLocalY(x, z),
        game.exploration.origin.z + z
      ),
      bobSeed: random() * 10
    });
  }

  function addHerbQuestItems(group, random) {
    for (let i = 0; i < 12; i += 1) {
      const lake = game.exploration.lakes[i % game.exploration.lakes.length];
      const localLakeX = lake.x - game.exploration.origin.x;
      const localLakeZ = lake.z - game.exploration.origin.z;
      const angle = random() * TAU;
      const radius = 1.25 + random() * 0.55;
      createQuestItem(
        group,
        "herbs",
        localLakeX + Math.cos(angle) * lake.rx * radius,
        localLakeZ + Math.sin(angle) * lake.rz * radius,
        random
      );
    }
  }

  // Plain gathering herbs use cream blossoms. Quest items have a light and rays.
  function createHerbNode(group, x, z, random) {
    const node = new THREE.Group();
    setExplorationLocalGroundPosition(node, x, z);
    node.rotation.y = random() * TAU;
    const stems = fieldGoods.herb(node, random);
    const ring = fieldGoods.marker(node, 0xffd86e, .56);
    group.add(node);
    game.exploration.herbNodes.push({
      stems, ring,
      group: node,
      position: new THREE.Vector3(
        game.exploration.origin.x + x,
        explorationGroundLocalY(x, z),
        game.exploration.origin.z + z
      ),
      collected: false,
      respawnTimer: 0,
      capNoticeCooldown: 0,
      bobSeed: random() * 10
    });
  }

  // Herbs grow against cover, not in open field middles: slide a picked anchor
  // toward the nearest tree or rock so the patch sits at its drip line. Falls
  // back to the original spot when there is no cover nearby or the slide would
  // land somewhere blocked.
  function nudgeHerbAnchorTowardCover(x, z) {
    const worldX = game.exploration.origin.x + x;
    const worldZ = game.exploration.origin.z + z;
    let best = null;
    let bestDist = Infinity;
    for (const collider of explorationCollidersNear(worldX, worldZ, 9)) {
      if (collider.kind !== "tree" && collider.kind !== "rock") {
        continue;
      }
      const dist = Math.hypot(worldX - collider.x, worldZ - collider.z);
      if (dist < bestDist) {
        bestDist = dist;
        best = collider;
      }
    }
    if (!best || bestDist < 0.001) {
      return { x, z };
    }
    const targetDist = best.radius + 2.1;
    if (bestDist <= targetDist) {
      return { x, z };
    }
    const t = (bestDist - targetDist) / bestDist;
    const nx = x + (best.x - worldX) * t;
    const nz = z + (best.z - worldZ) * t;
    return isExplorationBlocked(nx, nz) ? { x, z } : { x: nx, z: nz };
  }

  function addHerbPatch(group, anchor, random, extraTufts) {
    const spot = nudgeHerbAnchorTowardCover(anchor.x, anchor.z);
    createHerbNode(group, spot.x, spot.z, random);
    for (let i = 0; i < extraTufts; i += 1) {
      const angle = random() * TAU;
      const dist = 1.3 + random() * 1.4;
      const sx = spot.x + Math.cos(angle) * dist;
      const sz = spot.z + Math.sin(angle) * dist;
      if (!isExplorationBlocked(sx, sz)) {
        createHerbNode(group, sx, sz, random);
      }
    }
  }

  function addHerbClusters(group, random) {
    // Deterministic patch seeding from the shared world random: 9 meadow
    // patches of 2-3 tufts (starter biome stays densest) plus 4 patches of 2
    // per outer biome - ~50 nodes total instead of the original ~24 singles.
    // Anchors hug the nearest tree/rock and the pickers plus per-tuft
    // isExplorationBlocked checks keep everything off roads, lakes, villages,
    // and colliders. Still a small bounded array for updateHerbNodes.
    for (let i = 0; i < 9; i += 1) {
      const point = randomExplorationPoint(random, 18, HEARTLAND_RADIUS - 32, (x, z) => biomeAt(x, z) === "meadow");
      addHerbPatch(group, point, random, 1 + Math.floor(random() * 2));
    }
    for (const biomeId of ["mountain", "desert", "swamp", "briar"]) {
      for (let i = 0; i < 4; i += 1) {
        const point = randomPointInBiome(random, biomeId, 8);
        addHerbPatch(group, point, random, 1);
      }
    }
  }

  // Use a separate stream so returning players keep their valley layout,
  // enemy spawns and quest locations. Scatter pairs along clear verges,
  // with a few near the starting meadow even in a densely wooded seed.
  function addWaysideHerbs(group) {
    const {seed,roads,herbNodes,lakes,origin} = game.exploration;
    const random = seededRandom(seed + "/wayside");
    const clear = (x,z) => !isExplorationBlocked(x,z) &&
      !herbNodes.some(n => (n.position.x-origin.x-x)**2 + (n.position.z-origin.z-z)**2 < 36);
    let count = 0;
    for (let i = 0; i < 100 && count < 4; i++) {
      const a = random()*TAU, d = 16 + random()*27;
      const x = Math.cos(a)*d, z = Math.sin(a)*d;
      if (!clear(x,z)) continue;
      addHerbPatch(group,{x,z},random,1);
      count++;
    }
    for (let i = 0; i < 360 && count < 25 && roads.length; i++) {
      const road = roads[Math.floor(random()*roads.length)];
      const dx = road.toX-road.fromX, dz = road.toZ-road.fromZ;
      const offset = (random()<.5 ? -1 : 1)*(road.width*.5+2.8+random()*2)/Math.max(.1,Math.hypot(dx,dz));
      const x = road.fromX + dx*.5 - dz*offset, z = road.fromZ + dz*.5 + dx*offset;
      if (Math.hypot(x,z) > game.exploration.radius-6 || !clear(x,z)) continue;
      createHerbNode(group,x,z,random);
      const a = random()*TAU, sx = x+2*Math.sin(a), sz = z+2*Math.cos(a);
      if (!isExplorationBlocked(sx,sz)) createHerbNode(group,sx,sz,random);
      count++;
    }
    for (const lake of lakes) {
      const start = random()*TAU;
      for (let i = 0; i < 2; i++) {
        const a = start+i*Math.PI;
        createQuestItem(group,"herbs",lake.x-origin.x + Math.cos(a)*(lake.rx+4),
          lake.z-origin.z + Math.sin(a)*(lake.rz+4),random,{unlit:true});
      }
    }
  }

  function updateHerbNodes(dt) {
    const nodes = game.exploration.herbNodes;
    for (const node of nodes) {
      if (node.collected) {
        node.respawnTimer -= dt;
        if (node.respawnTimer > 0) {
          continue;
        }
        node.collected = false;
        node.group.visible = true;
      }
      if (node.capNoticeCooldown > 0) {
        node.capNoticeCooldown -= dt;
      }
      const dx = player.position.x - node.position.x;
      const dz = player.position.z - node.position.z;
      const distanceSq = dx * dx + dz * dz;
      node.group.visible = distanceSq < EXPLORATION_ITEM_VISIBLE_DISTANCE_SQ;
      if (node.group.visible) {
        node.ring.visible = distanceSq < 34*34;
        if (!quietMotion.checked && distanceSq < 42*42) swayHerb(node, sceneryTime, distanceSq);
      }
      if (distanceSq >= 1.32 * 1.32) {
        continue;
      }
      if (herbCount() >= HERB_POUCH_CAP) {
        if (node.capNoticeCooldown <= 0) {
          node.capNoticeCooldown = 2.6;
          showBanner("Herb pouch full " + HERB_POUCH_CAP + "/" + HERB_POUCH_CAP + " - brew some away at a potion bench", 2.0);
        }
        continue;
      }
      if (!gainHerb()) {
        continue;
      }
      gathering.take(node, player.group);
      node.collected = true;
      node.respawnTimer = 80 + (node.bobSeed % 8) * 5;
      node.group.visible = false;
      spawnImpact(node.position, 0xa8d97a, 10, "boon");
      playSfx("gather", 0.85);
      if (!progression.exploration.herbHintSeen) {
        progression.exploration.herbHintSeen = true;
        showBanner("Valley herbs " + herbCount() + "/" + HERB_POUCH_CAP + " - every village well has a potion bench" + (padLabels ? " (" + padLabels.X + " to brew)" : handheldMode ? " (tap Brew)" : " (E to brew)"), 3.6);
      } else {
        showBanner("Valley herb " + herbCount() + "/" + HERB_POUCH_CAP, 1.4);
      }
      if (route?.forage) {
        route.remaining = route.forage - herbCount();
        if (route.remaining <= 0) {
          const person = route.returnTo;
          chooseRoute({ person });
          showBanner("Herbs gathered · Return to " + person, 2.4);
        }
      }
      saveProgress();
      updateHud();
    }
  }

  function addEastMeadowStable(group, village, random) {
    // The south gap between the last two houses opens toward the well.
    const stable = addStable(group, village.x + .6, village.z + 17.5);
    const yard = offsetFromFacing(stable.position.x, stable.position.z, stable.rotation.y, 5.6);
    const { origin } = game.exploration;
    game.npcs.push(createFriendlyNpc(origin.x + yard.x, origin.z + yard.z, random, 1.7, "Rowan", "horse", "meadow"));
  }

  function addHorseQuestItems(group, village, random) {
    // Spread the oats beyond the south edge of town, on both sides of
    // the stable. The field placement pass clears any obstructed footing.
    for (let i = -3; i <= 3; i++) {
      const x = village.x + i * 7 + (random() - .5) * 3;
      const z = village.z + 27 + random() * 10;
      createQuestItem(group, "horse", x, z, random, { color: 0xffd889 });
    }
  }

  function roadwardenTackWaymarkPoints() {
    const crownring = game.exploration.arenaCity;
    const crownford = game.exploration.city;
    const crownringGate = crownring && crownring.roadAnchor ? crownring.roadAnchor : townSite("crownring",124,30);
    const crownfordRoad = crownford && crownford.roadAnchor ? crownford.roadAnchor : townSite("crownford",12,88);
    return [
      { x: crownringGate.x + 1.3, z: crownringGate.z + 2.2 },
      { x: crownfordRoad.x - 2.2, z: crownfordRoad.z - 4.4 },
      { x: 58.0, z: -48.0 },
      { x: 82.0, z: 116.5 }
    ];
  }

  function addRoadwardenTackWaymarks(group, random) {
    for (const [index, point] of roadwardenTackWaymarkPoints().entries()) {
      createQuestItem(group, ROADWARDEN_TACK_QUEST_ID, point.x, point.z, random, {
        color: 0xffd889,
        ringRadius: 0.36,
        stemHeight: 0.54,
        lightDistance: 5.4,
        pickupRadius: 2.25,
        requiresMounted: true,
        oneShot: true
      });
      const item = game.questItems.at(-1);
      item.waymarkIndex = index;
      item.collected = progression.exploration.waymarks.includes(index);
    }
  }

  function addSwampQuestItems(group, biome, random) {
    if (!biome) {
      return;
    }
    for (let i = 0; i < 5; i += 1) {
      const point = randomPointInBiome(random, "swamp", 10);
      createQuestItem(group, "bogRelics", point.x, point.z, random, { color: 0xb9ffd5 });
    }
  }

  function setHorseTack(model, tackId = "") {
    if (!model) {
      return;
    }
    const activeTackId = model.tackDetails?.length && tackId === ROADWARDEN_TACK_ID ? ROADWARDEN_TACK_ID : "";
    model.tackId = activeTackId;
    if (model.saddle && model.saddle.material && model.saddle.material.color) {
      model.saddle.material.color.setHex(activeTackId ? 0x3b271c : 0x49301f);
    }
    for (const detail of model.tackDetails || []) {
      detail.visible = !!activeTackId;
    }
  }

  function createHorseModel(tackId = "") {
    const model = valleyFolk.horse();
    setHorseTack(model, tackId);
    return model;
  }

  function createDrakeMountModel() {
    return valleyFolk.drake();
  }

  function createCourserMountModel() {
    return valleyFolk.courser();
  }

  function buildMountModel(mountId, tackId = "") {
    if (mountId === "starwhale") return starwhaleMount();
    if (mountId === "stag") return valleyFolk.stag();
    if (mountId === "drake") {
      return createDrakeMountModel();
    }
    if (mountId === "courser") {
      return createCourserMountModel();
    }
    return createHorseModel(tackId);
  }

  function createHorse(x, z) {
    const mountId = currentMountId();
    const model = buildMountModel(mountId, currentMountTackId());
    setHorseTack(model, currentMountTackId());
    const {coat, armor} = progression.exploration.purse;
    model.dress(coat, armor);
    model.coatId = coat;
    model.armorId = armor;
    model.mountId = mountId;
    const hasTack = model.tackId === ROADWARDEN_TACK_ID;
    const horse = {
      ...model,
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      mounted: false,
      walkTime: Math.random() * 10,
      ...followDistances(mountId,hasTack)
    };
    horse.group.position.copy(horse.position);
    scene.add(horse.group);
    return horse;
  }

  function applyMountTackToHorse(horse = game.exploration.horse) {
    if (!horse) {
      return;
    }
    setHorseTack(horse, currentMountTackId());
    Object.assign(horse, followDistances(horse.mountId,horse.tackId===ROADWARDEN_TACK_ID));
  }

  function spawnHorseNearPlayer(showEffects = true) {
    if (currentCave()) return;
    if (game.exploration.horse) {
      scene.remove(game.exploration.horse.group);
      game.exploration.horse.dispose?.();
    }
    const side = rightFromYaw(player.yaw, tmpVec).multiplyScalar(-2.2);
    const position = tmpVec2.copy(player.position).add(side);
    game.exploration.horse = createHorse(position.x, position.z);
    if (showEffects) {
      spawnImpact(position, 0xffd889, 24);
      saveProgress();
    }
  }

  function rebuildActiveMount() {
    const previous = game.exploration.horse;
    if (!previous) {
      spawnHorseNearPlayer(false);
      return;
    }
    scene.remove(previous.group);
    previous.dispose?.();
    const next = createHorse(previous.position.x, previous.position.z);
    next.yaw = previous.yaw;
    next.mounted = previous.mounted;
    next.walkTime = previous.walkTime;
    next.velocity.copy(previous.velocity);
    game.exploration.horse = next;
    updateHorseAnimation(next, 0);
    if (next.mounted) player.group.position.y = next.group.position.y + next.seatHeight;
    updateTalkPrompt();
  }

  function mountChangeReason() {
    if (game.exploration.sky?.air) return "Return to the valley to change mounts.";
    if (game.mode !== "exploration" || currentCave() || localPlayerInSharedActivity() || visit.active) {
      return "Change mounts outside in the valley.";
    }
    if (game.exploration.windRun) return "Finish the wind trail before changing mounts.";
    if (player.health <= 0 || player.passage || player.jump || player.stunTime > 0 || game.exploration.horse?.vault ||
        kitChangeBlocked() || player.blocking) return "Finish your move before changing mounts.";
    return "";
  }

  function cycleActiveMount() {
    if (game.state !== "playing") return false;
    const owned = ownedMountIds();
    if (!owned.length) return false;
    if (owned.length === 1) {
      showBanner("No other mount to switch to");
      return true;
    }
    return selectMount(owned[(owned.indexOf(currentMountId()) + 1) % owned.length]);
  }

  function selectMount(next) {
    if (!sessionIsActive() || !ownedMountIds().includes(next) || next === currentMountId()) return false;
    const reason = mountChangeReason();
    if (reason) {
      showBanner(reason);
      return false;
    }
    progression.exploration.activeMountId = next;
    rebuildActiveMount();
    spawnImpact(game.exploration.horse.position, 0x9fffd1, 16, "boon");
    showBanner(mounts[next].name + " · " + mountQuality(next,hasRoadwardenTack()),3);
    playSfx("mount", 0.8);
    saveProgress();
    sendOnlineMessage({ kind: "state", state: serializePlayerState() });
    return true;
  }

  function isPlayerMounted() {
    return game.mode === "exploration" && !!game.exploration.horse && game.exploration.horse.mounted;
  }

  function nearestHorse(maxDistance = 0) {
    const horse = game.exploration.horse;
    if (!horse) {
      return null;
    }
    if (horse.mounted) {
      return horse;
    }
    // Default to the mount's own reach so the Ride prompt agrees with the
    // R-mount gate across the per-mount follow tuning.
    const reach = maxDistance > 0 ? maxDistance : horse.mountDistance || 3.2;
    return player.position.distanceTo(horse.position) <= reach ? horse : null;
  }

  function toggleHorseMount() {
    if (player.stunTime > 0) return false;
    const horse = game.exploration.horse;
    if (!horse || game.mode !== "exploration" || game.state !== "playing") {
      return false;
    }
    if (game.exploration.sky?.air) {
      if (player.attacking || player.draw || player.rollTimer>0) return false;
      releaseGuard();
      player.queuedSkill = null;
      game.exploration.sky.board(horse);
      updateTalkPrompt();
      return true;
    }
    if (horse.vault || player.jump || player.attacking || player.rollTimer > 0 || localPlayerInSharedActivity()) return false;
    if (!horse.mounted && !nearestHorse()) return false;
    player.draw = null;
    player.queuedSkill = null;
    releaseGuard();
    horse.run = null;
    if (horse.mounted) {
      horse.mounted = false;
      // Wider step-off clears the larger mount bodies.
      const dismount = rightFromYaw(player.yaw, tmpVec).multiplyScalar(1.85);
      player.position.copy(horse.position).add(dismount);
      constrainExplorationPlayer();
      player.velocity.multiplyScalar(0.25);
      player.group.visible = true;
      startVault(horse, player.group.position, player.position, false, quietMotion.checked);
      playSfx("dismount");
      showBanner("Dismounted");
      return true;
    }
    horse.firstRide=false;
    startVault(horse, player.group.position, horse.group.position, true, quietMotion.checked);
    playSfx("mount");
    horse.mounted = true;
    horse.yaw = player.yaw;
    player.attacking = false;
    player.blockHeld = false;
    player.blocking = false;
    player.position.copy(horse.position);
    player.velocity.multiplyScalar(0.2);
    showBanner(mounts[horse.mountId].airSpeed
      ? (padLabels ? "Hold " + padLabels.A : handheldMode ? "Hold Rise" : "Hold Space")+" to fly above the clouds"
      : "Mounted: " + activeMountDisplayName());
    return true;
  }

  function constrainHorsePosition(horse) {
    const local = explorationLocalPosition(horse.position, tmpVec);
    const distance = Math.hypot(local.x, local.z);
    const maxRadius = game.exploration.radius - 2.5;
    if (distance > maxRadius) {
      local.multiplyScalar(maxRadius / Math.max(0.001, distance));
      horse.position.x = game.exploration.origin.x + local.x;
      horse.position.z = game.exploration.origin.z + local.z;
      horse.velocity.multiplyScalar(0.25);
    }
    for (const lake of game.exploration.lakes) {
      const dx = horse.position.x - lake.x;
      const dz = horse.position.z - lake.z;
      const rx = lake.rx + 1.25;
      const rz = lake.rz + 1.25;
      if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) < 1) {
        const angle = Math.atan2(dz / rz, dx / rx);
        horse.position.x = lake.x + Math.cos(angle) * rx;
        horse.position.z = lake.z + Math.sin(angle) * rz;
        horse.velocity.multiplyScalar(0.25);
      }
    }
    resolveExplorationPosition(horse.position, horse.velocity, 0.95);
  }

  function updateHorseAnimation(horse, dt) {
    const forward = -horse.velocity.x * Math.sin(horse.yaw) - horse.velocity.z * Math.cos(horse.yaw);
    const rise = advanceMount(horse, horse.velocity.length(), dt, horse.yaw, forward < -.1 ? -1 : 1, horse.mounted && player.jump);
    const air=game.exploration.sky?.air;
    if (air && !quietMotion.checked && !air.foot) {
      const climb=air.y>air.floor+.1 && air.y<ceiling ? air.vy : 0;
      horse.motion.pitch=lerp(horse.motion.pitch || 0,clamp(climb*.014,-.21,.21),1-Math.exp(-7*dt));
      horse.group.rotation.x+=horse.motion.pitch;
    }
    horse.group.position.set(
      horse.position.x,
      (air?.y ?? explorationGroundWorldY(horse.position.x, horse.position.z)) + rise,
      horse.position.z
    );
  }

  function updateHorse(dt) {
    if (currentCave()) return;
    const horse = game.exploration.horse;
    if (!horse) {
      return;
    }
    if (horse.mounted) {
      horse.velocity.copy(player.velocity);
      horse.position.copy(player.position);
      updateHorseAnimation(horse, dt);
      player.group.position.y = horse.group.position.y + horse.seatHeight;
      advanceVault(horse, player.group.position, dt);
      return;
    }

    if (game.exploration.sky?.air?.foot) {
      updateHorseAnimation(horse, dt);
      return;
    }
    const toPlayer = tmpVec.copy(player.position).sub(horse.position);
    const distance = Math.max(0.001, Math.hypot(toPlayer.x, toPlayer.z));
    toPlayer.y = 0;
    toPlayer.multiplyScalar(1 / distance);
    const hasTack = horse.tackId === ROADWARDEN_TACK_ID;
    // The entity fields already encode tack and per-mount follow tuning.
    const followDistance = horse.followDistance;
    const minFollowDistance = horse.minFollowDistance;
    const catchUpTeleportDistance = hasTack ? 38 : 32;
    const yawEase = 1 - Math.pow(hasTack ? 0.0004 : 0.00008, dt);
    if (distance > catchUpTeleportDistance) {
      horse.position.copy(player.position).addScaledVector(toPlayer, -followDistance);
      horse.velocity.set(0, 0, 0);
    } else if (distance > followDistance) {
      const desiredSpeed = distance > 11 ? (hasTack ? 8.0 : 7.2) : (hasTack ? 5.9 : 5.4);
      horse.velocity.x = lerp(horse.velocity.x, toPlayer.x * desiredSpeed, 1 - Math.pow(hasTack ? 0.01 : 0.012, dt));
      horse.velocity.z = lerp(horse.velocity.z, toPlayer.z * desiredSpeed, 1 - Math.pow(hasTack ? 0.01 : 0.012, dt));
      horse.yaw = lerpAngle(horse.yaw, yawFromDirection(toPlayer), yawEase);
    } else if (distance < minFollowDistance) {
      const backoffSpeed = hasTack ? 1.55 : 1.8;
      horse.velocity.x = lerp(horse.velocity.x, -toPlayer.x * backoffSpeed, 1 - Math.pow(0.02, dt));
      horse.velocity.z = lerp(horse.velocity.z, -toPlayer.z * backoffSpeed, 1 - Math.pow(0.02, dt));
      horse.yaw = lerpAngle(horse.yaw, yawFromDirection(toPlayer), yawEase);
    } else {
      horse.velocity.x = lerp(horse.velocity.x, 0, 1 - Math.pow(0.0002, dt));
      horse.velocity.z = lerp(horse.velocity.z, 0, 1 - Math.pow(0.0002, dt));
    }
    horse.position.addScaledVector(horse.velocity, dt);
    horse.velocity.multiplyScalar(Math.pow(0.3, dt));
    constrainHorsePosition(horse);
    if (player.attacking || player.rollTimer > 0 || player.blocking) horse.vault = null;
    updateHorseAnimation(horse, dt);
    advanceVault(horse, player.group.position, dt);
  }

  function updateQuestProgress(id, amount) {
    const quest = getQuest(id);
    if (!quest || quest.state !== "active") {
      return;
    }
    quest.progress = Math.min(quest.target, quest.progress + amount);
    if (id === "skyDrake") {
      const trial = drakeTrials[quest.progress];
      quest.objective = trial.objective;
      if (trial.message) showBanner(trial.message, 3);
      if (quest.progress < quest.target) game.exploration.brood?.interrupt();
    }
    if (quest.progress >= quest.target) {
      quest.state = "ready";
      showBanner(quest.title + " complete");
      playSfx("quest", 1);
    }
    saveProgress();
    updateQuestLog();
    if (questDialog.hidden === false && game.dialogNpc && game.dialogNpc.questId === id) {
      refreshQuestDialog();
    }
  }

  function discoveredVillageCount() {
    const validVillageIds = new Set(game.exploration.villages.map(village => village.id));
    let count = 0;
    for (const id of game.exploration.discovered) {
      if (validVillageIds.has(id)) {
        count += 1;
      }
    }
    return count;
  }

  function allDiscoverableVillagesFound() {
    return game.exploration.villages.length > 0 && discoveredVillageCount() >= game.exploration.villages.length;
  }

  function reconcileVillageQuestProgress(quest, { silent = true } = {}) {
    if (!quest || quest.state === "done") {
      return false;
    }
    const discovered = discoveredVillageCount();
    const allVillagesFound = allDiscoverableVillagesFound();
    const nextProgress = Math.min(quest.target, discovered);
    const beforeState = quest.state;
    const beforeProgress = quest.progress;
    if (nextProgress > quest.progress) {
      quest.progress = nextProgress;
    }
    if (quest.state === "active" && (quest.progress >= quest.target || allVillagesFound)) {
      quest.progress = quest.target;
      quest.state = "ready";
      if (!silent) {
        showBanner(quest.title + " complete");
      }
    }
    return beforeState !== quest.state || beforeProgress !== quest.progress;
  }

  function reconcileQuestProgress(quest, options = {}) {
    if (!quest || quest.state === "done") {
      return false;
    }
    if (quest.id === "villages") {
      return reconcileVillageQuestProgress(quest, options);
    }
    return false;
  }

  function syncVillageQuestProgress({ silent = true, updateUi = false } = {}) {
    const quest = getQuest("villages");
    const changed = reconcileQuestProgress(quest, { silent });
    if (changed && updateUi) {
      updateQuestLog();
      updateQuestMarkers();
      if (questDialog.hidden === false && game.dialogNpc && game.dialogNpc.questId === "villages") {
        refreshQuestDialog();
      }
    }
    return changed;
  }

  function objectiveProgress(quest) {
    if (quest.id === "quickstep" && quest.state === "active") return game.exploration.duties?.marksCrossed || 0;
    return Math.min(quest.progress, quest.target);
  }

  function questProgressText(quest) {
    const count = objectiveProgress(quest) + "/" + quest.target;
    return quest.id === "skyDrake" ? count + " trials complete · " + quest.objective : quest.objective + " " + count;
  }

  function questPayout(quest) {
    return fieldXp(quest.rewardXp) + " XP · " + questPay + " crowns";
  }

  function updateQuestItems(dt) {
    for (const item of game.questItems) {
      if (item.collected) {
        if (item.oneShot) {
          item.visibleActive = false;
          item.group.visible = false;
          continue;
        }
        item.respawnTimer -= dt;
        if (item.respawnTimer <= 0) {
          item.collected = false;
          item.respawnTimer = 0;
        }
      }
      const quest = getQuest(item.questId);
      const egg = item.questId === "skyDrake";
      const active = !item.collected && quest?.state === "active" && (!egg || !quest.progress);
      if (!active) {
        item.visibleActive = false;
        item.group.visible = false;
        continue;
      }
      const dx = player.position.x - item.position.x;
      const dz = player.position.z - item.position.z;
      const distanceSq = dx * dx + dz * dz;
      item.visibleActive = true;
      item.group.visible = distanceSq < EXPLORATION_ITEM_VISIBLE_DISTANCE_SQ;
      if (distanceSq >= EXPLORATION_ITEM_VISIBLE_DISTANCE_SQ) {
        item.light.intensity = 0;
        continue;
      }
      const eligible = egg ? !isPlayerMounted() && !(player.jump?.rise > .05)
        : !item.requiresMounted || isPlayerMounted();
      animateRelic(item, sceneryTime, quietMotion.checked ? 0 : dt, distanceSq, eligible);
      const pickupRadius = item.pickupRadius || 1.25;
      if (distanceSq < pickupRadius * pickupRadius && eligible) {
        gathering.take(item, player.group);
        item.collected = true;
        item.respawnTimer = 22 + (item.bobSeed % 7);
        item.visibleActive = false;
        item.group.visible = false;
        spawnImpact(item.position, item.color || 0x9fffd1, 12, "boon");
        playSfx("gather", 1);
        awardExplorationXp(5);
        updateQuestProgress(item.questId, 1);
      }
    }
  }

  const TALK_RADIUS = 3.4;
  const TRACKED_TALK_RADIUS = 5;

  function inTalkingRange(npc) {
    const distance = awaitsPlayer(npc) ? TRACKED_TALK_RADIUS : TALK_RADIUS;
    return horizontalDistanceSq(player.position, npc.group.position) < distance ** 2;
  }

  function nearestNpc() {
    let nearest = null;
    let nearestDistanceSq = TALK_RADIUS ** 2;
    for (const npc of game.npcs) {
      const dx = player.position.x - npc.group.position.x;
      const dz = player.position.z - npc.group.position.z;
      const distanceSq = dx * dx + dz * dz;
      if (distanceSq < TRACKED_TALK_RADIUS ** 2 && awaitsPlayer(npc)) return npc;
      if (distanceSq < nearestDistanceSq) {
        nearest = npc;
        nearestDistanceSq = distanceSq;
      }
    }
    return nearest;
  }

  function nearestPotionBench(maxDistance = 2.8) {
    let nearest = null;
    let nearestDistanceSq = maxDistance * maxDistance;
    for (const bench of game.exploration.potionBenches) {
      const dx = player.position.x - bench.x;
      const dz = player.position.z - bench.z;
      const distanceSq = dx * dx + dz * dz;
      if (distanceSq < nearestDistanceSq) {
        nearest = bench;
        nearestDistanceSq = distanceSq;
      }
    }
    return nearest;
  }

  function tracksNpc(npc) {
    return route?.person === npc.name || (!!npc.questId && route?.questId === npc.questId);
  }

  function awaitsPlayer(npc) {
    if (route?.person === npc.name) return true;
    if (!npc.questId || npc.questId !== route?.questId) return false;
    const quest = getQuest(npc.questId);
    return quest?.state !== "active" || npc.questId === "crownringTrial";
  }

  function updateQuestMarkers() {
    for (const npc of game.npcs) {
      const quest = npc.questId && getQuest(npc.questId);
      const service = npcServiceType(npc);
      npc.questMarker.visible = tracksNpc(npc) || (!!quest && quest.state !== "done" && questPrerequisiteMet(quest))
        || (!!service && !serviceUnavailable(service));
    }
  }

  const doorHint = document.getElementById("doorHint");
  const roomKeys = new Set();
  const houses = createVisit({
    THREE, player, game, keys: roomKeys,
    art: { THREE, architecture, materials, makeBox, makeCylinder, makeSphere, makeCone },
    pose(dt,time,dx,dz) {
      poseHero(player,dt,time,dx,dz);
      updateCharacterGrips(player);
    },
    print: (room,view) => printScene(room,view,economyMode.checked),
    progress: () => progression.exploration,
    save: saveProgress, sound: playSfx, award: xp => awardExplorationXp(xp, false), leave: leaveInterior, select: chooseRoute
  });

  const valleyPosition = new THREE.Vector3();
  const moonwake = createMoonwake({
    keys: roomKeys, progress: () => progression.exploration.moonwake,
    print(sky,view,seat) {
      // Borrow the equipped hero for this draw only, as in house visits.
      const body=player.group, parent=body.parent, yaw=body.rotation.y;
      valleyPosition.copy(body.position);
      seat.add(body);
      try {
        body.position.set(0,0,0);
        body.rotation.y=0;
        poseRiderLegs(player,true,0,1);
        printScene(sky,view,economyMode.checked);
      } finally {
        parent.add(body);
        body.position.copy(valleyPosition);
        body.rotation.y=yaw;
        poseRiderLegs(player,false,0,1);
      }
    },
    save: saveProgress, leave: leaveInterior, tone: playTone,
    unlockWhale() {
      progression.exploration.activeMountId="starwhale";
      spawnHorseNearPlayer(false);
      constrainHorsePosition(game.exploration.horse);
      game.exploration.horse.firstRide=true;
      playSfx("quest");
    },
    reveal(index,time,aspect) {
      const garden = game.exploration.moonGarden;
      const view = garden.reveal(index,time,aspect);
      printScene(scene,view,economyMode.checked);
    },
    award(xp,crowns) {
      payCrowns(crowns);
      awardExplorationXp(xp,false);
    }
  });
  let visit = houses;
  function nearObservatory() {
    const {origin,moonGarden,windRun}=game.exploration;
    return moonGarden && !windRun && Math.hypot(player.position.x-origin.x-observatory.x,
      player.position.z-origin.z-observatory.z) <= 4.5;
  }

  function fieldBoon(trade) {
    return game.mode === "exploration" && !localPlayerInSharedActivity() && progression?.exploration.ledger.trade === trade;
  }

  const signs = signReader({
    game, player,
    stop() {
      clearAttackInput();
      handheldInput?.reset();
      player.blockHeld = player.blocking = false;
      player.velocity.set(0,0,0);
      talkPrompt.hidden = doorHint.hidden = true;
      playSfx("ui", .75);
    },
    resume() {
      updateTalkPrompt();
      if (game.state==="playing") requestGamePointerLock();
    },
    select(next) {
      chooseRoute(next);
      showBanner(next.label + " · Follow the gold trail", 2);
    }
  });

  function enterInterior(door) {
    if (!door || visit.active || isPlayerMounted() || localPlayerInSharedActivity()) return;
    if (player.attacking || player.rollTimer > 0 || player.hurtTimer > 0 || playerHasNearbyCombatThreat()) {
      showBanner("Clear the doorstep before entering", 1.5);
      return;
    }
    clearAttackInput();
    handheldInput?.reset();
    player.blockHeld = player.blocking = false;
    player.velocity.set(0,0,0);
    talkPrompt.hidden = doorHint.hidden = true;
    visit = door === observatory ? moonwake : houses;
    if (visit === houses) learnPlace(progression.exploration, "house-" + door.id);
    visit.open(door);
    playSfx("doorOpen");
    document.exitPointerLock?.();
    saveProgress();
  }

  function leaveInterior(lock = true) {
    if (!visit.active) return;
    visit.close();
    clearAttackInput();
    saveProgress();
    updateHud();
    updateQuestMap();
    updateTalkPrompt();
    playSfx("doorClose");
    if (lock && game.state==="playing") requestGamePointerLock();
  }

  function updateTalkPrompt() {
    doorHint.hidden = true;
    if (game.mode !== "exploration" || game.state !== "playing" || !questDialog.hidden || !benchDialog.hidden
        || chat.open || localPlayerInSharedActivity() || signs.active || visit.active) {
      talkPrompt.hidden = true;
      game.activeNpc = null;
      return;
    }
    const air=game.exploration.sky?.air;
    if (air) {
      game.activeNpc=null;
      setPromptText(talkKey, padLabels?.Y || "R");
      talkAction.textContent=air.foot ? "Ride" : "Dismount";
      talkTarget.textContent="";
      talkPrompt.hidden=!air.foot && !game.exploration.sky.sites.some(s=>s.plan===air.deck && (s.clear || s.plan.pack));
      return;
    }
    if ((handheldMode || padLabels) && game.exploration.horse?.firstRide && nearObservatory() && nearestHorse()) {
      game.activeNpc=null;
      setPromptText(talkKey, padLabels?.Y || "R");
      talkAction.textContent="Ride";
      talkTarget.textContent="Starwhale";
      talkPrompt.hidden=false;
      return;
    }
    const start=nearStart();
    if (start) {
      game.activeNpc=null;
      setPromptText(talkKey, padLabels?.X || "E");
      talkAction.textContent="Race";
      talkTarget.textContent=start.name+" · ★ "+start.gold+"s";
      talkPrompt.hidden=false;
      return;
    }
    const sign = signs.near();
    if (sign) {
      game.activeNpc = null;
      setPromptText(talkKey, padLabels?.X || "E");
      talkAction.textContent = "Read";
      talkTarget.textContent = "Road sign";
      talkPrompt.hidden = false;
      return;
    }
    if (isPlayerMounted()) {
      game.activeNpc = null;
      const delivery=game.exploration.wildQuests?.prompt(player.position);
      if (delivery && !game.exploration.windRun) {
        setPromptText(talkKey, padLabels?.X || "E");
        talkAction.textContent=delivery;
        talkTarget.textContent="";
        talkPrompt.hidden=false;
        return;
      }
      setPromptText(talkKey, padLabels?.Y || "R");
      talkAction.textContent = "Dismount";
      talkTarget.textContent = activeMountDisplayName();
      talkPrompt.hidden = false;
      return;
    }
    if (nearObservatory()) {
      game.activeNpc = null;
      setPromptText(talkKey, padLabels?.X || "E");
      talkAction.textContent = "Read stars";
      talkTarget.textContent = "Moonwake";
      talkPrompt.hidden = false;
      return;
    }
    const action = delveAction();
    if (action) {
      game.activeNpc = null;
      setPromptText(talkKey, padLabels?.X || "E");
      talkAction.textContent = action.action;
      talkTarget.textContent = action.label;
      talkPrompt.hidden = false;
      return;
    }
    const doors = game.exploration.doors;
    const door = atDoor(doors, player.position);
    if (door) {
      game.activeNpc = null;
      setPromptText(talkKey, padLabels?.X || "E");
      talkAction.textContent = "Enter";
      talkTarget.textContent = door.name;
      talkPrompt.hidden = false;
      return;
    }
    const nearPost = signs.near(9);
    if (nearPost && !nearestNpc() && !handheldMode &&
        (player.position.x-nearPost.x)*Math.sin(game.cameraYaw)+(player.position.z-nearPost.z)*Math.cos(game.cameraYaw)>0) {
      doorHint.textContent = "Road sign · Approach for directions";
      doorHint.hidden = false;
    }
    const ahead = atDoor(doors,player.position,3.2);
    if (ahead && !nearestNpc() && !handheldMode) {
      doorHint.textContent = ahead.name + " · Approach the door";
      doorHint.hidden = false;
    }
    const npc = nearestNpc();
    game.activeNpc = npc;
    if (npc) {
      setPromptText(talkKey, padLabels?.X || "E");
      const quest = npc.questId && getQuest(npc.questId);
      const prompt = npc.serviceType === "market" ? "Merchant"
        : quest?.state === "ready" ? "Claim reward"
        : quest?.state === "available" && questPrerequisiteMet(quest) ? "New quest"
        : quest?.state === "active" ? "Quest progress"
        : npcServiceType(npc) ? "Visit" : "Talk";
      if (talkAction.textContent !== prompt) talkAction.textContent = prompt;
      talkTarget.textContent = npc.name;
      talkPrompt.hidden = false;
      return;
    }
    const bench = nearestPotionBench();
    if (bench) {
      setPromptText(talkKey, padLabels?.X || "E");
      talkAction.textContent = "Brew";
      talkTarget.textContent = "Potion Bench";
      talkPrompt.hidden = false;
      return;
    }
    const task = game.exploration.wildQuests?.prompt(player.position);
    if (task && !game.exploration.windRun) {
      setPromptText(talkKey, padLabels?.X || "E");
      talkAction.textContent = task;
      talkTarget.textContent = "";
      talkPrompt.hidden = false;
      return;
    }
    const horse = nearestHorse();
    if (horse) {
      setPromptText(talkKey, padLabels?.Y || "R");
      talkAction.textContent = "Ride";
      talkTarget.textContent = activeMountDisplayName();
      talkPrompt.hidden = false;
      return;
    }
    talkPrompt.hidden = true;
  }

  // A conversation holds only the current view. Save named contacts, never
  // questions, screen state, coordinates or references to scene objects.
  let conversationPage = {};
  let questChoice = null;
  const conversation = createConversation(questDialog, {
    leave() {
      playSfx("uiBack", 1);
      if (questChoice) finishQuestChoice(false);
      else closeQuestDialog();
    },
    back() { playSfx("uiBack", 1); showConversationPage(); },
    move() { playSfx("uiMove", 1); },
    ask: askResident
  });

  function resident(name) {
    return game.npcs.find(npc => npc.name === name);
  }

  function rememberResident(name) {
    const contacts = progression.exploration.contacts;
    if (Object.hasOwn(villagerLeads, name) && !contacts.includes(name)) contacts.push(name);
  }

  function localOffer(npc) {
    const quest = getQuest(npc.questId);
    const serviceType = npcServiceType(npc);
    if ((!quest || quest.state === "done") && !serviceType) {
      return { supplies: "Brew remedies", mounts: "Visit stables", gear: "Kits & training", travel: "Get directions" }[specialty(npc.name)];
    }
    return offerFor({name: npc.name, serviceType}, quest, !questPrerequisiteMet(quest), quest && fieldXp(quest.rewardXp));
  }

  function stopForDialog() {
    clearAttackInput();
    handheldInput?.reset();
    player.blockHeld = false;
    player.blocking = false;
    player.velocity.x = player.velocity.z = 0;
    actionDock.hidden = true;
    talkPrompt.hidden = true;
    document.exitPointerLock?.();
  }

  function openNpcDialog(npc) {
    if (!npc || questChoice) return;
    game.dialogNpc = npc;
    game.dialogVoiceKey = "";
    playSfx("ui", 0.7);
    const offer = getQuest(npc.questId);
    if (offer) offer.heard = true;
    rememberResident(npc.name);
    saveProgress();
    paintSpeaker(npc);
    showConversationPage();
    stopForDialog();
  }

  function closeQuestDialog(restorePointer = true) {
    closeMarket(false);
    questChoice = null;
    dialogueVoice.stop();
    const wasOpen = !questDialog.hidden;
    conversation.hide();
    conversationPage = {};
    if (wasOpen && restorePointer && game.state === "playing" && !localPlayerInSharedActivity()) {
      updateCompass();
      requestGamePointerLock();
    }
    actionDock.hidden = false;
    game.dialogNpc = null;
    game.dialogVoiceKey = "";
    closeBenchDialog();
  }

  function restoreGameplayControlAfterActivityEntry() {
    clearAttackInput();
    handheldInput?.reset();
    player.blockHeld = false;
    player.blocking = false;
    const activeElement = document.activeElement;
    if (activeElement && activeElement !== document.body && typeof activeElement.blur === "function") {
      activeElement.blur();
    }
    if (game.state === "playing") {
      game.suppressControlLossUntil = performance.now() + 1500;
      requestGamePointerLock();
    }
  }

  function showConversationPage(page = "", notice = "") {
    conversationPage = { page, notice };
    refreshQuestDialog();
  }

  function askResident(query) {
    const npc = game.dialogNpc;
    if (!npc) return;
    const quest = getQuest(npc.questId);
    const serviceType = npcServiceType(npc);
    const locked = !questPrerequisiteMet(quest);
    const jobs = game.npcs.filter(other => other.questId).map(other => {
      const job = getQuest(other.questId);
      return {
        name: other.name, point: other.group.position, state: job.state, locked: !questPrerequisiteMet(job),
        surveyed: alreadySurveyed(job), progress: questProgressText(job),
        reminder: job.state === "active" ? questSpeech(job) : "",
        remaining: job.target - objectiveProgress(job),
        reward: questPayout(job) + " · " + (requests[job.id]?.[1] || job.reward)
      };
    });
    const current = jobs.find(job => job.name === npc.name);
    const employer = nextEmployer(npc.name, jobs, player.position);
    const response = respondToPlayerInput(query, {
      jobs, employer, employerState: jobs.find(job => job.name === employer)?.state,
      npcName: npc.name, role: villagerLeads[npc.name]?.role, biome: npc.biome,
      questId: quest?.id, questState: quest?.state || "generic", locked,
      questLine: quest && briefQuest(quest, locked), objective: quest?.objective,
      trial: quest?.id === "skyDrake" ? current?.reminder : "",
      reminder: current?.reminder, remaining: current?.remaining, reward: current?.reward,
      progress: current?.progress, surveyed: current?.surveyed, serviceType,
      serviceName: serviceType && serviceButtonLabel(serviceType, npc).replace(/^Enter /, ""),
      serviceBlocked: !!serviceType && serviceUnavailable(serviceType)
    });
    if (["travel", "fallback"].includes(response.matched) || response.matched.startsWith("lore:")) {
      const place = namedDestination(query, game.exploration);
      if (place) {
        const visited = place.id === "home" || game.exploration.discovered.has(place.id);
        response.place = place;
        response.text = place.label + " · " + travelHint(player.position, place.point)
          + (visited ? ". Already on your travel map." : ". Visit to unlock fast travel.");
      }
    }
    conversationPage = { page: "answer", query, response };
    refreshQuestDialog();
  }

  function followLead(next) {
    chooseRoute(next);
    closeQuestDialog();
    showBanner("Tracking · " + (waypoint?.label || next.label || next.person || "Valley herbs"), 1.35);
  }

  function objectiveRow(quest) {
    return { id: "objective", title: "Track " + quest.title, detail: questProgressText(quest),
      action: () => followLead({ questId: quest.id }) };
  }

  function trainerRow(name) {
    const npc = resident(name);
    if (!npc || npc !== game.dialogNpc) return personRow(name);
    const quest = getQuest(npc.questId);
    if (!quest || quest.state === "done") return null;
    if (quest.state === "active" && quest.id !== "crownringTrial") return objectiveRow(quest);
    return { id: "review", title: localOffer(npc), detail: "View quest · " + quest.title,
      action: () => showConversationPage() };
  }

  function personRow(name, direct = false) {
    const target = resident(name);
    if (!target || target === game.dialogNpc) return null;
    const job = getQuest(target.questId);
    if (!direct && job?.state === "active" && job.id !== "crownringTrial") return objectiveRow(job);
    const here = inTalkingRange(target);
    const title = here ? "Talk to " + name : direct || target.serviceType === "market" ? "Track " + name : localOffer(target);
    const detail = target.serviceType === "market" ? "Merchant · " + target.marketTown
      : here || direct ? localOffer(target) : "Track " + name;
    const place = !here && target.questId === "horse" ? " · East Meadow" : "";
    return {
      id: "person", title,
      detail: detail + place + " · " + travelHint(player.position, target.group.position),
      action: () => {
        if (inTalkingRange(target)) openNpcDialog(target);
        else followLead({ person: name });
      }
    };
  }

  function nearbyInteraction(npc) {
    const people = game.npcs.filter(other => other === npc || inTalkingRange(other));
    const bench = nearestPotionBench();
    if (bench && people.indexOf(npc) === people.length - 1) {
      return { title: "Use bench", action: () => {
        closeQuestDialog(false);
        openBenchDialog(bench);
      } };
    }
    if (people.length < 2) return null;
    const next = people[(people.indexOf(npc) + 1) % people.length];
    return { title: "Talk to " + next.name, action: () => openNpcDialog(next) };
  }

  function pin(label, point, kind, id = "mark") {
    return { id, title: "Mark " + label, detail: kind + " · " + travelHint(player.position, point),
      action: () => followLead({ point, label }) };
  }

  function directionsRows() {
    const world = game.exploration;
    const unvisited = entry => !world.discovered.has(entry.id);
    const lookout = nearestPlace(player.position, world.lookouts.filter(unvisited), mark => mark.point);
    const town = nearestPlace(player.position, world.villages.filter(unvisited));
    const bench = nearestPlace(player.position, world.potionBenches);
    return [
      lookout && pin(lookout.name, lookout.point, "Unlit beacon"),
      town && pin(villageDisplayName(town), town, "New settlement"),
      bench && pin("potion bench", bench, "Brew remedies", "bench"),
      pin("Homestead", world.spawn, "Return home")
    ].filter(Boolean);
  }

  function supplyRows(npc) {
    const room = storedPotions().length < unlockedPotionSlotCount();
    const needsHealing = player.health < player.maxHealth;
    const rows = POTION_BENCH_RECIPES.map(recipe => {
      const missing = recipe.herbCost - herbCount();
      const cost = recipe.herbCost + " herbs · " + recipe.note;
      if (missing > 0) {
        const available = game.exploration.herbNodes.some(node => !node.collected);
        return {
          id: "forage", title: "Find " + missing + " more " + (missing > 1 ? "herbs" : "herb"),
          detail: available ? recipe.name + " · " + cost : "Waiting for herbs to regrow",
          disabled: !available,
          action: () => followLead({ forage: recipe.herbCost, remaining: missing, returnTo: npc.name })
        };
      }
      return {
        id: "brew", title: (room ? "Store " : "Drink ") + recipe.name,
        detail: cost, disabled: !room && !needsHealing,
        action: () => showConversationPage("supplies", brewPotion(recipe).message)
      };
    });
    const bench = directionsRows().find(row => row.id === "bench");
    if (bench) rows.push(bench);
    return rows;
  }

  function stableRows() {
    const owned = ownedMountIds();
    const rows = [];
    for (const id of mountIds) {
      const {name,giver}=mounts[id];
      if (owned.includes(id)) {
        rows.push({ id: "mount", title: "Call " + name, detail: mountQuality(id,hasRoadwardenTack()),
          action: () => {
            if (!ownedMountIds().includes(id)) return;
            progression.exploration.activeMountId = id;
            spawnHorseNearPlayer(false);
            saveProgress();
            sendOnlineMessage({ kind: "state", state: serializePlayerState() });
            playSfx("quest", 0.8);
            closeQuestDialog();
            showBanner(name + " is ready to ride");
          } });
      } else if (id==="starwhale") {
        rows.push({ id:"moonwake", title:"Earn the Starwhale",
          detail:"Moonwake Observatory · Score 20/20 in one flight · Best "+progression.exploration.moonwake.record+"/20",
          action:()=>{
            closeQuestDialog();
            const {origin}=game.exploration;
            followRoad({...observatory,point:{x:origin.x+observatory.x,z:origin.z+observatory.z}});
          }
        });
      } else if (id==="stag") {
        const wild=game.exploration.wildQuests;
        const trail=wild?.trail;
        if (trail) rows.push({
          id:"trackStag", title:"Earn the Silver Stag",
          detail:"Trail "+(stagTrails.findIndex(t=>t.id===trail.id)+1)+"/3 · "+trail.giver+" · Follow on foot",
          action:()=>{
            const next=wild.startTrail();
            if (!next) return;
            closeQuestDialog();
            chooseRoute({questId:next.id});
            showBanner(next.title+" · Stand still by each print",4);
          }
        });
      } else rows.push(trainerRow(giver));
    }
    if (owned.length && !currentMountTackId()) rows.push(trainerRow("Quartermaster Pell"));
    return rows.filter(Boolean);
  }

  function outfitterRows() {
    const key = characterKey(player.character);
    const rows = availableEquipmentForCharacter(key).filter(id => id !== equippedWeapon(key)).map(id => ({
      id: "equip", title: "Equip " + equipmentDefs[id].name, detail: equipmentDefs[id].summary,
      action: () => {
        if (equipKit(key, id)) showConversationPage("gear", "Equipped " + equipmentDefs[id].name + ".");
      }
    }));
    const sources = ["crownringTrial", "briarStalkers", "raiders", "cityWrits"];
    for (const id of sources) {
      const quest = getQuest(id);
      if (!quest || quest.state === "done") continue;
      rows.push(trainerRow(quest.giver));
    }
    return rows.filter(Boolean).slice(0, 4);
  }

  function tradeRow(npc) {
    const trade = specialty(npc.name);
    const labels = {
      travel: ["Mark a destination", "Beacons, settlements & benches"],
      supplies: ["Brew remedies", herbCount() + "/" + HERB_POUCH_CAP + " valley herbs"],
      mounts: ["Visit the stables", ownedMountIds().length ? "Call or change mounts" : "Find a mount"],
      gear: ["Kits & training", equipmentDefs[equippedWeapon()].name]
    };
    const [title, detail] = labels[trade];
    return { id: trade, title, detail, action: () => showConversationPage(trade) };
  }

  function questionRows(npc, quest, service) {
    const topics = suggestedTopicsFor({
      npcName: npc.name, questId: quest?.id, questState: quest?.state,
      locked: !questPrerequisiteMet(quest), serviceType: service
    });
    return topics.map(({ query }) => ({ id: "ask", title: query, action: () => askResident(query) }));
  }

  function conversationOptions(npc, quest, service) {
    const { page, response, notice } = conversationPage;
    const profile = villagerLeads[npc.name];
    const leads = () => profile.leads.map(name => personRow(name)).filter(Boolean);
    const ask = { id: "ask", title: "Ask a question…", action: () => showConversationPage("ask") };
    switch (page) {
      case "travel":
        return { heading: "Set your compass", line: "Light a beacon or enter a settlement to unlock a fast travel stop.", rows: directionsRows() };
      case "supplies": {
        const slots = unlockedPotionSlotCount();
        const space = storedPotions().length < slots;
        const line = space ? "Choose a potion to keep in your pouch."
          : player.health < player.maxHealth ? "No free slot. Drink the brew here."
          : slots ? "Your pouch and health are full." : "Your first potion slot opens at level " + potionSlotUnlockLevel(0) + ". You can drink here when hurt.";
        return { heading: "Remedies", line: notice || line, rows: supplyRows(npc),
          task: herbCount() + "/" + HERB_POUCH_CAP + " herbs", reward: storedPotions().length + "/" + slots + " slots filled · " + Math.ceil(player.health) + "/" + player.maxHealth + " HP" };
      }
      case "mounts":
        return { heading: "Stables", line: ownedMountIds().length ? "Choose a mount. I’ll bring it here." : "Find a trainer or follow three sets of hoofprints to earn the Silver Stag.",
          rows: stableRows() };
      case "gear":
        return { heading: "Kits & training", line: notice || "Switch kits here or track someone with an upgrade.",
          task: equipmentDefs[equippedWeapon()].name, reward: equipmentDefs[equippedWeapon()].summary, rows: outfitterRows() };
      case "ask":
        return { heading: "Ask " + npc.name, line: "Ask about a person, a place, a reward or a task.", rows: questionRows(npc, quest, service) };
      case "answer": {
        const rows = [];
        if (response.targetNpc) {
          const target = resident(response.targetNpc);
          const task = getQuest(target?.questId);
          if (task?.state === "active" && task.id !== "crownringTrial" && response.matched === "lead") {
            rows.push(objectiveRow(task));
          }
          rows.push(personRow(response.targetNpc, true));
        }
        if (response.matched === "lore:market") {
          for (const seller of merchantsByDistance(game.npcs, player.position)) rows.push(personRow(seller.name, true));
        }
        if (response.matched === "finished") {
          rows.push(personRow("Steward Bryn", true), personRow("Ilyas", true), personRow("Bellwater Scout", true));
        }
        if (response.matched === "person" && !response.targetNpc) {
          rows.push(personRow("Sister Edda", true), personRow("Edda Thorn", true));
        }
        if (response.matched === "mounts" && !response.targetNpc) {
          rows.push(specialty(npc.name) === "mounts" ? tradeRow(npc) : personRow("Rowan", true));
        }
        if (response.matched === "supplies") {
          const brewer = nearestPlace(player.position, game.npcs.filter(other => specialty(other.name) === "supplies"), other => other.group.position);
          if (specialty(npc.name) === "supplies") rows.push(tradeRow(npc));
          else if (brewer) rows.push(personRow(brewer.name, true));
          rows.push(directionsRows().find(row => row.id === "bench"));
        }
        if (response.place) rows.push(pin(response.place.label, response.place.point, "Set compass"));
        else if (response.matched === "travel") rows.push(...directionsRows().slice(0, 2));
        if (!rows.some(Boolean)) rows.push(tradeRow(npc), leads()[0]);
        rows.push(ask);
        return { heading: "Next step", line: response.text, query: "“" + conversationPage.query + "”", rows: rows.filter(Boolean) };
      }
      default:
        return { heading: "Local help", rows: [tradeRow(npc), ...leads(), ask] };
    }
  }

  // ---- Potion bench crafting dialog -----------------------------------------
  // Keyboard-first, same pattern as the quest dialog: E opens beside a bench,
  // W/S or arrows select, Enter or 1-2 brews, Esc/E closes. Brewing is pure
  // local progression (herbs and pouch are personal), so no online messages
  // are sent and nothing can dupe across clients.
  const POTION_BENCH_RECIPES = [
    { id: "field", name: "Field Potion", herbCost: 3, kind: "small", healAmount: 32, note: "+32 health" },
    { id: "full", name: "Full Recovery Potion", herbCost: 7, kind: "full", note: "fully restores health" }
  ];

  function benchOptionButtons() {
    return Array.from(benchOptions.querySelectorAll("button"));
  }

  function benchStatusSummary() {
    const inventory = storedPotions();
    const unlockedSlots = unlockedPotionSlotCount();
    const free = Math.max(0, unlockedSlots - inventory.length);
    return "Herbs " + herbCount() + "/" + HERB_POUCH_CAP + " - "
      + (unlockedSlots > 0 ? free + " free pouch slot" + (free === 1 ? "" : "s") : "no pouch slot unlocked yet")
      + (player.health < player.maxHealth ? " - you are wounded" : "");
  }

  function updateBenchSelection(index = 0) {
    const buttons = benchOptionButtons();
    if (!buttons.length) {
      game.benchOptionIndex = 0;
      return;
    }
    game.benchOptionIndex = ((index % buttons.length) + buttons.length) % buttons.length;
    buttons.forEach((button, i) => {
      button.classList.toggle("selected", i === game.benchOptionIndex);
    });
  }

  function moveBenchSelection(direction) {
    playSfx("uiMove", 1);
    updateBenchSelection(game.benchOptionIndex + direction);
  }

  function renderBenchDialog() {
    benchOptions.replaceChildren();
    const herbs = herbCount();
    POTION_BENCH_RECIPES.forEach((recipe, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bench-option";
      if (herbs < recipe.herbCost) {
        button.classList.add("short");
      }
      const key = document.createElement("span");
      key.className = "ask-chip-key";
      key.textContent = String(index + 1);
      const label = document.createElement("span");
      label.textContent = recipe.name + " (" + recipe.note + ")";
      const cost = document.createElement("span");
      cost.className = "bench-option-cost";
      cost.textContent = recipe.herbCost + " herbs";
      button.append(key, label, cost);
      button.addEventListener("click", () => brewBenchRecipe(recipe));
      benchOptions.appendChild(button);
    });
    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "bench-option";
    const closeLabel = document.createElement("span");
    closeLabel.textContent = "Step away";
    closeButton.append(closeLabel);
    closeButton.addEventListener("click", () => {
      playSfx("uiBack", 1);
      closeBenchDialog();
    });
    benchOptions.appendChild(closeButton);
    benchDialogStatus.textContent = benchStatusSummary();
    updateBenchSelection(game.benchOptionIndex);
  }

  function openBenchDialog(bench) {
    game.activeBench = bench;
    game.benchOptionIndex = 0;
    clearAttackInput();
    handheldInput?.reset();
    player.blockHeld = false;
    playSfx("ui", 0.7);
    renderBenchDialog();
    benchDialog.hidden = false;
    document.exitPointerLock?.();
    actionDock.hidden = true;
    talkPrompt.hidden = true;
  }

  function closeBenchDialog() {
    if (benchDialog.hidden) {
      return;
    }
    benchDialog.hidden = true;
    if (game.state === "playing") requestGamePointerLock();
    actionDock.hidden = false;
    game.activeBench = null;
    game.benchOptionIndex = 0;
  }

  function brewPotion(recipe) {
    const room = storedPotions().length < unlockedPotionSlotCount();
    const missing = recipe.herbCost - herbCount();
    if (missing > 0 || (!room && player.health >= player.maxHealth)) {
      playSfx("uiBack", 0.8);
      const message = missing > 0 ? "Need " + missing + " more " + (missing === 1 ? "herb." : "herbs.")
        : unlockedPotionSlotCount() ? "Your pouch and health are full."
        : "First slot at level " + potionSlotUnlockLevel(0) + ". Come back wounded to drink here.";
      return { ok: false, message };
    }
    const item = normalizePotionInventoryItem({ kind: recipe.kind, healAmount: recipe.healAmount });
    spendHerbs(recipe.herbCost);
    if (game.activeBench) game.activeBench.stir = 1;
    if (room) {
      storedPotions().push(item);
      playSfx("brew", 1);
    } else {
      applyStoredPotion(item);
    }
    saveProgress();
    updateHud();
    return { ok: true, message: (room ? "Stored " : "Drank ") + recipe.name + " · Spent " + recipe.herbCost + " herbs." };
  }

  function brewBenchRecipe(recipe) {
    const result = brewPotion(recipe);
    if (result.ok) renderBenchDialog();
    benchDialogStatus.textContent = result.message + " " + benchStatusSummary();
    return result.ok;
  }

  function activateSelectedBenchOption() {
    if (game.benchOptionIndex < POTION_BENCH_RECIPES.length) {
      brewBenchRecipe(POTION_BENCH_RECIPES[game.benchOptionIndex]);
      return;
    }
    playSfx("uiBack", 1);
    closeBenchDialog();
  }

  function handleBenchDialogKey(event) {
    if (benchDialog.hidden) {
      return false;
    }
    if (event.defaultPrevented) {
      // The bench-open listener consumed this same press; without this guard
      // the E that opens the dialog would immediately close it again.
      return true;
    }
    if (event.code.length === 6 && event.code.startsWith("Digit")) {
      const recipeIndex = Number(event.code.slice(5)) - 1;
      if (recipeIndex >= 0 && POTION_BENCH_RECIPES[recipeIndex]) {
        event.preventDefault();
        updateBenchSelection(recipeIndex);
        brewBenchRecipe(POTION_BENCH_RECIPES[recipeIndex]);
        return true;
      }
    }
    if (event.code === "ArrowDown" || event.code === "ArrowRight" || event.code === "KeyS") {
      event.preventDefault();
      moveBenchSelection(1);
      return true;
    }
    if (event.code === "ArrowUp" || event.code === "ArrowLeft" || event.code === "KeyW") {
      event.preventDefault();
      moveBenchSelection(-1);
      return true;
    }
    if (event.code === "Enter" || event.code === "NumpadEnter") {
      event.preventDefault();
      activateSelectedBenchOption();
      return true;
    }
    if (event.code === "Escape" || event.code === "KeyE") {
      event.preventDefault();
      playSfx("uiBack", 1);
      closeBenchDialog();
      return true;
    }
    return true;
  }

  function npcOffersCrownringService(npc) {
    return !!npc && npc.serviceType === "crownring";
  }

  function npcOffersDungeonService(npc) {
    return !!npc && npc.serviceType === "dungeon";
  }

  function npcServiceType(npc) {
    if (npc?.serviceType === "market") return "market";
    if (npc?.questId === "quickstep" && getQuest("quickstep")?.state === "done") return "drill";
    if (npcOffersCrownringService(npc)) {
      return "crownring";
    }
    if (npcOffersDungeonService(npc)) {
      return "dungeon";
    }
    return "";
  }

  function serviceUnavailable(serviceType) {
    if (serviceType === "crownring") {
      return arenaActivityActive();
    }
    if (serviceType === "dungeon" || serviceType === "market" || serviceType === "drill") return false;
    return true;
  }

  function serviceButtonLabel(serviceType, npc = game.dialogNpc) {
    if (serviceType === "market") return "Trade";
    if (serviceType === "drill") return "Run Quickstep again";
    if (serviceType === "dungeon") {
      return "Mark " + dungeonDefinition(npc.dungeonId).shortName;
    }
    return "Enter Crownring";
  }

  function activateCurrentNpcService() {
    const serviceType = npcServiceType(game.dialogNpc);
    if (serviceType === "drill") {
      closeQuestDialog();
      game.exploration.duties.practise();
      showBanner("Quickstep · Cross the gold mark to start", 2);
      return true;
    }
    if (serviceType === "market") return openMarket(game.dialogNpc);
    if (serviceType === "dungeon") {
      const def = dungeonDefinition(game.dialogNpc.dungeonId);
      followRoad(dungeonRecoveryPosition(def.id),def.name);
      closeQuestDialog();
      showBanner("Route · "+def.name,1.5);
      return true;
    }
    if (serviceType === "crownring") {
      return startCrownringArenaActivity();
    }
    return false;
  }

  function conversationHint() {
    return padLabels ? padLabels.A + "  Choose     ·     " + padLabels.B + "  Back" : conversationPage.page ? "Esc  Back" : "1–4  Choose     ·     Enter  Confirm     ·     Esc  Leave";
  }

  function refreshQuestDialog() {
    if (questChoice) return;
    const npc = game.dialogNpc;
    if (!npc) return;
    const quest = getQuest(npc.questId);
    const service = npcServiceType(npc);
    const blocked = !!service && serviceUnavailable(service);
    const job = !!quest && quest.state !== "done";
    const locked = !questPrerequisiteMet(quest);
    const { page, notice, response } = conversationPage;
    const profile = villagerLeads[npc.name];
    const view = conversationOptions(npc, quest, service);
    view.touch = handheldMode && !padLabels;
    view.name = npc.name;
    view.role = service === "market" ? "Merchant · " + npc.marketTown : profile.role;
    view.submenu = !!page;
    view.asking = page === "ask";
    view.hint = conversationHint();
    if (!page) {
      view.nearby = nearbyInteraction(npc);
      if (job || notice) {
        view.state = locked ? (service === "market" ? "Quest requires horse" : "Requires horse") : ({ available: "New quest", active: "In progress", ready: "Complete", done: "Claimed" })[quest.state];
        if (quest.state === "active") {
          const count = objectiveProgress(quest) + " / " + quest.target;
          view.state = quest.id === "skyDrake" ? "Trials " + count : count;
        }
        if (alreadySurveyed(quest)) view.state = "Already mapped";
        // Keep the hand-in recording playing while the receipt changes underneath it.
        view.line = (notice ? thanks[quest.id] : questSpeech(quest, locked)) || briefQuest(quest, locked);
        view.task = quest.state === "active" ? quest.objective : quest.title;
        view.xp = "+" + questPayout(quest);
        view.reward = requests[quest.id]?.[1] || quest.reward;
        if (notice) view.reward += " · " + notice;
        else if (quest.state === "active" && quest.id === "watchBells") {
          const post = game.exploration.duties.target(quest);
          if (post) view.task += " · " + post.name;
        }
      } else if (service === "dungeon") {
        const def = dungeonDefinition(npc.dungeonId);
        view.line = profile.greeting;
        const rank = game.exploration.delves.find(s => s.plan.id === def.id)?.rank || 0;
        view.task = def.name + (rank ? " · Rematch " + rank : "");
        view.xp = "+" + fieldXp(def.clearXp) + " XP · " + altarPay(def.tier,rank) + " crowns";
        view.reward = rank ? "Reinforcements guard the altar." : "Defeat the guardians and claim the altar.";
      } else if (service === "crownring") {
        view.line = blocked ? "Wait for the current activity to end." : trialInvitation;
        view.task = "Crownring";
        view.reward = "Personal best · Wave " + getCharacterProgress().bestWave;
      } else {
        view.line = profile.greeting;
      }
      if (service === "drill" && !notice) {
        view.task = "Quickstep · Four marks in twelve seconds";
        view.reward = "Personal best · " + progression.exploration.quickstepBest.toFixed(2) + " s";
      }
      if (blocked && !job && !notice) view.state = "Entry closed";
    }

    const taskAnswer = ["reward", "quest", "status", "role"].includes(response?.matched);
    const showJob = job && (!page || taskAnswer);
    questAcceptButton.hidden = !showJob || locked || quest.state !== "available";
    questClaimButton.hidden = !showJob || quest.state !== "ready";
    questTrackButton.hidden = !showJob || (!locked && (quest.state !== "active" || quest.id === "crownringTrial"));
    questTrackButton.textContent = locked ? "Find Rowan in East Meadow" : "Track objective";
    questServiceButton.hidden = !service || blocked || (!!page && response?.matched !== "service" && !taskAnswer);
    questServiceButton.textContent = service && (service === "crownring" && online.role
      ? serviceButtonLabel(service, npc).replace(/^Enter /, "Start ") + " for party"
      : serviceButtonLabel(service, npc));
    questServiceButton.classList.toggle("trade", service === "market");
    if (service === "market") questServiceButton.prepend(marketIcon("shop"));
    view.focus = service === "market" && !questServiceButton.hidden && (route?.person === npc.name || locked || response?.matched === "service")
      ? questServiceButton : [questClaimButton, questAcceptButton, questTrackButton, questServiceButton].find(button => !button.hidden);
    conversation.render(view);
    const voice = npc.name + "|" + view.line;
    if (game.dialogVoiceKey !== voice) {
      game.dialogVoiceKey = voice;
      dialogueVoice.speak(npc, view.line);
    }
  }

  function acceptCurrentQuest() {
    const npc = game.dialogNpc;
    const quest = npc && npc.questId ? getQuest(npc.questId) : null;
    if (!quest || quest.state !== "available") {
      return;
    }
    if (!questPrerequisiteMet(quest)) {
      showBanner(questPrerequisiteStatus(quest) || "Quest unavailable", 2.2);
      refreshQuestDialog();
      return;
    }
    quest.state = "active";
    reconcileQuestProgress(quest, { silent: true });
    // A pin to meet this giver has served its purpose. Accepting the offer
    // must never implicitly promote that pin into the selected quest.
    if (tracksNpc(npc)) resumeQuestRoute();
    playSfx(quest.state === "ready" ? "quest" : "ui", 0.9);
    promptQuestTracking(quest);
  }

  function promptQuestTracking(quest) {
    // Commit acquisition before prompting. Leaving or losing control keeps
    // the old selection and the new quest is still available in the journal.
    saveProgress();
    updateQuestLog();
    updateQuestMarkers();
    questChoice = quest;
    dialogueVoice.stop();
    const current = trackedQuest();
    const task = quest.state === "ready" ? "Ready to claim from " + quest.giver
      : quest.type === "wild" ? quest.body : questProgressText(quest);
    conversation.render({
      choice: true, role: "Quest added", name: quest.title, line: task,
      reward: "Switch in Field Journal → Quests",
      heading: "Set your compass",
      rows: [
        { id: "trackNew", title: "Track new quest", action: () => finishQuestChoice(true) },
        { id: "keepCurrent", title: current ? "Keep current quest" : waypoint ? "Keep current route" : "Track later",
          detail: current?.title || waypoint?.label, action: () => finishQuestChoice(false) }
      ]
    });
    stopForDialog();
  }

  function finishQuestChoice(trackNew) {
    const quest = questChoice;
    if (!quest) return;
    questChoice = null;
    if (trackNew && isAcquiredQuest(quest)) chooseRoute({ questId: quest.id });
    const current = trackedQuest();
    if (game.dialogNpc && (quest.state === "ready" || quest.id === "crownringTrial")) {
      showConversationPage();
    } else {
      closeQuestDialog();
      showBanner(current ? "Tracking · " + current.title : "In journal · " + quest.title, 1.6);
    }
  }

  function claimCurrentQuest() {
    const npc = game.dialogNpc;
    const quest = npc && npc.questId ? getQuest(npc.questId) : null;
    if (!quest || quest.state !== "ready") {
      return;
    }
    quest.state = "done";
    finishTracking(quest);
    payCrowns(questPay);
    const droppedPotion = grantQuestReward(quest);
    saveProgress();
    updateQuestLog();
    updateQuestMarkers();
    const tips = [];
    if (droppedPotion) tips.push("Pick up the potion beside you.");
    if (["horse", "skyDrake", "duneCourser"].includes(quest.id)) {
      tips.push(padLabels ? "Press " + padLabels.Y + " to mount." : handheldMode ? "Tap Ride to mount." : "Press R to mount.");
    }
    if (questGear[quest.id]) tips.push("Check Kits & training here.");
    showConversationPage("", tips.join(" ") || "Reward collected.");
    maybeCelebrateAllQuestsComplete();
  }

  function grantQuestReward(quest) {
    const lastDrop = game.potions.at(-1);
    const unlocks = grantRpgRewardForQuest(quest.id);
    if (quest.id === "herbs") {
      addProgressionBoon({ health: 12 });
      player.health = player.maxHealth;
    } else if (quest.id === "raiders") {
      addProgressionBoon({ guard: 8, mana: 8 });
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
    } else if (quest.id === "spiders") {
      addProgressionBoon({ health: 6 });
      player.health = player.maxHealth;
      game.potions.push(createHealthPotion(player.position.x + 1.2, player.position.z - 1.4, { kind: "small", healAmount: 28 }));
      trimPotionDrops();
    } else if (quest.id === "dragons") {
      addProgressionBoon({ mana: 10, guard: 6 });
      player.mana = player.maxMana;
      player.guard = player.maxGuard;
    } else if (quest.id === "wisps") {
      addProgressionBoon({ mana: 8, health: 5 });
      player.mana = player.maxMana;
      player.health = player.maxHealth;
    } else if (quest.id === "briarStalkers") {
      addProgressionBoon({ health: 4, guard: 5, mana: 5 });
      player.health = player.maxHealth;
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
      game.potions.push(createHealthPotion(player.position.x + 1.4, player.position.z - 1.0, { kind: "small", healAmount: 32 }));
      trimPotionDrops();
    } else if (quest.id === "bogRelics") {
      player.health = player.maxHealth;
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
      game.potions.push(createHealthPotion(player.position.x - 1.4, player.position.z - 1.2, { kind: "full" }));
      trimPotionDrops();
    } else if (quest.id === "horse") {
      progression.exploration.horseUnlocked = true;
      progression.exploration.activeMountId = "horse";
      spawnHorseNearPlayer();
    } else if (quest.id === "skyDrake") {
      progression.exploration.drakeUnlocked = true;
      progression.exploration.activeMountId = "drake";
      spawnHorseNearPlayer();
      unlocks.push("Skyhatched Drake");
      sendOnlineMessage({ kind: "state", state: serializePlayerState() });
    } else if (quest.id === "duneCourser") {
      progression.exploration.courserUnlocked = true;
      progression.exploration.activeMountId = "courser";
      spawnHorseNearPlayer();
      unlocks.push("Dune Courser");
      sendOnlineMessage({ kind: "state", state: serializePlayerState() });
    } else if (quest.id === ROADWARDEN_TACK_QUEST_ID) {
      progression.exploration.mountTackId = ROADWARDEN_TACK_ID;
      applyMountTackToHorse();
      unlocks.push(ROADWARDEN_TACK_NAME);
      sendOnlineMessage({ kind: "state", state: serializePlayerState() });
    } else if (quest.id === "villages") {
      addProgressionBoon({ potionCooldown: 4 });
      player.health = player.maxHealth;
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
      game.potions.push(createHealthPotion(player.position.x + 1.8, player.position.z + 1.2, { kind: "full" }));
      trimPotionDrops();
    } else if (quest.id === "watchBells" || quest.id === "quickstep") {
      const watch = quest.id === "watchBells";
      if (watch) {
        player.health = player.maxHealth;
        player.guard = player.maxGuard;
        player.mana = player.maxMana;
      }
      game.potions.push(createHealthPotion(player.position.x + 1.3, player.position.z - 1.2,
        watch ? { kind:"full" } : { kind:"small", healAmount:32 }));
      trimPotionDrops();
    } else if (quest.id === "cityWrits") {
      addProgressionBoon({ guard: 6, mana: 6 });
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
    } else if (quest.id === "citySanctuary") {
      addProgressionBoon({ health: 8 });
      player.health = player.maxHealth;
      game.potions.push(createHealthPotion(player.position.x - 1.2, player.position.z + 1.4, { kind: "small", healAmount: 34 }));
      trimPotionDrops();
    } else if (quest.id === "crownringTrial") {
      addProgressionBoon({ health: 5, guard: 5, mana: 5 });
      player.health = player.maxHealth;
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
      game.potions.push(createHealthPotion(player.position.x + 1.3, player.position.z + 1.1, { kind: "small", healAmount: 32 }));
      trimPotionDrops();
    }
    awardExplorationXp(quest.rewardXp);
    spawnImpact(player.position, 0xffd889, 24, "boon");
    showBanner(unlocks.length ? "Unlocked " + unlocks.join(" and ") : "Reward claimed");
    playSfx("quest", 1.15);
    updateHud();
    return game.potions.at(-1) !== lastDrop;
  }

  const compass = document.getElementById("compass");
  const compassArrow = document.getElementById("compassArrow");
  const compassText = document.getElementById("compassText");
  const printTime = document.getElementById("printTime");
  const travelList = document.getElementById("travelList");
  const journalHint = document.getElementById("journalHint");
  let route = null;
  let waypoint = null;

  function trackedQuest() {
    const quest = getQuest(progression.exploration.trackedQuest);
    return isAcquiredQuest(quest) ? quest : null;
  }

  function resumeQuestRoute() {
    const quest = trackedQuest();
    route = quest ? { questId: quest.id } : null;
  }

  function restoreTracking() {
    const save = progression.exploration;
    const previous = getQuest(save.trackedQuest);
    // Old saves could record an offer in the same slot as an accepted quest.
    save.trackedQuest = isAcquiredQuest(previous) ? previous.id : "";
    resumeQuestRoute();
    if (save.trackedPerson && resident(save.trackedPerson)) route = { person: save.trackedPerson };
    else if (!route && canTrackQuest(previous, questPrerequisiteMet)) route = { questId: previous.id };
    else if (!route && !save.guidanceSeen) route = { person: "Sella" };
  }

  function finishTracking(quest) {
    if (progression.exploration.trackedQuest === quest.id) progression.exploration.trackedQuest = "";
    if (route?.questId === quest.id || route?.person === quest.giver) resumeQuestRoute();
  }

  function chooseRoute(next) {
    const quest = getQuest(next?.questId);
    if (next?.questId && !canTrackQuest(quest, questPrerequisiteMet)) return;
    const save = progression.exploration;
    if (next) {
      if (isAcquiredQuest(quest)) save.trackedQuest = quest.id;
      else game.exploration.windRun = null;
      route = next;
    } else if (game.exploration.windRun) {
      // End the race without clearing the destination underneath it.
      game.exploration.windRun = null;
    } else {
      // Clearing a temporary destination returns to the selected quest.
      if (route?.questId && route.questId === save.trackedQuest) save.trackedQuest = "";
      resumeQuestRoute();
    }
    if (next?.person) rememberResident(next.person);
    // Only a chosen sign or directions count. Merely listing an option at a
    // signpost or in a conversation must not reveal all its destinations.
    if (next?.label && !next.house) {
      const world = game.exploration;
      const place = [...world.villages, ...world.lookouts].find(p => p.name === next.label);
      if (place) learnPlace(progression.exploration, place.id);
    }
    updateQuestMarkers();
    saveProgress();
    updateQuestLog();
    if (!handheldJournal.hidden && waypoint && next?.label !== "Map marker") {
      nearbyMap = preferNearbyMap();
    }
    refreshDestinations();
    playSfx("ui", 0.7);
  }

  function updateCompass() {
    const { windRun: run, wildQuests: wild } = game.exploration;
    const shared = localPlayerInSharedActivity();
    if (game.exploration.sky?.air) {
      const sky=game.exploration.sky, route=sky.route();
      compass.classList.remove("watching","racing");
      setUiHidden(compass,!route || game.state!=="playing");
      if (route) {
        const {angle}=bearingTo(sky.air,route.target,game.cameraYaw);
        compassArrow.style.transform="rotate("+angle+"rad)";
        const text=(handheldMode ? "" : route.name+" · ")+route.meters+" m";
        if (compassText.textContent!==text) compassText.textContent=text;
      }
      return;
    }
    // Reading a print is local to the player, independent of their chosen route.
    const reading = wild?.printSecondsLeft > 0 && !shared && !player.passage && canUpdateWildQuests();
    compass.classList.toggle("watching", reading);
    const duty = game.exploration.brood?.guide() || game.exploration.duties?.guide();
    const timing = !reading && !shared && !player.passage && duty?.fill != null && canUpdateWildQuests();
    compass.classList.toggle("racing", !!run || timing);
    if (reading) {
      const quest = wild.trail;
      const label = "Stand still · Print " + (quest.progress + 1) + "/" + quest.target;
      if (compassText.textContent !== label) {
        compassText.textContent = label;
        compass.style.setProperty("--print-color", questColor(quest.id).hex);
      }
      printTime.textContent = Math.max(.01, wild.printSecondsLeft).toFixed(2) + "s";
      compass.style.setProperty("--gust", (wild.stillness * 100).toFixed(1) + "%");
      setUiHidden(compass, false);
      return;
    }
    if (run) compass.style.setProperty("--gust", Math.ceil(run.boost/6*100)+"%");
    if (shared) {
      let nearest = null, queued = null;
      let near = Infinity;
      for (const enemy of game.enemies) {
        if (enemy.dead) continue;
        if (enemy.entryDelay > 0) {
          if (!queued || enemy.entryDelay < queued.entryDelay) queued = enemy;
          continue;
        }
        const dist = horizontalDistanceSq(player.position, enemy.position);
        if (dist < near) {
          nearest = enemy;
          near = dist;
        }
      }
      const target = nearest || queued;
      setUiHidden(compass, !target);
      if (target) {
        const { angle, distance } = bearingTo(player.position, target.position, game.cameraYaw);
        compassArrow.style.transform = "rotate(" + angle + "rad)";
        const text = nearest ? game.enemies.length + " left  ·  " + Math.round(distance) + " m"
          : "Next gate  ·  " + Math.ceil(queued.entryDelay) + " s";
        if (compassText.textContent !== text) compassText.textContent = text;
      }
      return;
    }
    const cave=currentCave();
    if (cave) {
      const {goal,label}=caveObjective(cave,player.position,caveGuardian(cave));
      const {angle}=bearingTo(player.position,goal,game.cameraYaw);
      setUiHidden(compass,game.state!=="playing");
      compassArrow.style.transform="rotate("+angle+"rad)";
      compassText.textContent=label;
      return;
    }
    const site = currentDelve();
    if (site && !run) {
      const loot = site.mask === 3 && !site.claimed;
      const objective = loot ? site.chest : !site.remaining && !site.paid ? site.altar : null;
      setUiHidden(compass,!objective || game.state !== "playing");
      if (objective) {
        const {angle,distance} = bearingTo(player.position,objective,game.cameraYaw);
        compassArrow.style.transform = "rotate("+angle+"rad)";
        compassText.textContent = (loot ? "Cache" : "Altar")+" · "+Math.round(distance)+" m";
      }
      return;
    }
    if (duty && canUpdateWildQuests()) {
      if (timing) {
        // Keep short reaction cues visible through discovery and XP banners.
        compass.style.setProperty("--gust", Math.round(duty.fill*100)+"%");
      }
      const { angle } = bearingTo(player.position,duty.mark.position,game.cameraYaw+(duty.back ? Math.PI : 0));
      compassArrow.style.transform = "rotate("+angle+"rad)";
      setUiHidden(compass,false);
      compassText.textContent = duty.label;
      return;
    }
    // Once the named person is in reach, the interaction prompt takes over.
    const npc = game.activeNpc;
    const offer = npc && route?.questId && getQuest(route.questId);
    const atPerson = npc && !run && (route?.person === npc.name ||
      (offer?.giver === npc.name && (offer.state === "ready" || offer.state === "available")));
    const visible = waypoint && !atPerson && game.state === "playing"
      && questDialog.hidden && benchDialog.hidden && completionScreen.hidden && !chat.open;
    setUiHidden(compass, !visible);
    if (!visible) return;
    const { city, arenaCity } = game.exploration;
    const trail = !run && route?.road && trailAhead(route.road,player.position);
    const next = run ? waypoint : gateWaypoint(player.position, trail?.aim || waypoint, [city, arenaCity]);
    const { angle, distance } = bearingTo(player.position, next, game.cameraYaw);
    compassArrow.style.transform = "rotate(" + angle + "rad)";
    const task = !run && route?.questId && wild?.hint(getQuest(route.questId));
    const label = task ? task + (distance > 3.5 ? " · " + Math.round(distance) + " m" : "")
      : run ? run.next+"/"+(run.trail.gates.length-1)+" · "+run.seconds.toFixed(1)+"s · "+Math.round(distance)+" m"
      : trail ? route.label+" · "+Math.round(trail.remaining)+" m by road"
      : next.label + " · " + Math.round(distance) + " m";
    if (compassText.textContent !== label) compassText.textContent = label;
  }

  function settlementRoutes() {
    const world = game.exploration;
    return [
      { id: "home", name: "Homestead", point: world.spawn, radius: 16 },
      ...windTrails.filter(t=>world.discovered.has(t.id))
        .map(t=>({id:t.id,name:t.name,point:explorationToWorld(t.x,t.z),radius:17,beacon:true})),
      ...world.lookouts.filter(mark => world.discovered.has(mark.id))
        .map(mark => ({ id: mark.id, name: mark.name, point: mark.point, radius: 10, beacon: true })),
      ...world.villages.filter(town => world.discovered.has(town.id))
        .map(town => ({ id: town.id, name: villageDisplayName(town), point: town, radius: town.radius }))
    ];
  }

  function currentSettlement(stops) {
    return stops.find(stop => stop.point.id ? inSettlement(player.position, stop.point)
      : horizontalDistanceSq(player.position, stop.point) < stop.radius ** 2);
  }

  function travelBlocker(current) {
    if (game.exploration.sky?.air) return "Return to the valley to travel.";
    return travelRestriction({
      online: !!online.role, inActivity: localPlayerInSharedActivity(), mounted: isPlayerMounted(),
      fighting: playerHasNearbyCombatThreat() || playerHasActiveCombatIntent() || player.hurtTimer > 0
        || (player.health < player.maxHealth && player.combatRegenDelay > 0) || game.fireballs.some(f => horizontalDistanceSq(f.group.position, player.position) < 400),
      atTown: !!current
    });
  }

  // Arrive on a clear stretch of the approach, facing the settlement.
  // This also keeps a respawn away from the well or the central monument.
  function townArrival(town) {
    let dx, dz;
    if (town.id === "crownford") {
      dx = 0;
      dz = -16;
    } else if (town.id === "crownring") {
      dx = -19;
      dz = -9.1;
    } else {
      const road = villageRoadStart(town);
      const angle = Math.atan2(road.z - town.localZ, road.x - town.localX);
      dx = 6 * Math.cos(angle);
      dz = 6 * Math.sin(angle);
    }
    return explorationToWorld(town.localX + dx, town.localZ + dz, new THREE.Vector3());
  }

  function travelTo(id) {
    if (handheldJournal.hidden || game.state !== "paused" || game.exploration.windRun) return;
    const stops = settlementRoutes();
    const current = currentSettlement(stops);
    const stop = stops.find(entry => entry.id === id);
    if (!stop || stop === current || travelBlocker(current)) return;
    const town = id !== "home" && !stop.beacon;
    game.exploration.windRun=null;
    player.position.copy(town ? townArrival(stop.point) : stop.point);
    player.velocity.set(0, 0, 0);
    constrainExplorationPlayer();
    parkHorseNear(player.position);
    const facing = town ? stop.point : game.exploration.origin;
    game.cameraYaw = id === "home" ? Math.PI + .36 : Math.atan2(player.position.x - facing.x, player.position.z - facing.z);
    game.cameraPitch = id === "home" ? HOME_PITCH : VALLEY_PITCH;
    player.yaw = game.cameraYaw;
    updateCamera(1);
    resumeSession();
    updateExplorationGoals();
    updateQuestMap();
    saveProgress();
    showBanner("Arrived at " + stop.name);
    playSfx("travel", 0.85);
  }

  const journalMap = document.getElementById("journalMap");
  const mapScale = document.getElementById("mapScale");
  const journalTabs = Array.from(document.querySelectorAll("#journalTabs [role=tab]"));
  let journalDirect = false;
  let nearbyMap = true;

  const gearBook = document.getElementById("journalGear");
  const atlasPanel = document.getElementById("atlas");
  let heroPage;
  journalTabs.forEach((tab, i) => {
    tab.setAttribute("aria-keyshortcuts", String(i + 1));
    tab.title = tab.textContent.trim() + " · " + (i + 1);
  });

  function turnPage(tab, focus = false) {
    if (!tab || tab.hidden) return;
    if (tab.id !== "placesTab") handheldJournal.classList.remove("map-focus");
    heroPage = tab.hasAttribute("data-hero-page") ? document.getElementById(tab.getAttribute("aria-controls")) : null;
    atlasPanel.hidden = !!heroPage;
    gearBook.hidden = !heroPage;
    for (const button of journalTabs) {
      const selected = tab === button;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
      document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
    }
    if (gearBook.contains(previewCanvas)) marketPreview.close();
    if (heroPage) showJournalGear();
    else drawAtlas();
    journalDetails.scrollTop = 0;
    if (focus) {
      playSfx("page",.72);
      tab.focus({preventScroll:true});
    }
  }

  function preferNearbyMap() {
    if (!waypoint || horizontalDistanceSq(player.position, waypoint) < 50**2) return true;
    const {origin, atlas} = game.exploration;
    if (route?.person && resident(route.person)?.serviceType === "market") return false;
    // A distant quest in fog gives a bearing, not a blank, zoomed-out map.
    return !route?.point && !atlas?.known(waypoint.x - origin.x, waypoint.z - origin.z);
  }

  function drawAtlas() {
    const world = game.exploration;
    if (handheldJournal.hidden || atlasPanel.hidden || localPlayerInSharedActivity()) return;
    const contacts = progression.exploration.contacts.map(resident).filter(npc => npc && npc.serviceType !== "market")
      .map(npc => ({ name:npc.name, point:npc.group.position }));
    const allies = [...online.remotePlayers.values()].filter(p => p.playing && p.group).map(p => p.group.position);
    drawJournalMap(journalMap, {
      world, player:currentCave()?.entry || player.position, yaw:game.cameraYaw, waypoint, route, nearby:nearbyMap,
      allies, contacts, merchants:merchantsByDistance(game.npcs, player.position), stamps:progression.exploration.ledger.stamps
    });
    mapScale.textContent = nearbyMap ? "View valley" : "Zoom in";
    mapScale.setAttribute("aria-label", nearbyMap ? "Show the entire valley" : "Show the area around you");
    const charted = world.atlas.percent() || (world.atlas.count() ? "<1" : 0);
    document.getElementById("surveyReadout").textContent = nearbyMap ? "Nearby" : charted + "% charted";
  }

  document.querySelector("#merchantBook summary").prepend(marketIcon("shop"));
  const marketRoot = document.getElementById("valleyMarket");
  let tradingWith = null, tradeAvailability;
  const purseBalance = document.getElementById("purseBalance");
  const crownAmount = document.getElementById("crownAmount");
  const crownUnit = document.getElementById("crownUnit");
  let displayedCrowns;
  function updateCrownBalance() {
    const balance = progression.exploration.purse.balance;
    if (displayedCrowns === balance) return;
    displayedCrowns = balance;
    crownAmount.textContent = balance.toLocaleString("en-US");
    crownUnit.textContent = balance === 1 ? " crown" : " crowns";
    crownUnit.classList.toggle("compact", balance >= 10000);
    purseBalance.textContent = crownAmount.textContent + crownUnit.textContent;
  }

  const crownGain = document.getElementById("crownGain");
  let gainTimer;
  function announceCrowns(amount, label = "") {
    if (!amount) return;
    updateCrownBalance();
    crownGain.textContent = (label ? label + "  ·  " : "") + "+" + amount + (amount === 1 ? " crown" : " crowns");
    crownGain.hidden = false;
    clearTimeout(gainTimer);
    gainTimer = setTimeout(() => { crownGain.hidden = true; }, label ? 2900 : 1400);
    if (marketRoot.open) market.refresh(currentMarket());
  }

  function payCrowns(amount) {
    announceCrowns(credit(progression.exploration.purse,amount));
  }

  function shoppingContext() {
    return { character:player.character, level:getCharacterLevel(player.character), weapon:equippedWeapon(), apparel:getCharacterProgress().equipment.apparel,
      hasMount:ownedMountIds().length > 0, busy:kitChangeBlocked() };
  }

  function currentMarket(notice) {
    return marketState(progression.exploration.purse,shoppingContext(),notice);
  }

  const previewCanvas = document.createElement("canvas");
  const marketPreview = createMarketPreview({
    renderer, canvas:previewCanvas,
    makeWeapon:buildWeaponModel,
    makeHero() {
      const group = new THREE.Group();
      const {motion} = sculptHero(group,player.character,null,{materials,cachedPrimitiveGeometry,makeCylinder,makeBox});
      return {group,motion};
    },
    makeMount: () => buildMountModel(currentMountId(),currentMountTackId()),
    look() {
      const {skin,coat,armor} = progression.exploration.purse;
      return {character:player.character,mountId:currentMountId(),skin,coat,armor,apparel:getCharacterProgress().equipment.apparel};
    }
  });
  function canTradeWith(npc) {
    return game.state === "playing" && game.mode === "exploration" && player.health > 0
      && questDialog.open && !questChoice && npc?.serviceType === "market"
      && npc === game.dialogNpc && game.npcs.includes(npc) && !localPlayerInSharedActivity() && inTalkingRange(npc);
  }

  function openMarket(npc) {
    if (marketRoot.open || !canTradeWith(npc)) return false;
    tradingWith = npc;
    tradeAvailability = gearAvailability();
    dialogueVoice.stop();
    playSfx("ui", .8);
    market.open(currentMarket(), npc.name);
    return true;
  }

  function closeMarket(restoreFocus = true) {
    tradingWith = null;
    if (!marketRoot.open) return;
    market.close();
    marketPreview.close();
    if (restoreFocus && questDialog.open) questServiceButton.focus({preventScroll:true});
  }

  function applyStyle(item, purse) {
    if (item.category === "Outfits") {
      player.motion.wearSkin(purse.skin);
    } else {
      const horse = game.exploration.horse;
      if (horse) {
        horse.dress(purse.coat,purse.armor);
        horse.coatId = purse.coat;
        horse.armorId = purse.armor;
      }
    }
  }

  const market = createMarketView({
    root:marketRoot, preview:previewCanvas, select:marketPreview.select, close:closeMarket,
    trade(id) {
      if (!marketRoot.open || !canTradeWith(tradingWith)) return;
      const purse = progression.exploration.purse;
      const item = tradeItem(purse,id,shoppingContext());
      if (!item) return market.refresh(currentMarket());
      if (item.category === "Kits") {
        grantEquipmentToCharacter(player.character,id);
        applyProgressionStats();
        refreshLocalWeaponModel();
      } else if (item.category === "Apparel") {
        for (const profile of Object.values(progression.characters)) {
          if (!profile.unlockedApparel.includes(id)) profile.unlockedApparel.push(id);
        }
        getCharacterProgress().equipment.apparel = id;
        applyProgressionStats();
      } else {
        applyStyle(item, purse);
      }
      saveProgress();
      playSfx(item.owned ? "equip" : "crowns",.98);
      sendOnlineMessage({kind:"state",state:serializePlayerState()});
      updateHud();
      market.refresh(currentMarket(item.owned ? "Equipped" : "Bought & equipped"));
    }
  });

  let journalAvailability, journalXp, journalEffectsKey, journalUpdateIn = 0;
  function gearAvailability() {
    return [getCharacterLevel(), kitChangeBlocked(), mountChangeReason(), player.health <= 0].join("|");
  }

  // Room combat continues behind the journal. Refresh counters in place.
  // Only a new level or a change to swap restrictions needs new controls.
  function updateRoomJournal(dt) {
    if (handheldJournal.hidden) return;
    journalUpdateIn -= dt;
    if (journalUpdateIn > 0) return;
    journalUpdateIn = .2;
    if (journalXp !== getCharacterProgress().xp) {
      updateJournalLevel();
      updatePotionInventoryUi();
    }
    if (!heroPage) return;
    updateJournalVitals(heroPage, player);
    if (heroPage.id === "buffsPage") {
      const active = activeCombatEffects();
      const key = JSON.stringify(active);
      if (journalEffectsKey !== key) updateJournalEffects(heroPage, active);
      journalEffectsKey = key;
    }
    if (journalAvailability !== gearAvailability()) {
      const focused = document.activeElement;
      const inside = heroPage.contains(focused);
      const open = heroPage.querySelector("#otherWeapons:not([hidden])");
      const skills = [...heroPage.querySelectorAll("details[open]")].map(entry => entry.dataset.skill);
      const buttons = "button, summary";
      const index = [...heroPage.querySelectorAll(buttons)].indexOf(focused);
      showJournalGear();
      if (open) heroPage.querySelector("[aria-controls=otherWeapons]")?.click();
      for (const skill of skills) heroPage.querySelector('[data-skill="' + skill + '"]').open = true;
      if (inside) {
        const target = heroPage.querySelectorAll(buttons)[index];
        (target && !target.disabled ? target : journalTabs.find(tab => tab.tabIndex === 0)).focus({preventScroll:true});
      }
    }
  }

  function showJournalGear() {
    if (handheldJournal.hidden || !heroPage) return;
    const root = heroPage;
    journalAvailability = gearAvailability();
    journalEffectsKey = null;
    const character = player.character;
    const equipped = equippedWeapon();
    const { equipment, unlockedApparel } = getCharacterProgress();
    const apparel = unlockedApparel.map(id => ({ id, ...apparelDefs[id], marketIcon:apparelDefs[id].price || apparelDefs[id].cloth ? id : "" }));
    const save = progression.exploration;
    const stock = currentMarket().items;
    const finery = stock.filter(item => ["Armor","Coats"].includes(item.category) && item.owned)
      .map(item => ({...item, marketIcon:item.category}));
    const outfits = stock.filter(item => item.category === "Outfits" && item.owned)
      .map(item => ({...item,marketIcon:item.price ? item.id : "Outfits"}));
    const companions = caverns.filter(plan => familiars[plan.id]).map(({id,name,level,boss}) => {
      const owned = !!selectedFamiliar(save,id);
      return {id,...familiars[id],owned,tracked:route?.label===name,
        detail:owned && id === "glowroot" ? mothClue(save.purse)
          : owned ? "Rescued · "+name : "Lv "+level+" · "+name+" · "+boss,
        disabled:!owned && (game.mode !== "exploration" || localPlayerInSharedActivity() || !!game.exploration.windRun)};
    });
    function redraw(id) {
      showJournalGear();
      const target = root.querySelector('[data-kit="' + id + '"]');
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:"nearest"});
    }
    const guide = helpClassGuide.find(c => c.character === character);
    const { abilities } = guide;
    const costs = abilities.flatMap(({id, touch}) => {
      const key = Object.keys(defaultCombatTuning).find(key => key.startsWith(id) && key.endsWith("Cost"));
      return key ? [{key, label:touch, unlock:abilityUnlockLevel(id)}] : [];
    });
    const level = getCharacterLevel(character);
    const kits = availableEquipmentForCharacter(character).map(id => {
      const {name, summary, detail, affix, upgrade} = equipmentDefs[id];
      const tuning = combatTuningFor(character, { weaponId:id });
      const bonus = upgrade ? (level < upgrade.level ? "Lv " + upgrade.level : "Trained") + " · " + upgrade.summary : "";
      const prices = costs.map(({key, label, unlock}) =>
        label + " " + tuning[key] + (unlock > level && !localGodModeEnabled() ? " (Lv " + unlock + ")" : "")).join(" · ");
      return { id, name, summary, affix, detail:[detail, prices && guide.resource + " costs · " + prices, bonus].filter(Boolean).join(" · ") };
    });
    const perks = getCharacterProgress().perks.map(id => {
      const {name, rank, next, savings} = perkAtLevel(id, level);
      const effects = costs.filter(({key}) => key in savings).map(({key, label}) => label + " −" + savings[key]);
      if (next) effects.push("Next rank at Lv " + next);
      return { name, rank, summary:effects.join(" · ") };
    });
    const owned = ownedMountIds();
    const stable = mountIds.map(id => {
      const { name, giver } = mounts[id];
      const charge = charges[id];
      const hint = id === "stag" ? "Follow all three Silver Stag trails on foot."
        : id === "starwhale" ? "Moonwake Observatory · Catch 20 stars in one flight."
        : "Complete " + giver + "’s mount quest.";
      return { id, name, color:charge.color, disabled:!owned.includes(id),
        summary:owned.includes(id) ? mountQuality(id,hasRoadwardenTack()) : hint,
        detail:charge.name + " · " + charge.detail };
    });
    const skills = guideSkills(guide, {level, unlocked:localGodModeEnabled(), tuning:combatTuningFor()}, handheldMode, padLabels);
    for (const skill of skills) if (skill.id === "potion") skill.cooldown = player.potionCooldownMax;
    const effects = activeEffectEntries();
    renderJournalGear(root, {
      guide, level, skills, finery, pad:!!padLabels,
      active:effects.filter(entry => entry.group === "active"),
      bonuses:effects.filter(entry => entry.group === "gear"),
      boons:effects.filter(entry => entry.group === "boon"),
      preview(id, category) {
        marketPreview.select({id:category === "Coats" ? save.purse.coat || "saddle" : id, category});
        return previewCanvas;
      },
      go(page, target) {
        turnPage(document.getElementById(page + "Tab"), true);
        if (!target) return;
        const skill = heroPage.querySelector('[data-skill="' + target + '"]');
        if (skill) skill.open = true;
        const focus = skill?.querySelector("summary") || heroPage.querySelector('[data-kit="' + (save.purse.skin || "plain") + '"]');
        focus?.focus({ preventScroll:true });
        focus?.scrollIntoView({block:"nearest"});
      },
      stable, activeMount:owned.length ? currentMountId() : "", mountBlocked:mountChangeReason(),
      chooseMount(id) { if (selectMount(id)) redraw(id); },
      next:level < maxLevel ? nextUnlockText(character) : "",
      player, equipped, kits, perks,
      blocked:kitChangeBlocked() ? "Finish your move before changing gear." : "",
      apparel, worn: equipment.apparel,
      outfits, outfit:save.purse.skin || "plain",
      dress(id) {
        const item = equipOwnedStyle(save.purse, id, shoppingContext());
        if (!item) return;
        applyStyle(item, save.purse);
        saveProgress();
        playSfx("equip");
        sendOnlineMessage({kind:"state",state:serializePlayerState()});
        redraw(id);
      },
      companions, companion:selectedFamiliar(save),
      call(id) {
        if (kitChangeBlocked() || player.health<=0) return;
        if (id !== "alone" && !selectedFamiliar(save,id)) {
          const plan = caverns.find(p=>p.id===id);
          if (!plan || companions.find(p=>p.id===id).disabled) return;
          if (route?.label===plan.name) chooseRoute(null);
          else followRoad({id,name:plan.name,point:dungeonRecoveryPosition(id)});
        } else {
          save.familiar = selectedFamiliar(save,id);
          saveProgress();
          playSfx("equip");
          sendOnlineMessage({kind:"state",state:serializePlayerState()});
        }
        redraw(id==="alone" ? companions.find(p=>p.owned).id : id);
      },
      equip(id) {
        if (!equipKit(character,id)) return;
        redraw(id);
      }
    });
    if (root.id === "gearPage") {
      root.querySelector(".gear-list").append(...journalNodes);
    }
  }

  function canEnterTrial() {
    return game.exploration.discovered.has("crownring") || getCharacterProgress().bestWave > 0 ||
      progression.exploration.contacts.some(name => resident(name)?.serviceType === "crownring");
  }

  function refreshDestinations() {
    if (handheldJournal.hidden) return;
    const world = game.exploration;
    const save = progression.exploration;
    const activity = localPlayerInSharedActivity();
    const running = world.windRun;
    setUiHidden(document.getElementById("mapInstruction"), !!running);
    handheldJournal.classList.toggle("in-activity", activity);
    for (const tab of journalTabs) tab.hidden = activity && !tab.hasAttribute("data-hero-page");
    const status = document.getElementById("journalActivity");
    status.hidden = !activity;
    if (activity) {
      const arena = localPlayerInArenaActivity();
      const title = document.createElement("strong");
      title.textContent = "Crownring · Wave " + Math.max(1, game.wave);
      status.replaceChildren(title);
      if (arena) {
        const ring = world.arenaActivity;
        const details = document.createElement("span");
        details.textContent = [trialReadout.textContent, ring.pot && ring.pot + " XP at stake"].filter(Boolean).join(" · ");
        status.append(details);
      }
      if (!heroPage) turnPage(document.getElementById("gearTab"));
      return;
    }
    const focused = document.activeElement;
    const focusKey = focused.dataset.entry;
    const parent = focused.parentElement;
    journalHint.textContent = running ? running.trail.name + " · " + running.seconds.toFixed(1) + " s · ★ " + running.trail.gold + " s"
      : route?.road ? route.label + " · " + Math.round(trailAhead(route.road,player.position).remaining) + " m by road"
      : waypoint ? waypoint.label + " · " + travelHint(player.position,waypoint) : "Select a destination or mark the map.";
    const clear = document.getElementById("clearRoute");
    clear.hidden = !route && !running;
    const tracking = route?.questId && route.questId === save.trackedQuest;
    clear.textContent = running ? "End race" : tracking ? "Untrack" : "Clear";
    drawAtlas();
    const merchants = merchantsByDistance(game.npcs, player.position);
    renderMerchants({ merchants, player:player.position, route, select:chooseRoute });
    const contacts = save.contacts.map(resident).filter(Boolean);
    const places = knownPlaces(world, save, windTrails, contacts);
    const stops = settlementRoutes();
    const current = currentSettlement(stops);
    const reason = running ? "End race to change route." : travelBlocker(current);
    document.getElementById("journalRegion").textContent = currentCave()?.plan.name || currentDelve()?.plan.name || current?.name || "Suncrest Vale";
    const trackedId = save.trackedQuest;
    const quests = knownQuests(game.quests, questPrerequisiteMet, trackedId);
    const completed = game.quests.filter(q => q.state === "done");
    const guide = !getQuest("villages")?.heard && !completed.length ? "Sella" : null;
    renderQuests({quests, completed, guide, route, trackedId, select:chooseRoute, xp:fieldXp});
    renderContacts({contacts, player:player.position, offer:npc => {
      if (npc.serviceType === "market") return "Merchant · " + npc.marketTown;
      const job = getQuest(npc.questId);
      return job && !job.heard ? villagerLeads[npc.name].role : localOffer(npc);
    }, route, select:chooseRoute});
    renderPlaces({world, places, save, player:player.position, route, select:chooseRoute, follow:followRoad,
      race:markStart, recovery:dungeonRecoveryPosition, sight:surveyRadius(), redraws:unlockedRedraws(world.discovered)});
    const trial = document.getElementById("travelTrial");
    trial.hidden = !!reason || !canEnterTrial();
    for (const group of document.querySelectorAll("#placesPage details:not(#travelBook)")) {
      group.querySelector("summary span").textContent = group.querySelectorAll("[data-entry]").length;
    }
    const travelBook = document.getElementById("travelBook");
    travelBook.hidden = stops.length === 1 && trial.hidden;
    travelBook.querySelector("summary span").textContent = reason ? "Unavailable" : current.name;
    trial.textContent = "Enter Crownring · Best " + getCharacterProgress().bestWave;
    document.getElementById("travelHint").textContent = reason;
    document.getElementById("travelHint").hidden = !reason;
    travelList.replaceChildren();
    if (!reason) for (const stop of stops) {
      if (stop === current) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary";
      button.textContent = stop.name;
      button.addEventListener("click", () => travelTo(stop.id));
      travelList.append(button);
    }
    for (const button of journalDetails.querySelectorAll("[data-entry]")) {
      button.disabled = !!running;
      if (focusKey && button.dataset.entry === focusKey && button.parentElement === parent) {
        button.focus({preventScroll:true});
        if (button.closest("#questEntries")) button.scrollIntoView({block:"nearest"});
      }
    }
  }

  function drawWaypoint(ctx, project, playerPoint, local) {
    const target = project(waypoint);
    const road = !game.exploration.windRun && route?.road;
    const trail = road && trailAhead(road, player.position);
    ctx.save();
    ctx.strokeStyle = "#ffdf88";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(playerPoint.x, playerPoint.y);
    if (road) {
      const { index, foot } = trail;
      ctx.setLineDash([]);
      const join=project(foot);
      ctx.lineTo(join.x,join.y);
      for (let i=index;i<road.length;i++) {
        const point=project(road[i]);
        ctx.lineTo(point.x,point.y);
      }
      ctx.strokeStyle="#492d19";
      ctx.lineWidth=3.7;
      ctx.stroke();
      ctx.lineWidth=2;
      ctx.strokeStyle="#ffda67";
    }
    ctx.lineTo(target.x, target.y);
    if (local) ctx.lineWidth = handheldMode ? 3.5 : 2.5;
    ctx.stroke();
    ctx.setLineDash([]);
    // Keep the next turn visible even when the destination is off the dial.
    if (local) {
      const { city, arenaCity } = game.exploration;
      const aim = trail?.aim || waypoint;
      const next = project(game.exploration.windRun ? waypoint : gateWaypoint(player.position, aim, [city, arenaCity]));
      const pin = compactBearing(playerPoint, next, minimap.mapRadius);
      ctx.translate(pin.x, pin.y);
      ctx.fillStyle = "#ffd561";
      ctx.strokeStyle = "#362009";
      ctx.lineWidth = 2.5;
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-6, -6, 12, 12);
      ctx.strokeRect(-6, -6, 12, 12);
      ctx.restore();
      return;
    }
    ctx.translate(target.x, target.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#20201d";
    ctx.fillRect(-4, -4, 8, 8);
    ctx.strokeRect(-4, -4, 8, 8);
    ctx.fillStyle = "#ffdf88";
    ctx.fillRect(-1.6, -1.6, 3.2, 3.2);
    ctx.restore();
  }

  function updateQuestLog() {
    questLogItems.replaceChildren();
    const quest = trackedQuest();
    questLog.hidden = game.mode !== "exploration" || !quest;
    if (!questLog.hidden) {
      const row = document.createElement("div");
      row.className = "quest-row";
      row.style.setProperty("--quest-color", questColor(quest.id).hex);
      const hint = questLocationHint(quest);
      row.textContent = quest.title + " · " + (quest.state === "ready" ? "Return to " + quest.giver
        : objectiveProgress(quest)
          + "/" + quest.target + (hint ? " · " + hint : ""));
      questLogItems.appendChild(row);
    }
    updateQuestMap();
  }

  function questColor(id) {
    const colors = {
      chimes: { hex: "#ffd889", fill: "rgba(255, 216, 137, .18)", stroke: "#ffd889" },
      lanterns: { hex: "#ffa766", fill: "rgba(255, 167, 102, .18)", stroke: "#ffa766" },
      stag: { hex: "#a6fff1", fill: "rgba(166, 255, 241, .18)", stroke: "#a6fff1" },
      stagBriar: { hex: "#ffce68", fill: "rgba(255, 206, 104, .18)", stroke: "#ffce68" },
      stagCrown: { hex: "#d5a6ff", fill: "rgba(213, 166, 255, .18)", stroke: "#d5a6ff" },
      herbs: { hex: "#9fffd1", fill: "rgba(159, 255, 209, 0.18)", stroke: "rgba(159, 255, 209, 0.78)" },
      horse: { hex: "#ffd889", fill: "rgba(255, 216, 137, 0.18)", stroke: "rgba(255, 216, 137, 0.78)" },
      raiders: { hex: "#ff9f5d", fill: "rgba(255, 159, 93, 0.16)", stroke: "rgba(255, 159, 93, 0.72)" },
      villages: { hex: "#f7df9a", fill: "rgba(247, 223, 154, 0.16)", stroke: "rgba(247, 223, 154, 0.72)" },
      spiders: { hex: "#d9a648", fill: "rgba(217, 166, 72, 0.17)", stroke: "rgba(217, 166, 72, 0.76)" },
      dragons: { hex: "#ff705c", fill: "rgba(255, 112, 92, 0.16)", stroke: "rgba(255, 112, 92, 0.76)" },
      wisps: { hex: "#8affd2", fill: "rgba(138, 255, 210, 0.17)", stroke: "rgba(138, 255, 210, 0.78)" },
      briarStalkers: { hex: "#b9d678", fill: "rgba(185, 214, 120, 0.17)", stroke: "rgba(185, 214, 120, 0.78)" },
      bogRelics: { hex: "#b9ffd5", fill: "rgba(185, 255, 213, 0.17)", stroke: "rgba(185, 255, 213, 0.78)" },
      skyDrake: { hex: "#7ad9c9", fill: "rgba(122, 217, 201, 0.17)", stroke: "rgba(122, 217, 201, 0.78)" },
      duneCourser: { hex: "#f2b56b", fill: "rgba(242, 181, 107, 0.17)", stroke: "rgba(242, 181, 107, 0.78)" },
      roadwardenTack: { hex: "#ffd889", fill: "rgba(255, 216, 137, 0.17)", stroke: "rgba(255, 216, 137, 0.8)" },
      cityWrits: { hex: "#f7df9a", fill: "rgba(247, 223, 154, 0.16)", stroke: "rgba(247, 223, 154, 0.76)" },
      citySanctuary: { hex: "#7ae8ff", fill: "rgba(122, 232, 255, 0.17)", stroke: "rgba(122, 232, 255, 0.78)" },
      crownringTrial: { hex: "#ffd889", fill: "rgba(255, 216, 137, 0.17)", stroke: "rgba(255, 216, 137, 0.8)" }
    };
    return colors[id] || { hex: "#7ae8ff", fill: "rgba(122, 232, 255, 0.17)", stroke: "rgba(122, 232, 255, 0.76)" };
  }

  function questLocationHint(quest) {
    if (quest.type==="wild" && !isStagTrail(quest.id)) return game.exploration.wildQuests?.hint(quest);
    if (isStagTrail(quest.id)) return quest.giver+" · On foot";
    if (quest.state === "ready") {
      return "return to " + quest.giver;
    }
    const hints = {
      herbs: "lake shores",
      horse: "meadow oats",
      raiders: "open wilds",
      villages: "",
      spiders: "desert",
      dragons: "mountains",
      wisps: "Mistfen",
      briarStalkers: "Briarfall Woods",
      bogRelics: "Mistfen pools",
      skyDrake: quest.objective,
      duneCourser: "Amber Dunes well-road",
      roadwardenTack: "road waymarks",
      watchBells: (game.exploration.duties?.target(quest)?.name || "Crownford") + " · Stand still on foot",
      quickstep: "Crownring yard · On foot · 12 s",
      cityWrits: "Crownford beacon",
      citySanctuary: "church district",
      crownringTrial: "Crownring"
    };
    return hints[quest.id] || "";
  }

  function questGiverPosition(quest) {
    const npc = game.npcs.find(candidate => candidate.questId === quest.id)
      || game.npcs.find(candidate => candidate.name === quest.giver);
    return npc ? { x: npc.group.position.x, z: npc.group.position.z } : null;
  }

  function aggregateQuestArea(positions, padding, minRadius, maxRadius) {
    if (!positions.length) {
      return null;
    }
    let x = 0;
    let z = 0;
    for (const position of positions) {
      x += position.x;
      z += position.z;
    }
    x /= positions.length;
    z /= positions.length;
    let radius = minRadius;
    for (const position of positions) {
      radius = Math.max(radius, Math.hypot(position.x - x, position.z - z) + padding);
    }
    return { x, z, radius: Math.min(radius, maxRadius) };
  }

  function questMapAreas(quest) {
    const color = questColor(quest.id);
    if (quest.type === "wild") {
      const point = game.exploration.wildQuests?.target(quest);
      return point ? [{ x: point.x, z: point.z, radius: 4, color }] : [];
    }
    if (quest.state === "ready") {
      const giver = questGiverPosition(quest);
      return giver ? [{ ...giver, radius: 10, color, ready: true }] : [];
    }
    if (quest.id === "skyDrake" && quest.state === "active") {
      if (!quest.progress) return game.questItems.filter(i => i.questId === quest.id && !i.collected)
        .map(item => ({x:item.position.x,z:item.position.z,radius:4,color}));
      if (quest.progress === 1) {
        const dragons = game.enemies.filter(e => !e.dead && wildDragon(e));
        if (dragons.length) return dragons.map(e => ({x:e.position.x,z:e.position.z,radius:6,color}));
      } else {
        const point = game.exploration.brood?.target();
        return point ? [{x:point.x,z:point.z,radius:3,color}] : [];
      }
    }
    if (quest.type === "city") {
      const mark = game.exploration.duties?.target(quest);
      return mark ? [{...mark.position,radius:2.6,color}] : [];
    }
    if (quest.id === "herbs") {
      return game.exploration.lakes.map(lake => ({
        x: lake.x,
        z: lake.z,
        rx: lake.rx + 14,
        rz: lake.rz + 14,
        color
      }));
    }
    if (quest.id === "horse") {
      const positions = game.questItems
        .filter(item => item.questId === "horse")
        .map(item => item.position);
      const area = aggregateQuestArea(positions, 4, 12, 38);
      return area ? [{ ...area, color }] : [];
    }
    if (quest.id === "raiders") {
      const positions = game.enemies
        .filter(enemy => !enemy.dead && (enemy.type === "barbarian" || enemy.type === "briarBeast"))
        .map(enemy => enemy.position);
      const area = aggregateQuestArea(positions, 40, 58, 150);
      return area ? [{ ...area, color }] : [{ x: game.exploration.origin.x, z: game.exploration.origin.z, radius: 130, color }];
    }
    if (quest.id === "villages") {
      return game.exploration.villages
        .filter(village => !game.exploration.discovered.has(village.id))
        .map(village => ({ x: village.x, z: village.z, radius: village.radius + 24, color }));
    }
    if (quest.id === "spiders" || quest.id === "dragons" || quest.id === "skyDrake" || quest.id === "duneCourser" || quest.id === "wisps" || quest.id === "briarStalkers") {
      const biomeId = quest.id === "spiders" || quest.id === "duneCourser" ? "desert" : quest.id === "dragons" || quest.id === "skyDrake" ? "mountain" : quest.id === "wisps" ? "swamp" : "briar";
      const biome = game.exploration.biomes.find(candidate => candidate.id === biomeId);
      return biome
        ? [{
          x: game.exploration.origin.x + biome.x,
          z: game.exploration.origin.z + biome.z,
          rx: biome.rx + 18,
          rz: biome.rz + 18,
          color
        }]
        : [];
    }
    if (quest.id === "bogRelics") {
      const positions = game.questItems
        .filter(item => item.questId === "bogRelics")
        .map(item => item.position);
      const area = aggregateQuestArea(positions, 22, 28, 58);
      return area ? [{ ...area, color }] : [];
    }
    if (quest.id === ROADWARDEN_TACK_QUEST_ID) {
      return game.questItems
        .filter(item => item.questId === ROADWARDEN_TACK_QUEST_ID && !item.collected)
        .map(item => ({ x: item.position.x, z: item.position.z, radius: 14, color }));
    }
    if (quest.id === "cityWrits" || quest.id === "citySanctuary") {
      if (quest.id === "cityWrits") {
        const positions = game.questItems
          .filter(item => item.questId === "cityWrits")
          .map(item => item.position);
        const area = aggregateQuestArea(positions, 18, 22, 48);
        return area ? [{ ...area, color }] : [];
      }
      if (game.exploration.city) {
        return [{
          x: game.exploration.city.x + 25,
          z: game.exploration.city.z - 3,
          radius: 20,
          color
        }];
      }
    }
    if (quest.id === "crownringTrial" && game.exploration.arenaCity) {
      return [{
        x: game.exploration.arenaCity.x,
        z: game.exploration.arenaCity.z,
        radius: game.exploration.arenaCity.radius + 12,
        color
      }];
    }
    return [];
  }

  function projectQuestMapPoint(worldX, worldZ, size, center, scale) {
    return {
      x: center + (worldX - game.exploration.origin.x) * scale,
      y: center + (worldZ - game.exploration.origin.z) * scale
    };
  }

  function drawQuestMapArea(ctx, area, size, center, scale) {
    const point = projectQuestMapPoint(area.x, area.z, size, center, scale);
    ctx.save();
    ctx.beginPath();
    if (area.rx && area.rz) {
      ctx.ellipse(point.x, point.y, Math.max(5, area.rx * scale), Math.max(5, area.rz * scale), 0, 0, TAU);
    } else {
      ctx.arc(point.x, point.y, Math.max(area.ready ? 4 : 7, area.radius * scale), 0, TAU);
    }
    ctx.fillStyle = area.color.fill;
    ctx.strokeStyle = area.color.stroke;
    ctx.lineWidth = area.ready ? 2.4 : 1.4;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Keep the roads and survey mask sharp without enlarging the rotating canvas.
  const atlasDpr = MINIMAP_DPR * (handheldMode ? 2 : 3);
  const minimapBase = { key: "", canvas: null };

  function minimapWorldKey() {
    return game.exploration.seed + ":" + game.exploration.biomes.length + ":" + game.exploration.roads.length + ":" + game.exploration.villages.length + ":" + (game.exploration.dungeonPois || []).length + ":" + game.exploration.discovered.size;
  }

  // Static world layer (terrain, lakes, roads, discovered settlements) cached
  // offscreen so the 0.16s refresh only blits and draws dynamic markers.
  function buildMinimapBaseLayer(size, center, mapRadius, scale, detail) {
    if (!minimapBase.canvas) {
      minimapBase.canvas = document.createElement("canvas");
      minimapBase.canvas.width = size * atlasDpr;
      minimapBase.canvas.height = size * atlasDpr;
    }
    const ctx = minimapBase.canvas.getContext("2d");
    const originX = game.exploration.origin.x;
    const originZ = game.exploration.origin.z;
    const localPoint = (localX, localZ) => ({ x: center + localX * scale, y: center + localZ * scale });
    // Draw the close view on a larger logical grid so settlement symbols
    // and strokes stay small enough to make out individual streets.
    size *= detail;
    center *= detail;
    mapRadius *= detail;
    scale *= detail;
    ctx.setTransform(atlasDpr / detail, 0, 0, atlasDpr / detail, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, mapRadius + 6, 0, TAU);
    ctx.clip();
    ctx.fillStyle = "#1d4141";
    ctx.fillRect(0, 0, size, size);
    const biomeFills = {
      desert: "#916844", mountain: "#456080", swamp: "#17615d", briar: "#2c6047"
    };
    const random = seededRandom("atlas");
    for (const biome of game.exploration.biomes) {
      const fill = biome.ink || biomeFills[biome.id];
      if (!fill) {
        continue;
      }
      const point = localPoint(biome.x, biome.z);
      ctx.beginPath();
      ctx.ellipse(point.x, point.y, Math.max(4, biome.rx * scale), Math.max(4, biome.rz * scale), biome.rotation || 0, 0, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Print small region symbols onto the cached layer, behind route pins.
      ctx.lineWidth = 0.95;
      ctx.strokeStyle = "#ffe0a984";
      const r = Math.max(biome.rx, biome.rz) * scale;
      for (let row = -r; row < r; row += 8) {
        for (let col = -r; col < r; col += 10) {
          const x = point.x + col + 3 * random(), y = point.y + row + 2 * random();
          ctx.beginPath();
          if (biome.id === "swamp") {
            ctx.moveTo(x - 3,y);
            ctx.lineTo(x + 1,y);
            ctx.moveTo(x,y + 2);
            ctx.lineTo(x + 2,y + 2);
          } else if (biome.id === "desert") {
            ctx.moveTo(x - 4,y + 1);
            ctx.quadraticCurveTo(x,y - 3,x + 2,y + 1);
          } else {
            const fir = biome.id === "briar";
            ctx.moveTo(x - (fir ? 2 : 3.5),y + 1);
            ctx.lineTo(x,y - 3);
            ctx.lineTo(x + (fir ? 2 : 3.5),y + 1);
            if (fir) {
              ctx.moveTo(x,y - 1);
              ctx.lineTo(x,y + 2);
            }
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    for (const lake of game.exploration.lakes) {
      const point = localPoint(lake.x - originX, lake.z - originZ);
      ctx.beginPath();
      ctx.ellipse(point.x, point.y, Math.max(2.4, lake.rx * scale), Math.max(2.4, lake.rz * scale), 0, 0, TAU);
      ctx.fillStyle = "rgba(88, 154, 196, 0.8)";
      ctx.fill();
    }
    drawRivers(ctx,scale,localPoint);
    for (const site of landmarks) {
      const {x,y}=localPoint(site.x,site.z);
      ctx.beginPath();
      ctx.moveTo(x,y-3.5);
      ctx.lineTo(x+3.5,y);
      ctx.lineTo(x,y+3.5);
      ctx.lineTo(x-3.5,y);
      ctx.closePath();
      ctx.fillStyle="#ffce69";
      ctx.fill();
      ctx.strokeStyle="#091b29";
      ctx.lineWidth=1;
      ctx.stroke();
    }
    ctx.lineCap = "round";
    for (const trail of [false, true]) {
      ctx.strokeStyle = trail ? "#edc681" : "#c6a781aa";
      ctx.lineWidth = trail ? 1.4 : 1.1;
      ctx.beginPath();
      for (const road of game.exploration.roads) {
        if (!!road.beacon !== trail) continue;
        const from = localPoint(road.fromX, road.fromZ);
        const to = localPoint(road.toX, road.toZ);
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
      }
      ctx.stroke();
    }
    for (const span of bridges) {
      const centre = localPoint(span.x,span.z);
      ctx.fillStyle="#ffda89";
      ctx.fillRect(centre.x-1.35,centre.y-2.05,2.7,4.1);
      ctx.fillStyle="#64432c";
      ctx.fillRect(centre.x-.54,centre.y-1.95,1.08,3.9);
    }
    for (const trail of windTrails) {
      const found=game.exploration.discovered.has(trail.id);
      ctx.strokeStyle="#ffe6a4";
      if (game.exploration.discovered.has(trail.chime.id)) {
        const p=localPoint(trail.chime.x,trail.chime.z);
        ctx.fillStyle="#ffe68f";
        ctx.fillRect(p.x-2,p.y-3,4,6);
      }
      for (const gate of [trail.gates[0],trail]) {
        const {x,y}=localPoint(gate.x,gate.z);
        ctx.beginPath();
        ctx.arc(x,y,gate===trail?4:2.7,0,TAU);
        ctx.fillStyle=found ? "#16785d" : "#302845";
        ctx.fill();
        ctx.lineWidth=1.25;
        ctx.stroke();
      }
    }
    for (const mark of beacons) {
      const point = localPoint(mark.x, mark.z);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = game.exploration.discovered.has(mark.id) ? "#73efd2" : "#19242a";
      ctx.strokeStyle = "#ffdb83";
      ctx.lineWidth = 1.3;
      ctx.fillRect(-3, -3, 6, 6);
      ctx.strokeRect(-3, -3, 6, 6);
      ctx.restore();
    }
    for (const village of game.exploration.villages) {
      if (!game.exploration.discovered.has(village.id)) {
        continue;
      }
      const point = localPoint(village.x - originX, village.z - originZ);
      const plan = settlement[village.id];
      if (plan?.rim) {
        ctx.save();
        ctx.strokeStyle = "#ffdc99";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const [x,z] of plan.rim) ctx.lineTo(point.x+x*scale, point.y+z*scale);
        ctx.stroke();
        ctx.restore();
      }
      if (village.id === "crownford") {
        ctx.fillStyle = "#f7df9a";
        ctx.strokeStyle = "rgba(5, 9, 10, 0.85)";
        ctx.lineWidth = 1;
        ctx.fillRect(point.x - 3.4, point.y - 3.4, 6.8, 6.8);
        ctx.strokeRect(point.x - 3.4, point.y - 3.4, 6.8, 6.8);
      } else if (village.id === "crownring") {
        ctx.strokeStyle = "#ffd889";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 3.6, 0, TAU);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(244, 239, 228, 0.9)";
        ctx.strokeStyle = "rgba(5, 9, 10, 0.85)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 2.6, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    }
    for (const poi of game.exploration.dungeonPois || []) {
      const point = localPoint(poi.localX, poi.localZ);
      ctx.fillStyle = poi.biome === "desert" ? "#f2c76a" : "#9fffd1";
      ctx.strokeStyle = "rgba(5, 9, 10, 0.85)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(point.x, point.y - 4.2);
      ctx.lineTo(point.x + 3.6, point.y);
      ctx.lineTo(point.x, point.y + 4.2);
      ctx.lineTo(point.x - 3.6, point.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(point.x, point.y + 0.7, 1.7, Math.PI, TAU);
      ctx.strokeStyle = "rgba(5, 9, 10, 0.72)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const home = localPoint(game.exploration.spawn.x - originX, game.exploration.spawn.z - originZ);
    ctx.fillStyle = "#9fffd1";
    ctx.strokeStyle = "rgba(5, 9, 10, 0.85)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(home.x, home.y - 4);
    ctx.lineTo(home.x + 3.2, home.y - 0.6);
    ctx.lineTo(home.x + 2, home.y - 0.6);
    ctx.lineTo(home.x + 2, home.y + 3);
    ctx.lineTo(home.x - 2, home.y + 3);
    ctx.lineTo(home.x - 2, home.y - 0.6);
    ctx.lineTo(home.x - 3.2, home.y - 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function surveyRadius() {
    return 3*Object.keys(progression.exploration.records).length + Math.round(sealReach(progression.exploration.ledger.stamps) * (fieldBoon("lookout") ? 1.75 : 1));
  }

  function updateQuestMap() {
    const visible = game.mode === "exploration"
      && (game.state === "playing" || game.state === "paused")
      && !!game.exploration.seed;
    minimapPanel.hidden = !visible || localPlayerInSharedActivity();
    const run=game.exploration.windRun;
    const gate=run?.trail.gates[run.next];
    waypoint = minimapPanel.hidden ? null : gate
      ? { ...explorationToWorld(gate.x,gate.z),label:run.trail.name }
      : waypointFor(route, player.position, game, questMapAreas);
    updateCompass();
    if (minimapPanel.hidden) return;
    const { ctx, size, center, mapRadius } = minimap;
    const scale = mapRadius / game.exploration.radius;
    const { atlas, origin } = game.exploration;
    const cave=currentCave();
    if (!cave && game.state==="playing" && game.exploration.surveyReady)
      atlas?.uncover(player.position.x-origin.x, player.position.z-origin.z, surveyRadius());
    const local = game.state === "playing";
    const compact = local && handheldMode;
    const detail = local && !compact ? 3 : 1;
    const worldKey = minimapWorldKey() + ":" + detail;
    if (minimapBase.key !== worldKey) {
      buildMinimapBaseLayer(size, center, mapRadius, scale, detail);
      minimapBase.key = worldKey;
    }
    ctx.setTransform(MINIMAP_DPR, 0, 0, MINIMAP_DPR, 0, 0);
    ctx.clearRect(0, 0, size, size);
    // Cache all world-aligned layers together, including the dungeon and allies.
    const site = local && currentDelve();
    minimapPanel.classList.toggle("inside-vault",!!site || !!cave);
    const zoom = local ? game.exploration.radius / (cave ? 42 : site ? 33 : compact ? 86 : 64) : 1;
    const focus = site ? site.bounds : local ? player.position : origin;
    const project = point => ({
      x:center+(point.x-focus.x)*scale*zoom,
      y:center+(point.z-focus.z)*scale*zoom
    });
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, mapRadius + 6, 0, TAU);
    ctx.clip();
    ctx.fillStyle="#102231";
    ctx.fillRect(0,0,size,size);
    ctx.save();
    ctx.translate(center,center);
    ctx.scale(zoom,zoom);
    ctx.translate(-center-(focus.x-origin.x)*scale,-center-(focus.z-origin.z)*scale);
    ctx.drawImage(minimapBase.canvas, 0, 0, size, size);
    const selected = trackedQuest();
    if (selected) {
      for (const area of questMapAreas(selected)) {
        drawQuestMapArea(ctx, area, size, center, scale);
      }
    }
    atlas?.cover(ctx,size,scale,atlasDpr);
    ctx.restore();
    if (cave) {
      drawCaveMap(ctx,cave,project,scale*zoom,game.enemies);
    } else if (site) {
      drawDelveMap(ctx,site,project,scale*zoom,game.enemies);
    } else if (local && atlas) {
      if (!compact && !game.exploration.sky?.air) drawFieldBuildings(ctx, game.exploration, focus, project, scale * zoom);
      // Nearby sprigs only, on surveyed ground. Quest greenfire is mint,
      // and ordinary potion herbs have a cream blossom with a gold heart.
      const sprig = (point, color) => {
        if (horizontalDistanceSq(point,focus) > 56*56 || !atlas.known(point.x-origin.x,point.z-origin.z)) return;
        const {x,y} = project(point);
        ctx.fillStyle = "#193327";
        ctx.beginPath();
        ctx.arc(x,y,3.6,0,TAU);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.fillRect(x-1,y-3,2,6);
        ctx.fillRect(x-3,y-1,6,2);
        ctx.fillStyle = "#efab38";
        ctx.fillRect(x-1,y-1,2,2);
      };
      for (const herb of game.exploration.herbNodes) if (!herb.collected) sprig(herb.position,"#fff6c7");
      for (const item of game.questItems) if (item.questId === "herbs" && item.visibleActive) sprig(item.position,"#66ffad");
      for (const sign of game.exploration.signs) {
        if (!atlas.known(sign.x-origin.x,sign.z-origin.z)) continue;
        const {x,y}=project(sign);
        ctx.fillStyle="#271808";
        ctx.fillRect(x-1.5,y-4,3,8);
        ctx.fillRect(x-3.5,y-4,7,4.5);
        ctx.fillStyle="#ffdb8d";
        ctx.fillRect(x-.55,y-3,1.1,6);
        ctx.fillRect(x-2.5,y-3,5,2.5);
      }
    }
    // Allies: one palette-tinted dot per connected remote player, clamped to
    // the map rim so distant teammates pin at the edge. Runs in the cheap
    // blit pass, so keep this to simple arcs.
    if (online.connected && online.remotePlayers.size > 0) {
      const rimDist = mapRadius - 4;
      for (const [remoteId, remote] of online.remotePlayers) {
        if (!remote.playing || !remote.group) {
          continue;
        }
        const point = project(remote.group.position);
        const dx = point.x - center;
        const dy = point.y - center;
        const dist = Math.hypot(dx, dy);
        if (dist > rimDist) {
          point.x = center + (dx / dist) * rimDist;
          point.y = center + (dy / dist) * rimDist;
        }
        ctx.beginPath();
        ctx.arc(point.x, point.y, compact ? 5 : 3.1, 0, TAU);
        ctx.fillStyle = "#" + remotePalette(remoteId).glow.toString(16).padStart(6, "0");
        ctx.strokeStyle = "rgba(5, 9, 10, 0.9)";
        ctx.lineWidth = 1.3;
        ctx.fill();
        ctx.stroke();
      }
    }
    const playerPoint = project(player.position);
    if (waypoint && !site && !cave) drawWaypoint(ctx, project, playerPoint, local);
    ctx.restore();
    const shops = [];
    if (local && !site && !cave && !game.exploration.sky?.air) {
      for (const npc of game.npcs) {
        if (npc.serviceType !== "market") continue;
        shops.push({ ...project(npc.group.position), tracked:route?.person === npc.name });
      }
    }
    minimap.refresh(playerPoint, game.cameraYaw, local, compact, shops);
  }

  function setupExplorationQuests() {
    game.quests.push(
      createQuest(
        "herbs",
        "Greenfire Remedies",
        "Mira",
        "Six glowing stems of greenfire from the lakeshore, please. Save the cream flowers for the potion bench.",
        "Gather lakeside greenfire",
        "+12 max HP and a full heal",
        "collect",
        6
      ),
      createQuest(
        "raiders",
        "Quiet the Road",
        "Torren",
        "I’ve got grain to move and no one willing to drive the carts. Clear eight roaming threats. Any kind counts.",
        "Defeat roaming threats",
        "A road kit for each class and +8 guard, magica, focus or vigor",
        "hunt",
        8
      ),
      createQuest(
        "villages",
        "Map the Hearths",
        "Sella",
        "My map needs three settlements. Villages and walled cities both count, even ones you’ve visited already.",
        "Visit different settlements",
        "Full restore, full recovery potion and up to 4s off the wizard’s Healing Draught cooldown",
        "discover",
        3,
        {
          rewardXp: 65,
          conversationTags: ["starter", "cartography", "settlements", "safe-roads"],
          dialogue: {
            available: "I need three settlements for my map. Tell me where you’ve been and we’ll start with those.",
            alreadyComplete: "You’ve visited three settlements already! Take the map and we can ink them in right here.",
            active: "Follow the chimney smoke into a village, or step through a city gate. One mark per settlement.",
            ready: "These marks are clean. Now the valley has names instead of rumors.",
            readyStatus: "Map ready",
            done: "Keep that map dry. Ink runs faster than a horse in the rain.",
            doneStatus: "Sella has copied your route notes into the hearth-map."
          }
        }
      ),
      createQuest(
        "spiders",
        "Silk in the Sand",
        "Amara",
        "Webs on every bucket rope. Clear five dune spiders in Amber Dunes and we can draw water again.",
        "Defeat dune spiders",
        "+6 max HP, a full heal and a 28 HP potion",
        "hunt",
        5
      ),
      createQuest(
        "dragons",
        "Smoke on the Peaks",
        "Kael",
        "Smoke above the pass. Bring down two dragons in the Dragonspine Peaks before I drive the flock through.",
        "Defeat mountain dragons",
        "+6 guard or +10 magica, focus or vigor",
        "hunt",
        2
      ),
      createQuest(
        "wisps",
        "Lights in the Mist",
        "Mirel",
        "I’ve pulled two travelers out of the reeds this week. Banish four wisps along the plank roads of Mistfen.",
        "Banish fen wisps",
        "+5 max HP, +8 magica, focus or vigor and a full heal",
        "hunt",
        4
      ),
      createQuest(
        "briarStalkers",
        "Rootmaws on the Timber Road",
        "Edda Thorn",
        "The woodcutters won’t take the timber road while the rootmaws hunt there. Clear six in Briarfall Woods.",
        "Defeat Briarfall rootmaws",
        "Briarfall kits, Pathcraft, health and resource boons, full restore and a 32 HP potion",
        "hunt",
        6,
        {
          rewardXp: 70,
          conversationTags: ["briar", "woods", "rootmaws", "gear", "roads"],
          dialogue: {
            available: "Thorns I can cut. Rootmaws take more doing. Clear six from Briarfall and I’ll teach you Pathcraft.",
            active: "Watch the timber road under the low branches. When a rootmaw charges, step to the side.",
            ready: "Hear those axes? The cutters are back. Your kit’s ready, and I owe you a lesson in Pathcraft.",
            readyStatus: "Timber road cleared",
            done: "Rootwood remembers pressure. So should you. Use the Briarfall kits when control matters more than swagger.",
            doneStatus: "Edda Thorn has reopened the Briarfall timber road."
          }
        }
      ),
      createQuest(
        "bogRelics",
        "Relics Under Reed",
        "Noll",
        "Three glowing shrine bells from Mistfen. Bring them back and I’ll see you fit for the road, with medicine to spare.",
        "Recover Mistfen shrine bells",
        "A full recovery potion and full restore",
        "collect",
        3
      ),
      createQuest(
        "horse",
        "Hooves for the Long Road",
        "Rowan",
        "Bring four bundles of golden oats from the fields south of East Meadow. I’ll have a horse saddled by then.",
        "Gather wild oats south of East Meadow",
        "A horse that runs 20% faster on roads",
        "collect",
        4
      ),
      createQuest(
        ROADWARDEN_TACK_QUEST_ID,
        "Shoes for the Long Road",
        "Quartermaster Pell",
        "Ride past all four gold waymarks in any order. Any mount will do. I’ll fit the new tack to your horse.",
        "Ride through the gold waymarks",
        ROADWARDEN_TACK_NAME + " for 8% more horse speed",
        "collect",
        4,
        {
          rewardXp: 65,
          prerequisite: "horseUnlocked",
          conversationTags: ["mount", "roads", "crownring", "waymarks"],
          dialogue: {
            available: "Four waymarks. Crownring gate, Crownford road, meadow fork, mountain approach. Your choice of route.",
            active: "Look for a gold ring above three white arrows. Ride right up to it. Each post counts once.",
            ready: "Four marks, no broken straps. Good. Let’s fit that horse for the long road.",
            readyStatus: "Route proven",
            done: "Your horse has the new tack. See how much ground you cover on the road home.",
            doneStatus: "Roadwarden Tack fitted."
          }
        }
      ),
      createQuest(
        "watchBells", "The Changing Watch", "Watchkeeper Linn",
        "The night watch needs a clear signal. Stand still on foot on the lit seal at the north gate, then the abbey garden, then the keep.",
        "Stand still on the lit seals", "Full restore and a full recovery potion", "city", 3,
        { rewardXp:55, conversationTags:["city","crownford","bells"], dialogue:{
          available:"Three bells change the watch. Start at the north gate, then the abbey garden, then the keep.",
          active:"On foot, stand still on the lit seal for one second. Listen for the bell before you move.",
          ready:"I heard every note from the keep steps.", done:"Even the old bell sounds sweet after your round."
        } }
      ),
      createQuest(
        "quickstep", "The Captain’s Quickstep", "Captain Orrin",
        "In the northeast yard, run across the four lit marks in order on foot. The first starts a twelve-second clock. Miss it and you can try again.",
        "Cross the marks on foot in 12 s", "A 32 HP potion and repeat runs to beat your time", "city", 4,
        { rewardXp:50, conversationTags:["city","crownring","training"], dialogue:{
          available:"Four marks on foot in twelve seconds. Cross the gold mark in the northeast yard to start.",
          active:"Follow the light. Miss your time? Back to the gold mark for another run.",
          ready:"Even Bryn looked up from the lists for that one.", done:"The yard is yours whenever you want a faster time."
        } }
      ),
      createQuest(
        "cityWrits",
        "The Beacon Writs",
        "Marshal Rowan Vale",
        "Circle Crownford’s Wayfinder Beacon. Step up to the glowing writ at each of the four waystones, then report to me.",
        "Inspect the four beacon writs",
        "Crownford Drill and +6 guard, magica, focus or vigor",
        "collect",
        4
      ),
      createQuest(
        "citySanctuary",
        "Sanctuary Lamps",
        "Sister Edda",
        "The storm blew out three lamps around the church in east Crownford. Step close to each blue flame to rekindle it.",
        "Relight the lamps by the church",
        "+8 max HP, a full heal and a 34 HP potion",
        "collect",
        3
      ),
      createQuest(
        "crownringTrial",
        "First Bell of the Crownring",
        "Steward Bryn",
        "Take the trial, clear one Crownring wave and come back to me. At the bell you can retire with your bonus.",
        "Clear one Crownring wave",
        "Crownring kits, health and resource boons, full restore and a 32 HP potion",
        "arena",
        1,
        {
          rewardXp: 55,
          conversationTags: ["arena", "training", "crownring", "waves"],
          dialogue: {
            available: "One wave earns your kit. Sign up with me before you step into the ring.",
            active: "Clear one wave. Retire at the bell to keep your bonus, or risk it on the next wave.",
            ready: "There. You heard the bell and answered it. That makes you more useful than most bold fools.",
            readyStatus: "First bell answered",
            done: "Come back whenever you want a purse, a bruise, or both. The ring remembers regulars.",
            doneStatus: "Steward Bryn has marked you as Crownring proven."
          }
        }
      ),
      createQuest(
        "skyDrake",
        "The Skyhatched Brood",
        "Brunna",
        "The mothers fled when the dread drakes came. Save an egg from the wind and win a live ember for Brunna’s fire. The little one must learn to follow before it will carry you.",
        drakeTrials[0].objective,
        "Flying Skyhatched Drake mount and XP",
        "brood",
        drakeTrials.length-1,
        {
          rewardXp: 125,
          conversationTags: ["mountain", "dragons", "roost", "mount"],
          dialogue: {
            available: "One egg is all you can keep warm. Bring it down from Dragonspine, then hunt a wild dragon for its ember.",
            active: "Keep close to the little one. Its first flight is the one it remembers.",
            ready: "See how it folds its wings when you come near? It trusts you now.",
            readyStatus: "First flight won",
            done: "The drake answers to your shadow now. Choose a mount in the journal whenever you want to switch.",
            doneStatus: "Brunna's hatchling rides with you."
          }
        }
      ),
      createQuest(
        "duneCourser",
        "The Well-Road Courser",
        "Saffa",
        "Five waterskin caches are missing across Amber Dunes. Bring them back to the oasis and I’ll saddle a courser for you.",
        "Find waterskin caches in Amber Dunes",
        "A Dune Courser that runs 20% faster in the dunes",
        "collect",
        5,
        {
          rewardXp: 85,
          conversationTags: ["desert", "mount", "wells", "roads"],
          dialogue: {
            available: "Five caches of water lost in the dunes. Bring them to the oasis and I’ll pay you with a Dune Courser.",
            active: "Watch for a pair of leather skins with glowing stoppers. The caches lie well apart across the sand.",
            ready: "Five caches, every drop accounted for. I’ll saddle my swiftest courser for you.",
            readyStatus: "Caches recovered",
            done: "She knows every well between here and the cisterns. Choose her in the journal when you need those long legs.",
            doneStatus: "Saffa's courser runs with you."
          }
        }
      )
    );
    for (const def of wildQuestDefs) {
      const quest = createQuest(def.id, def.title, def.giver, def.body, def.objective, def.reward,
        "wild", def.target, { rewardXp: def.rewardXp });
      quest.startMethod = "discovery";
      game.quests.push(quest);
    }
  }

  function addExplorationVillage(group, x, z, random, index, biome = "meadow") {
    // The village's flat zone is registered up front in setupExplorationWorld
    // (before the ground mesh bakes) - do not re-register it here (T-025).
    const villageGroundY = explorationGroundLocalY(x, z);
    const village = {
      id: "village-" + index,
      x: game.exploration.origin.x + x,
      z: game.exploration.origin.z + z,
      localX: x,
      localZ: z,
      name: ["East Meadow", "West Meadow", "Dragonspine", "Amber Dunes", "Mistfen", "Briarfall"][index],
      radius: villageRadius(biome),
      biome
    };
    game.exploration.villages.push(village);
    const houses = [];
    // The five frontages form a ring around the well, with a gap
    // centred on the last leg of the actual road for this settlement.
    const approach = villageRoadStart(village);
    const entrance = Math.atan2(approach.z - z, approach.x - x);
    for (let i = 0; i < 5; i += 1) {
      const { angle, distance, scale: houseScale } = villagePlot(entrance, i, random, biome);
      const hx = x + Math.cos(angle) * distance;
      const hz = z + Math.sin(angle) * distance;
      // Local -Z is the doorway. Face the plaza before registering corners.
      const house = addExplorationHouse(group, hx, hz, houseScale, i, biome, Math.PI / 2 - angle);
      houses.push({ x: hx, z: hz, rotation: house.rotation.y, scale: houseScale });
    }
    const well = new THREE.Group();
    well.position.set(x, villageGroundY, z);
    well.scale.set(settlement.well.width, settlement.well.height, settlement.well.width);
    architecture.well(well, biome);
    group.add(well);
    addExplorationCollider(x, z, 1.32, "structure");
    // Keep the worktop away from the incoming lanes in West Meadow and Mistfen.
    const northBench = village.name === "West Meadow" || biome === "swamp";
    const benchX = x + (northBench ? .1 : 3);
    const benchZ = z - (northBench ? 3.8 : 2.4);
    addPotionBench(group, village, benchX, benchZ, Math.atan2(-(x - benchX), -(z - benchZ)));
    const names = biome === "desert"
      ? ["Amara", "Sahir", "Nima", "Tarek", "Zala", "Omid"]
      : biome === "mountain"
        ? ["Kael", "Ingrid", "Sten", "Yrsa", "Hald", "Runa"]
        : biome === "swamp"
          ? ["Mirel", "Noll", "Vessa", "Orrin", "Sable", "Fen"]
          : biome === "briar"
            ? ["Edda Thorn", "Moss", "Bran", "Iven", "Hollis", "Wren"]
          : ["Borin", "Nessa", "Calder", "Ira", "Pavel", "Lina", "Oren", "Tamsin", "Rook", "Elia", "Maren", "Voss"];
    for (let i = 0; i < 3; i += 1) {
      const angle = random() * TAU;
      let questId = null;
      if (biome === "desert" && i === 0) {
        questId = "spiders";
      } else if (biome === "mountain" && i === 0) {
        questId = "dragons";
      } else if (biome === "swamp" && i === 0) {
        questId = "wisps";
      } else if (biome === "swamp" && i === 1) {
        questId = "bogRelics";
      } else if (biome === "briar" && i === 0) {
        questId = "briarStalkers";
      }
      const name = questId === "spiders" ? "Amara" : questId === "dragons" ? "Kael" : questId === "wisps" ? "Mirel" : questId === "bogRelics" ? "Noll" : questId === "briarStalkers" ? "Edda Thorn" : names[(index * 3 + i) % names.length];
      const npcRadius = 5.2 + random() * 7.4;
      game.npcs.push(createFriendlyNpc(
        game.exploration.origin.x + x + Math.cos(angle) * npcRadius,
        game.exploration.origin.z + z + Math.sin(angle) * npcRadius,
        random,
        8.5,
        name,
        questId,
        biome
      ));
    }
    addVillageDecor(group, village, houses, random);
  }

  function addCityGrounds(group, city) {
    return cityGrounds(group,city,{
      THREE, m:materials, architecture, decor:makeDecorGroup, box:makeBox, round:makeCylinder,
      cone:makeCone, sphere:makeSphere, canopy:addCanopyCluster, autumn, autumnTip,
      ribbon:createRoadRibbonGeometry, plaza:createRoadJunctionGeometry, ground:explorationGroundLocalY,
      random:seededRandom(game.exploration.seed+city.id)
    });
  }

  function addCityResidents(ford, ring) {
    const random = seededRandom(game.exploration.seed+"/ward");
    const keeper = createFriendlyNpc(ford.x-21,ford.z+4,random,2.4,"Watchkeeper Linn","watchBells","city");
    const seller = createFriendlyNpc(ford.x-9,ford.z+16,random,1.8,"Pippa",null,"city");
    seller.serviceType = "market";
    seller.marketTown = "Crownford";
    const captain = createFriendlyNpc(ring.x+10.7,ring.z-19.6,random,1.6,"Captain Orrin","quickstep","city");
    // Walk between the stalls, inspect the bell and pace the training
    // lane. Stops use the same world-space clearance as ordinary walkers.
    const stops = (town,points) => points.map(([x,z,yaw])=>({x:town.x+x,z:town.z+z,yaw}));
    keeper.rounds = stops(ford,[[-28.6,3,Math.PI/2],[-25,3.8,Math.PI],[-21,4,0]]);
    seller.rounds = stops(ford,[[-5,17.7,Math.PI],[-9,16,0],[-12,16,Math.PI]]);
    captain.rounds = stops(ring,[[10,-13,-Math.PI/2],[10.7,-19.6,Math.PI]]);
    game.npcs.push(keeper,seller,captain);
  }

  function addCityHouse(group, x, z, scale, variant, rotation = 0) {
    const house = new THREE.Group();
    setExplorationLocalGroundPosition(house, x, z);
    house.rotation.y = rotation;
    house.userData.entrance = { id: "shop-" + variant, depth: 2.1, biome: "city", variant };
    house.scale.set(scale * settlement.townhouse, 1.43, scale * settlement.townhouse);
    house.add(makeBox(4.561, 0.39, 3.96, materials.darkStone, 0, -0.18, 0));
    addExplorationCollider(...footprint(house, 2.38, 2.1));
    const wall = variant % 2 ? materials.cityWall : materials.stone;
    const wallTop = 2.98;
    const floor = makeBox(4.6, 0.12, 4.0, materials.darkStone, 0, 0.06, 0);
    const shell = makeHouseShell(4.6, 4.0, 0.12, wallTop, 2.46, 1.02, wall);
    const door = makeBox(1.02, 2.46, 0.1, materials.wood, 0, 1.35, -2.04);
    architecture.house(house, "city", 4.6, 4, 0.12, wallTop);
    const roofline = architecture.upperFloor(house, wallTop, variant);
    const roof = makePitchedHouseRoof({
      width: 5.68, depth: 5.06, wallWidth: 4.88, wallDepth: 4.28, wallTop: roofline, rise: 1.68,
      thickness: .26, roofMaterial: variant % 3 ? materials.cityRoof : meadowHouse.tileRed,
      wallMaterial: wall, ridgeMaterial: materials.darkStone
    });
    const chimney = makeBox(.52, 2.37, .52, wall, 1.45, roofline + 1.08, 1.15);
    const chimneyCap = makeBox(.68, .2, .68, materials.darkStone, 1.45, roofline + 2.35, 1.15);
    // Put the hanging shop sign beside the door, with a bracket and two straps.
    const sign = makeBox(0.86, 0.32, 0.08, variant % 2 ? materials.gold : materials.blue, -1.35, 2.368, -2.37);
    const signArm = makeBox(1.02, 0.08, 0.12, materials.wood, -1.35, 2.688, -2.37);
    const signBracket = makeBox(0.08, 0.08, 0.5, materials.wood, -1.77, 2.688, -2.16);
    const straps = [-1.62, -1.08].map(px => makeBox(0.035, 0.24, 0.04, materials.iron, px, 2.528, -2.37));
    house.add(floor, shell, door, roof, chimney, chimneyCap, sign, signArm, signBracket, ...straps);
    architecture.sun(house, -1.35, 2.368, -2.418, 0.165, variant % 2 ? materials.cityRoof : materials.gold);
    house.add(makeBox(0.074, 0.094, 0.446, materials.wood, 1.937, 2.623, -2.158));
    architecture.lantern(house, 1.937, 2.574, -2.32);
    group.add(house);
    return house;
  }

  function addCityCastle(group, x, z) {
    const castle = new THREE.Group();
    setExplorationLocalGroundPosition(castle, x, z);
    castle.scale.set(settlement.castle.width, settlement.castle.height, settlement.castle.width);
    const keepW = 7.2;
    const keepD = 6.2;
    const keepH = 6.75;
    const keepZ = 0.6;
    const base = makeBox(11.986, 0.422, 10.714, materials.darkStone, 0, 0.009, 0.447);
    const plinth = makeBox(keepW + 0.7, 0.95, keepD + 0.7, materials.cityWall, 0, 0.68, keepZ);
    const keep = makeBox(keepW, keepH, keepD, materials.cityWall, 0, keepH / 2 + 0.25, keepZ);
    castle.add(base, plinth, keep);

    // Battlements around the keep roofline (front/back rows + rotated side rows).
    const topY = keepH + 0.25;
    const merlon = { height: 0.62, depth: 0.24, merlonW: 0.6, gap: 0.5, material: materials.cityWall };
    addMerlonRow(castle, keepW, { ...merlon, y: topY, z: keepZ + keepD / 2 - 0.18 });
    addMerlonRow(castle, keepW, { ...merlon, y: topY, z: keepZ - keepD / 2 + 0.18 });
    for (const sx of [-1, 1]) {
      const row = new THREE.Group();
      row.position.set(sx * (keepW / 2 - 0.18), 0, keepZ);
      row.rotation.y = Math.PI / 2;
      addMerlonRow(row, keepD, { ...merlon, y: topY });
      castle.add(row);
    }
    // Corner buttresses give the keep mass and shadow.
    for (const bx of [-1, 1]) {
      for (const bz of [-1, 1]) {
        castle.add(makeBox(0.72, keepH * 0.82, 0.72, materials.cityWall, bx * (keepW / 2), keepH * 0.41 + 0.25, keepZ + bz * (keepD / 2)));
      }
    }

    // Round corner towers with corbelled, crenellated heads and conical caps.
    const towerPositions = [[-4.6, -3.4], [4.6, -3.4], [-4.6, 4.4], [4.6, 4.4]];
    for (const [tx, tz] of towerPositions) {
      const towerH = tz < 0 ? 7.7 : tx < 0 ? 8.65 : 9.55;
      castle.add(makeCylinder(0.95, 1.14, towerH, 16, materials.cityWall, tx, towerH / 2, tz));
      castle.add(makeCylinder(1.16, 1.0, 0.3, 16, materials.cityWall, tx, towerH + 0.15, tz));
      const ring = new THREE.Group();
      ring.position.set(tx, 0, tz);
      addCrenelRing(ring, 1.04, { y: towerH + 0.3, count: 8, merlonW: 0.42, height: 0.44, depth: 0.24 });
      castle.add(ring);
      const spireHeight = tz < 0 ? 2.46 : 2.932;
      castle.add(makeCylinder(0.849, 0.869, 0.48, 12, materials.darkStone, tx, towerH + 0.505, tz));
      castle.add(makeCylinder(1.324, 1.211, 0.126, 12, materials.gold, tx, towerH + 0.785, tz));
      castle.add(makeCone(1.398, spireHeight, 12, materials.cityRoof, tx, towerH + 0.815 + spireHeight / 2, tz));
      castle.add(makeCone(0.14, 0.491, 8, materials.gold, tx, towerH + 0.965 + spireHeight, tz));
      castle.add(makeCylinder(1.202, 1.212, 0.41, 16, materials.darkStone, tx, 0.637, tz));
      castle.add(makeCylinder(1.056, 1.072, 0.148, 16, materials.gold, tx, 5.826, tz));
      for (const side of [-1, 1]) {
        architecture.light(castle, tx, 4.468, tz + side * 1.012, side > 0 ? Math.PI : 0,
          materials.cityRoof, architecture.glass, 1.107, 0.441);
      }
    }

    // The round stair and rear solar break up the long square flanks.
    for (const side of [-1,1]) {
      const u = side * 3.56, v = side < 0 ? -.1 : 1.6;
      const h = side < 0 ? 5.75 : 6.3;
      castle.add(makeCylinder(1.29,1.45,h,16,materials.cityWall,u,h/2,v),
        makeCylinder(1.53,1.41,.24,16,materials.darkStone,u,h,v),
        makeCone(1.59,1.72,16,materials.cityRoof,u,h+.96,v),
        makeSphere(.135,materials.gold,u,h+1.84,v));
      architecture.light(castle,u+side*1.36,3.78,v,-side*Math.PI/2,materials.blue,architecture.glass,1.24);
    }
    // Lantern roof on the keep makes Crownford visible over the curtain wall.
    const crown = makePitchedHouseRoof({
      width: 5.28, depth: 4.282, wallWidth: 4.834, wallDepth: 3.862, wallTop: 9.116,
      rise: 1.816, roofMaterial: meadowHouse.tileRed, wallMaterial: materials.cityWall,
      ridgeMaterial: materials.cityRoof
    });
    crown.position.z = keepZ;
    castle.add(crown);
    castle.add(makeBox(4.834, 2.116, 3.862, materials.cityWall, 0, 8.058, keepZ));
    castle.add(makeBox(7.48, 0.261, 6.47, materials.darkStone, 0, 6.826, keepZ));
    for (const px of [-1.438, 0, 1.438]) {
      architecture.light(castle, px, 8.215, keepZ - 1.931, 0, materials.blue, architecture.glass, 1.014);
    }
    castle.add(makeCylinder(0.061, 0.076, 2.144, 6, materials.gold, 0, 11.971, keepZ));
    architecture.hangingFlag(castle, 0.575, 12.952, keepZ, materials.cityBannerRed, 1.204);

    // Two shallow limestone treads lead to the painted doors.
    castle.add(makeBox(3.44,.14,1.86,materials.cityWall,0,.27,-4),
      makeBox(3.12,.14,1.43,materials.stone,0,.4,-3.8));
    // Step beyond the projecting plinth so its stone never covers the doors.
    const gateZ = keepZ - keepD / 2 - 0.459;
    castle.add(makeBox(2.678, 3.329, 0.612, materials.darkStone, 0, 1.878, gateZ + 0.17));
    castle.add(makeGable(3.012, 0.75, 0.65, materials.cityRoof, 0, 3.54, gateZ + 0.159));
    for (const side of [-1, 1]) {
      castle.add(makeBox(0.927, 2.94, 0.145, materials.wood, side * 0.483, 1.684, gateZ - 0.161));
      castle.add(makeBox(0.976, 0.103, 0.076, materials.iron, side * 0.486, 1.067, gateZ - 0.241));
      castle.add(makeBox(0.976, 0.103, 0.076, materials.iron, side * 0.486, 2.756, gateZ - 0.241));
      architecture.disc(castle, side * 0.231, 1.889, gateZ - 0.253, 0.094, materials.gold);
      const px = side * 2.229;
      castle.add(makeBox(0.131, 0.157, 0.354, materials.darkLeather, px, 5.791, -2.613));
      architecture.hangingFlag(castle, px, 5.78, -2.777, side < 0 ? materials.blue : materials.cityBannerRed, 1.513);
      architecture.light(castle, side*3.588, 4.646, side < 0 ? 1.95 : -1.24,
        -side*Math.PI/2, materials.blue, architecture.blue, 1.471);
    }
    architecture.disc(castle, 0, 5.348, -2.53, 0.869, materials.cityRoof, 0.151);
    architecture.sun(castle, 0, 5.348, -2.648, 0.794);
    for (const px of [-1.862, 0, 1.862]) {
      architecture.light(castle, px, 4.468, keepZ + keepD / 2, Math.PI, materials.cityRoof, architecture.glass, 1.9, 0.823);
      architecture.light(castle, px * 0.771, 8.215, keepZ + 1.931, Math.PI, materials.blue, architecture.glass, 1.014);
    }

    castle.userData.entrance = { id: "keep", depth: 4.91, biome: "city" };
    group.add(castle);
    addExplorationCollider(...footprint(castle, 6, 5.36, 0, .447));
    return castle;
  }

  function addCityChurch(group, x, z) {
    const church = new THREE.Group();
    setExplorationLocalGroundPosition(church, x, z);
    church.scale.set(settlement.church.width, settlement.church.height, settlement.church.width);
    const nave = makeBox(7.2, 3.591, 11.2, materials.cityWall, 0, 1.7645, 0);
    // Ridge runs along the nave, with the gables tucked behind the tower.
    const roof = makePitchedHouseRoof({
      width: 11.85, depth: 8.138, wallWidth: 11.2, wallDepth: 7.2, wallTop: 3.56,
      rise: 2.046, thickness: 0.293, roofMaterial: materials.cityRoof,
      wallMaterial: materials.cityWall, ridgeMaterial: materials.darkStone
    });
    roof.rotation.y = Math.PI / 2;
    const apse = makeCylinder(1.84, 2.015, 3.286, 16, materials.cityWall, 0, 1.607, 6.1);
    const apseRoof = makeCone(2.148, 1.768, 16, materials.cityRoof, 0, 4.123, 6.1);
    church.add(nave, roof, apse, apseRoof);
    church.add(makeCylinder(2.124, 2.077, 0.158, 16, materials.gold, 0, 3.225, 6.1));
    church.add(makeBox(7.513, 0.354, 11.471, materials.darkStone, 0, 0.161, 0));

    for (const side of [-1, 1]) {
      for (const bz of [-4.795, -1.581, 1.581, 4.795]) {
        church.add(makeBox(0.543, 2.742, 0.586, materials.cityWall, side * 3.75, 1.364, bz));
        church.add(makeBox(0.635, 0.186, 0.761, materials.darkStone, side * 3.751, 2.749, bz));
        church.add(makeBox(0.669, 0.216, 0.799, materials.darkStone, side * 3.75, 0.231, bz));
      }
      for (const bz of [-3.132, 0, 3.132]) {
        architecture.light(church, side * 3.59, 1.762, bz, -side * Math.PI / 2,
          materials.cityRoof, architecture.blue, 1.893, 0.847);
      }
      architecture.light(church, side * 2.472, 1.82, -5.584, 0, materials.cityRoof, architecture.blue, 1.795);
      architecture.light(church, side * 2.713, 1.82, 5.584, Math.PI, materials.cityRoof, architecture.blue, 1.795);
    }

    // Open belfry. The gold bell actually hangs from the upper crossbeam.
    const towerZ = -5.55;
    church.add(makeBox(3.01, 6.281, 3.0, materials.cityWall, 0, 3.1085, towerZ));
    church.add(makeBox(3.247, 0.208, 3.263, materials.darkStone, 0, 6.202, towerZ));
    church.add(makeBox(3.344, 0.248, 3.374, materials.darkStone, 0, 8.216, towerZ));
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        church.add(makeBox(0.343, 1.886, 0.343, materials.cityWall, sx * 1.241, 7.201, towerZ + sz * 1.241));
        church.add(makeCone(0.309, 1.374, 8, materials.cityRoof, sx * 1.431, 8.977, towerZ + sz * 1.431));
      }
    }
    church.add(makeCylinder(0.086, 0.083, 0.622, 7, materials.darkLeather, 0, 7.881, towerZ));
    church.add(makeCylinder(0.275, 0.439, 0.621, 10, materials.gold, 0, 7.311, towerZ));
    church.add(makeCylinder(0.427, 0.622, 0.211, 10, materials.gold, 0, 6.948, towerZ));
    church.add(makeCylinder(0.111, 0.129, 0.195, 8, materials.iron, 0, 6.756, towerZ));
    church.add(makeCone(1.687, 3.899, 8, materials.cityRoof, 0, 10.273, towerZ));
    church.add(makeBox(0.132, 1.278, 0.13, materials.gold, 0, 12.689, towerZ));
    church.add(makeBox(0.838, 0.132, 0.123, materials.gold, 0, 12.967, towerZ));
    church.add(makeBox(1.365, 2.75, 0.125, materials.wood, 0, 1.573, -7.113));
    architecture.door(church, -7.117, 0.198, 1.365, 2.75, materials.cityRoof, materials.darkStone);
    architecture.disc(church, 0, 4.584, -7.087, 0.975, materials.darkStone, 0.162);
    architecture.disc(church, 0, 4.584, -7.182, 0.816, architecture.blue);
    architecture.sun(church, 0, 4.584, -7.267, 0.782);
    church.userData.entrance = { id: "church", depth: 7.12, biome: "city" };
    group.add(church);

    addExplorationCollider(...footprint(church, 3.78, 5.74));
    addExplorationCollider(...footprint(church, 1.51, 1.67, 0, towerZ));
    addExplorationCollider(x, z + 6.1 * church.scale.z, 2.086 * church.scale.x, "structure");
    return church;
  }

  function addWayfinderBeacon(group, x, z, random) {
    // All plaza pieces conform to the terrain height instead of assuming
    // ground level 0, so the cobble and carved stones sit on the rendered
    // terrain at the (randomized, possibly elevated) city center.
    const baseY = explorationGroundLocalY(x, z);
    const plaza = makeCylinder(12.6, 12.8, .13, 36, materials.darkStone, x, baseY + .01, z);
    const crossA = makeBox(34, 0.06, 5.2, materials.cityWall, x, baseY + 0.08, z);
    const crossB = makeBox(5.2, 0.06, 34, materials.cityWall, x, baseY + 0.085, z);
    group.add(plaza, crossA, crossB);

    const dais = makeCylinder(4.8, 5.6, 0.62, 8, materials.cityWall, x, baseY + 0.34, z);
    dais.rotation.y = Math.PI / 8;
    const upper = makeCylinder(2.25, 2.85, 0.45, 8, materials.darkStone, x, baseY + 0.88, z);
    upper.rotation.y = Math.PI / 8;
    // Raise the lantern above the townhouses. The road-facing aperture
    // between the posts stays open so the light reads from all four streets.
    const monument = makeDecorGroup(group, x, z);
    const band = (r, h, y, material) => monument.add(makeCylinder(r, r, h, 8, material, 0, y, 0));
    band(1.59, .59, 1.35, materials.cityWall);
    band(1.37, .14, 1.68, materials.gold);
    monument.add(makeCylinder(.67, 1.21, 9.5, 8, materials.stone, 0, 6.46, 0));
    band(.92, .24, 10.9, materials.gold);
    band(1.48, .45, 11.27, materials.darkStone);
    band(1.29, .18, 11.58, materials.gold);
    for (const dx of [-.85, .85]) for (const dz of [-.85, .85]) {
      monument.add(makeCylinder(.09, .12, 2.48, 6, materials.cityRoof, dx, 12.9, dz));
    }
    band(1.48, .25, 14.2, materials.darkStone);
    monument.add(makeCone(1.85, 2.15, 8, materials.cityRoof, 0, 15.4, 0));
    monument.add(makeSphere(.21, materials.gold, 0, 16.5, 0));
    const glowMaterial = materials.questGlow.clone();
    glowMaterial.opacity = .9;
    const beacon = makeSphere(.87, glowMaterial, 0, 12.9, 0);
    beacon.scale.y = 1.28;
    const light = new THREE.PointLight(0x9fffd1, 1.45, 18, 1.8);
    light.position.y = 12.9;
    monument.add(beacon, light);
    group.add(dais, upper);
    addExplorationCollider(x, z, 5.25, "structure");

    const waystoneOffsets = [
      [0, -9.3, 0],
      [9.3, 0, Math.PI / 2],
      [0, 9.3, Math.PI],
      [-9.3, 0, -Math.PI / 2]
    ];
    for (const [dx, dz, rotation] of waystoneOffsets) {
      const stoneY = explorationGroundLocalY(x + dx, z + dz);
      const stone = makeCylinder(.39, .57, 3.19, 5, materials.cityWall, x + dx, stoneY + 1.82, z + dz);
      stone.rotation.y = rotation + Math.PI / 5;
      const rune = makeBox(.14, 1.32, .09, materials.stainedGlass.clone(), 0, .25, -.42);
      rune.material.opacity = 0.86;
      stone.add(rune);
      const foot = makeCylinder(0.74, 0.86, 0.25, 5, materials.darkStone, x + dx, stoneY + 0.16, z + dz);
      foot.rotation.y = rotation;
      group.add(stone, foot);
      addExplorationCollider(x + dx, z + dz, 0.92, "structure");
    }

    // Map table lives on the east flank of the plaza: its old spot at
    // (x, z - 5.9) with a fat collider blocked the path to the north
    // waystone's quest pickup.
    const tableX = x + 7.7;
    const tableZ = z - 4.7;
    const tableY = explorationGroundLocalY(tableX, tableZ);
    const mapTable = makeBox(5.2, 0.24, 2.35, materials.paleWood, tableX, tableY + 1.52, tableZ);
    const mapTop = makeBox(4.7, 0.035, 1.8, materials.stainedGlass.clone(), tableX, tableY + 1.66, tableZ);
    mapTop.material.opacity = 0.5;
    const tableLegs = [
      [-2.15, -0.82],
      [2.15, -0.82],
      [-2.15, 0.82],
      [2.15, 0.82]
    ].map(([lx, lz]) => makeBox(.24, 1.52, .24, materials.wood, tableX + lx, tableY + .67, tableZ + lz));
    group.add(mapTable, mapTop, ...tableLegs);
    addExplorationCollider(...footprint(mapTable, 2.6, 1.175));

    // Retain the six seeded stone clusters in the outer gardens so that
    // old saves keep the same world stream, with clear streets in the centre.
    for (const [u,v] of [[-33,-13],[-32,-10],[-3,31],[1,30],[28,12],[30,10]]) {
      const angle = random()*TAU;
      addExplorationRock(group, x+u+Math.cos(angle)*random(), z+v+Math.sin(angle)*random(), random);
    }
  }

  function addCityQuestItems(group, city, random) {
    const sigilPositions = [
      [city.localX, city.localZ - 7.6],
      [city.localX + 7.6, city.localZ],
      [city.localX, city.localZ + 7.6],
      [city.localX - 7.6, city.localZ]
    ];
    for (const [x, z] of sigilPositions) {
      createQuestItem(group, "cityWrits", x, z, random, { color: 0xf7df9a });
    }
    const lampPositions = [
      [city.localX + 21.5, city.localZ - 11.9],
      [city.localX + 31.7, city.localZ - 1.0],
      [city.localX + 21, city.localZ + 6.2]
    ];
    for (const [x, z] of lampPositions) {
      createQuestItem(group, "citySanctuary", x, z, random, { color: 0x7ae8ff });
    }
  }

  function addCrownfordCity(group, x, z, random) {
    // No runtime flat zone here: the terrain mesh is baked before this runs,
    // so registering one only desyncs ground queries from the rendered
    // terrain (props float). The preset landmark zone in
    // setupExplorationFlatZones already flattens the whole city footprint.
    const city = {
      id: "crownford",
      name: "Crownford",
      x: game.exploration.origin.x + x,
      z: game.exploration.origin.z + z,
      localX: x,
      localZ: z,
      roadAnchor: { x, z: z - 44 },
      radius: 37,
      biome: "city"
    };
    game.exploration.city = city;
    game.exploration.villages.push(city);

    city.grounds = addCityGrounds(group, city);
    addCityWalls(group, x, z, settlement.crownford);

    addWayfinderBeacon(group, x, z, random);
    addCityCastle(group, x - 25, z + 18);
    addCityChurch(group, x + 25, z - 3);

    const houseData = [
      [-25, -20, 1.04, 0, 0.2],
      [-13, -25, 1.0, 1, -0.16],
      [13, -24, 1.02, 2, 0.12],
      [25, 20, 1.04, 3, Math.PI],
      [10, 26, 0.98, 4, Math.PI + 0.2],
      [-9, 28, 1.02, 5, Math.PI - 0.18]
    ];
    for (const [hx, hz, scale, variant, rotation] of houseData) {
      addCityHouse(group, x + hx, z + hz, scale, variant, rotation + Math.PI);
    }

    addCityQuestItems(group, city, random);
    addCrownfordDecor(group, city, random);
    // Brewing bench on the beacon plaza diagonal: clear of the four axial
    // waystones (+-7.6), the east map table, and the gate approach.
    const cityBenchX = x - 6.2;
    const cityBenchZ = z + 5.4;
    addPotionBench(group, city, cityBenchX, cityBenchZ, Math.atan2(-(x - cityBenchX), -(z - cityBenchZ)));

    game.npcs.push(createFriendlyNpc(game.exploration.origin.x + x - 9, game.exploration.origin.z + z - 12, random, 5.2, "Marshal Rowan Vale", "cityWrits", "city"));
    game.npcs.push(createFriendlyNpc(game.exploration.origin.x + x + 25, game.exploration.origin.z + z - 14.5, random, 8.5, "Sister Edda", "citySanctuary", "city"));
    const mason = createFriendlyNpc(game.exploration.origin.x + x - 23, game.exploration.origin.z + z + 6, random, 3.6, "Mason Vale", null, "city");
    mason.serviceType = "dungeon";
    mason.dungeonId = BELLWATER_DUNGEON_ID;
    game.npcs.push(mason);
  }

  function addCrownringCity(group, x, z, random) {
    // Same as Crownford: the preset landmark zone covers
    // this city; a post-bake runtime zone would desync queries from the mesh.
    const city = {
      id: "crownring",
      name: "Crownring",
      x: game.exploration.origin.x + x,
      z: game.exploration.origin.z + z,
      localX: x,
      localZ: z,
      roadAnchor: { x: x - 34, z: z - 18 },
      infirmaryLocal: { x: x - 13.7, z: z + 11.7 },
      radius: 31,
      biome: "city"
    };
    game.exploration.arenaCity = city;
    game.exploration.villages.push(city);

    city.grounds = addCityGrounds(group, city);
    addCityWalls(group, x, z, settlement.crownring);

    // Arena core. The whole city sits inside the preset flat zone, so one
    // ground sample anchors the court stack (existing pattern).
    const courtY = explorationGroundLocalY(x, z);
    const court = makeCylinder(11.2, 11.5, 0.14, 40, materials.darkStone, x, courtY + 0.11, z);
    const sand = makeCylinder(8.1, 8.2, 0.055, 36, materials.sand, x, courtY + 0.2, z);
    // Packed-earth transition band between the sand and the ring wall.
    const sandEdge = new THREE.Mesh(new THREE.RingGeometry(8.05, 9.05, 48), materials.path);
    sandEdge.rotation.x = -Math.PI / 2;
    sandEdge.position.set(x, courtY + 0.222, z);
    sandEdge.receiveShadow = true;
    group.add(court, sand, sandEdge);

    // Low coped ring wall around the sand with a mouth facing the west
    // gatehouse. Identical segment dims keep the geometry cache warm.
    const ringWallRadius = 9.55;
    const mouthHalf = .34;
    const ringSegments = 14;
    const ringStep = (TAU - mouthHalf * 2) / ringSegments;
    for (let i = 0; i < ringSegments; i += 1) {
      const angle = Math.PI + mouthHalf + (i + 0.5) * ringStep;
      const wx = x + Math.cos(angle) * ringWallRadius;
      const wz = z + Math.sin(angle) * ringWallRadius;
      const body = makeBox(4, 1.38, .6, materials.stone, wx, courtY + .82, wz);
      const coping = makeBox(4.1, .21, .78, materials.cityWall, wx, courtY + 1.61, wz);
      body.rotation.y = -angle + Math.PI / 2;
      coping.rotation.y = body.rotation.y;
      group.add(body, coping);
      addExplorationCollider(...footprint(body, 2, .39));
    }

    // Carry the arch on the actual wall ends. Its clear height includes
    // the raised sand, so a mounted visitor can follow the entire avenue.
    const halfMouth = ringWallRadius * Math.sin(mouthHalf);
    const arch = makeDecorGroup(group, x - ringWallRadius * Math.cos(mouthHalf), z, Math.PI / 2);
    for (const side of [-1, 1]) {
      const px = side * halfMouth;
      arch.add(makeBox(.84, 6.35, .92, materials.cityWall, px, 3.19, 0));
      for (const y of [.42, 5.8, 6.95]) {
        arch.add(makeBox(1.1, y < 1 ? .84 : .29, 1.18, materials.darkStone, px, y, 0));
      }
      arch.add(makeSphere(.28, materials.gold, px, 7.32, 0));
      addExplorationCollider(...footprint(arch, .55, .59, px));
    }
    arch.add(makeBox(2 * halfMouth + 1, 1, .95, materials.cityWall, 0, 6.41, 0));
    arch.add(makeBox(2 * halfMouth - .95, .2, 1.1, materials.darkStone, 0, 6.88, 0));
    architecture.disc(arch, 0, 6.41, -.57, .67, materials.cityBannerRed, .2);
    architecture.sun(arch, 0, 6.41, -.69, .56);

    // Yield bell just inside the ring mouth: the voluntary exit made visible.
    // Visual only - the Y yield flow is unchanged and the activity itself
    // plays out in the dedicated arena scene.
    const bellX = x - 7.3;
    const bellZ = z - 3.27;
    const bellY = courtY + 0.222;
    group.add(makeBox(0.85, 0.3, 0.85, materials.darkStone, bellX, bellY + 0.15, bellZ));
    group.add(makeCylinder(.11, .14, 2.93, 8, materials.wood, bellX, bellY + 1.75, bellZ));
    const bellArm = makeBox(1.32, .16, .16, materials.wood, bellX + .52, bellY + 3.2, bellZ);
    const bellCup = makeCylinder(.24, .45, .59, 12, materials.gold, bellX + .81, bellY + 2.83, bellZ);
    const bellClapper = makeSphere(.12, materials.iron, bellX + .81, bellY + 2.5, bellZ);
    group.add(bellArm, bellCup, bellClapper);
    addExplorationCollider(bellX, bellZ, 0.55, "decor");

    // Tall swallow-tail pennants ring the wall between the stands.
    for (let i = 0; i < 8; i += 1) {
      const angle = Math.PI / 8 + (i / 8) * TAU;
      const px = x + Math.cos(angle) * 10.6;
      const pz = z + Math.sin(angle) * 10.6;
      const post = makeCylinder(0.06, 0.09, 2.7, 8, materials.wood, px, courtY, pz);
      const crossbar = makeBox(0.66, 0.05, 0.05, materials.wood, 0, 1.28, 0.18);
      const pennant = makeBox(0.05, 0.95, 0.5, i % 2 ? materials.cityBannerRed : materials.blue, 0, 0.78, 0.38);
      const tail = makeBox(0.05, 0.42, 0.26, i % 2 ? materials.cityBannerRed : materials.blue, 0, 0.1, 0.5);
      const finial = makeSphere(0.07, materials.gold, 0, 1.42, 0);
      post.scale.set(1.52, 1.91, 1.52);
      post.position.y += 1.35 * post.scale.y;
      post.add(crossbar, pennant, tail, finial);
      post.rotation.y = -angle + Math.PI / 2;
      group.add(post);
    }

    // Tiered stands face the sand from N, S, and E; the west stays open for
    // the processional way. North stand carries the dignitary canopy.
    const buildStand = (sx, sz, length, facing, canopy) => {
      const stand = new THREE.Group();
      setExplorationLocalGroundPosition(stand, x + sx, z + sz);
      stand.rotation.y = facing;
      stand.add(makeBox(length + 0.8, 0.32, 3.9, materials.darkStone, 0, 0.16, 0.1));
      for (let tier = 0; tier < 3; tier++) {
        const height = 1 + .86 * tier;
        const depth = -1.14 + tier * 1.19;
        stand.add(makeBox(length, height, 1.19, materials.stone, 0, height / 2, depth));
        stand.add(makeBox(length + .2, .19, .79, tier % 2 ? materials.paleWood : materials.wood, 0, height + .09, depth - .27));
      }
      for (const px of [-length / 2, 0, length / 2]) {
        stand.add(makeBox(.26, 3.91, .26, materials.wood, px, 1.96, 1.89));
      }
      stand.add(makeBox(length + .5, .25, .28, materials.wood, 0, 3.91, 1.89));
      if (canopy) {
        for (const side of [-1, 1]) {
          const depth = side * 1.9;
          const top = 6.1 + side * .32;
          for (const px of [-length * .34, length * .34]) {
            stand.add(makeCylinder(.115, .16, top, 8, materials.wood, px, top/2, depth));
          }
          stand.add(makeBox(length * .76, .22, .23, materials.paleWood, 0, top, depth));
        }
        const cloth = makeBox(length * .8, .13, 4.63, materials.blue, 0, 6.26, 0);
        cloth.rotation.x = -Math.atan2(.32, 1.9);
        stand.add(cloth);
        stand.add(makeBox(length * .8, .44, .15, materials.cityBannerRed, 0, 5.68, -2.19));
      }
      group.add(stand);
      addExplorationCollider(...footprint(stand, length / 2 + .4, 1.95, 0, .1));
    };
    buildStand(0, -14.8, 16, Math.PI, true);
    buildStand(0, 14.8, 16, 0, false);
    buildStand(14.8, 0, 12, Math.PI / 2, false);

    // Colonnade flanking the processional way from the gate to the ring mouth.
    const colStart = { x: -26.5, z: -17.2 };
    const colEnd = { x: -10.6, z: 0 };
    const colDx = colEnd.x - colStart.x;
    const colDz = colEnd.z - colStart.z;
    const colLen = Math.hypot(colDx, colDz);
    const perpX = -colDz / colLen;
    const perpZ = colDx / colLen;
    for (let i = 0; i < 3; i += 1) {
      const t = 0.3 + i * 0.27;
      for (const side of [-1, 1]) {
        const cx = x + colStart.x + colDx * t + side * 2.7 * perpX;
        const cz = z + colStart.z + colDz * t + side * 2.7 * perpZ;
        const column = makeDecorGroup(group, cx, cz, 0, 1);
        column.add(makeBox(0.7, 0.2, 0.7, materials.darkStone, 0, 0.1, 0));
        column.add(makeCylinder(0.24, 0.3, 2.2, 10, materials.cityWall, 0, 1.3, 0));
        column.add(makeBox(0.6, 0.16, 0.6, materials.darkStone, 0, 2.48, 0));
        column.scale.set(1.38, 1.93, 1.38);
        column.add(makeBox(.52, .08, .52, materials.gold, 0, 2.32, 0));
        addExplorationCollider(cx, cz, .64, "decor");
      }
    }

    // Infirmary (SW, Physicker Maud + the late-join queue anchor) and the
    // barracks house (SE). Recovery lands in the courtyard by the door.
    addCityHouse(group, x - 19, z + 12, 1.0, 8, -Math.PI / 2);
    addCityHouse(group, x + 20, z + 12, 1.02, 9, Math.PI / 2);
    addBench(group, x - 14.8, z + 9.6, -1.2);
    addBucket(group, x - 14.9, z + 15, 0.4, 0.82);
    addLanternPost(group, x - 13.8, z + 13.4, 0.2, 0.82);
    addBannerPole(group, x + 15.2, z + 8.9, 0.3, 0.95);
    addCrateStack(group, x + 15.6, z + 13.6, 0.4, 0.8);

    // Stable just inside the gate so riders park on arrival.
    addStable(group, x - 23.5, z - 4);
    addBarrel(group, x - 19.5, z - 3, -0.2, 0.82);
    addBucket(group, x - 17, z + 7, 0.4, 0.82);

    // Steward's post inside the gate: a roofed booth where Steward Bryn keeps
    // the lists; the notice board faces arrivals across the passage.
    const booth = makeDecorGroup(group, x - 23.8, z - 22.6, Math.PI + .17);
    booth.scale.set(1.44, 1.76, 1.44);
    for (const [bx, bz] of [[-1.1, -0.85], [1.1, -0.85], [-1.1, 0.85], [1.1, 0.85]]) {
      booth.add(makeBox(0.13, 2.1, 0.13, materials.wood, bx, 1.05, bz));
    }
    const boothRoof = makeBox(2.7, 0.13, 2.3, materials.cityRoof, 0, 2.145, 0);
    booth.add(boothRoof);
    booth.add(makeBox(2.25, 0.74, 0.42, materials.wood, 0, 0.37, -0.92));
    booth.add(makeBox(2.35, 0.12, 0.56, materials.paleWood, 0, 0.8, -0.92));
    booth.add(makeBox(0.06, 0.92, 0.7, materials.cityBannerRed, -1.18, 1.45, 0));
    addExplorationCollider(...footprint(booth, 1.19, 1.06, 0, -.14));

    const board = makeDecorGroup(group, x - 25.9, z - 11.9, Math.PI + .41, 1, 1.49, [[.98, .09]]);
    for (const bx of [-0.85, 0.85]) {
      board.add(makeBox(0.11, 1.7, 0.11, materials.wood, bx, 0.85, 0));
    }
    board.add(makeBox(1.95, 1.0, 0.09, materials.paleWood, 0, 1.18, 0));
    board.add(makeBox(2.1, 0.1, 0.34, materials.cityRoof, 0, 1.76, 0));
    board.add(makeBox(0.34, 0.44, 0.03, materials.basket, -0.55, 1.22, 0.06));
    board.add(makeBox(0.3, 0.38, 0.03, materials.basket, 0.1, 1.1, 0.06));
    board.add(makeBox(0.32, 0.4, 0.03, materials.basket, 0.68, 1.26, 0.06));

    // Gate plaza dressing outside the walls.
    addBannerPole(group, x - 32.4, z - 22.6, 0.9, 1.05);
    addBannerPole(group, x - 32.4, z - 13.4, 2.2, 1.05);
    addLanternPost(group, x - 35.5, z - 21.8, 0.4, 0.9);
    addSignpost(group, x - 36.8, z - 14.2, 0.6, 1);

    // Fighters' yard (NE): dummies, a weapon rack against the east wall, and
    // kit clutter between the east stand and the wall.
    addTrainingDummy(group, x + 19.5, z - 12.5, -0.6, 1);
    addTrainingDummy(group, x + 23, z - 9.8, 0.5, 0.96);
    addBench(group, x + 17.6, z - 8.6, Math.PI / 2 + 0.2);
    addBarrel(group, x + 25.4, z - 6.6, 0.3, 0.85);
    addCrateStack(group, x + 21.8, z - 15.4, 0.15, 0.8);
    addCart(group, x + 14.5, z - 18.5, -1.25, 0.86);
    const rack = makeDecorGroup(group, x + 25.1, z - 10.5, Math.PI / 2, 1, 1.44, [[.95, .16]]);
    for (const rx of [-0.8, 0.8]) {
      rack.add(makeBox(0.12, 1.5, 0.12, materials.wood, rx, 0.75, 0));
    }
    rack.add(makeBox(1.85, 0.1, 0.1, materials.wood, 0, 1.42, 0));
    for (let i = 0; i < 3; i += 1) {
      const spear = new THREE.Group();
      spear.position.set(-0.45 + i * 0.45, 0, 0.12);
      spear.rotation.z = 0.16;
      spear.add(makeCylinder(0.025, 0.035, 1.75, 6, materials.wood, 0, 0.88, 0));
      spear.add(makeCone(0.05, 0.2, 6, materials.iron, 0, 1.85, 0));
      rack.add(spear);
    }

    // Steward Bryn keeps the entrance post by the gatehouse booth so arrivals
    // meet the Crownring service where they walk in.
    const steward = createFriendlyNpc(game.exploration.origin.x + x - 23.2, game.exploration.origin.z + z - 19.6, random, 3.5, "Steward Bryn", "crownringTrial", "city");
    steward.serviceType = "crownring";
    steward.questMarker.visible = true;
    game.npcs.push(steward);
    game.npcs.push(createFriendlyNpc(game.exploration.origin.x + x - 19, game.exploration.origin.z + z + 8.5, random, 7.5, "Physicker Maud", null, "city"));
    const quartermaster = createFriendlyNpc(game.exploration.origin.x + x - 16.4, game.exploration.origin.z + z - 7.2, random, 7.5, "Quartermaster Pell", ROADWARDEN_TACK_QUEST_ID, "city");
    quartermaster.serviceType = "market";
    quartermaster.marketTown = "Crownring";
    game.npcs.push(quartermaster);
  }

  function isExplorationBlocked(localX, localZ) {
    if (reservedForRaid(localX,localZ)) return true;
    if ((localX-roost.x)**2+(localZ-roost.z)**2<7**2) return true;
    if (reservedCourt(localX,localZ) || trackDistance(localX,localZ)<4) return true;
    if (reservedForMoonwake(localX,localZ)) return true;
    if (reservedForDelve(localX,localZ)) return true;
    if (game.exploration.churchyards?.reserved(localX, localZ)) return true;
    if (game.exploration.wildSites?.reserved(localX, localZ)) return true;
    if (Math.abs(localZ)>70 && windTrails.some(t=>Math.hypot(localX-t.x,localZ-t.z)<20 ||
        Math.hypot(localX-t.chime.x,localZ-t.chime.z)<9 ||
        t.gates.some(g=>Math.hypot(localX-g.x,localZ-g.z)<7))) return true;
    if (bankDistance(localX,localZ)<9 || bridgeAt(localX,localZ,4)) return true;
    // Keep the opening view from the farmhouse to the moving sails clear.
    if (terrainLineInfluence(localX, localZ, 4, -5, 16, 21, 5.2) > 0) return true;
    if (Math.hypot(localX, localZ) < 11 || beaconAt(localX, localZ, 7)) {
      return true;
    }
    for (const lake of game.exploration.lakes) {
      const lx = localX - (lake.x - game.exploration.origin.x);
      const lz = localZ - (lake.z - game.exploration.origin.z);
      if ((lx * lx) / ((lake.rx + 3.2) * (lake.rx + 3.2)) + (lz * lz) / ((lake.rz + 3.2) * (lake.rz + 3.2)) < 1) {
        return true;
      }
    }
    for (const village of game.exploration.villages) {
      const dx = localX - village.localX, dz = localZ - village.localZ;
      const plan = settlement[village.id];
      if (plan?.halfX) {
        // Allow room for the outer walk and the full approach apron.
        if (Math.abs(dx) < plan.halfX + 9 && Math.abs(dz) < plan.halfZ + 9) return true;
        if (plan.entrance === "west" && Math.abs(dz - plan.offset) < 9 && Math.abs(dx + plan.halfX) < 21) return true;
        if (plan.entrance === "north" && Math.abs(dx) < 10 && Math.abs(dz + plan.halfZ) < 21) return true;
      } else if (Math.hypot(dx, dz) < village.radius + 4) return true;
    }
    if (overlapsRoad(localX, localZ, 1.4)) return true;
    const worldX = game.exploration.origin.x + localX;
    const worldZ = game.exploration.origin.z + localZ;
    for (const collider of explorationCollidersNear(worldX, worldZ, 5.2)) {
      const spacing = collider.kind === "tree" ? 0.95 : collider.kind === "rock" ? 1.25 : collider.kind === "decor" ? 0.85 : 2.1;
      if (collider.box ? wallDistance(collider, worldX, worldZ) < spacing
        : Math.hypot(worldX - collider.x, worldZ - collider.z) < collider.radius + spacing) {
        return true;
      }
    }
    // Quest pickups don't register colliders, so keep later scatter (trees,
    // rocks) from burying them.
    for (const item of game.questItems) {
      if (Math.hypot(worldX - item.position.x, worldZ - item.position.z) < item.pickupRadius + 1.0) {
        return true;
      }
    }
    return false;
  }

  // A patrol can walk 2.5 m beyond its home radius. Leave space for its
  // body and a little drift too. Pursuit can still take it onto a road.
  function wildsPatrolClear(x, z, homeRadius) {
    return !overlapsRoad(x, z, homeRadius + 5)
      && !game.exploration.churchyards.reserved(x, z, 24);
  }

  function randomExplorationPoint(random, minRadius, maxRadius, filter = null) {
    for (let attempt = 0; attempt < 120; attempt += 1) {
      const angle = random() * TAU;
      const radius = minRadius + random() * (maxRadius - minRadius);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (!isExplorationBlocked(x, z) && (!filter || filter(x, z))) {
        return { x, z };
      }
    }
    return { x: minRadius, z: minRadius };
  }

  function setupExplorationBiomes(group, random, seed) {
    const mountain = {
      id: "mountain",
      name: "Dragonspine Peaks",
      x: 235 + random() * 9,
      z: 179 + random() * 9,
      rx: 148,
      rz: 106,
      rotation: -0.26
    };
    const desert = {
      id: "desert",
      name: "Amber Dunes",
      x: -208 - random() * 10,
      z: -158 - random() * 10,
      rx: 132,
      rz: 110,
      rotation: 0.36
    };
    const swamp = {
      id: "swamp",
      name: "Mistfen",
      x: -263 - random() * 10,
      z: 201 + random() * 10,
      rx: 128,
      rz: 96,
      rotation: -0.44
    };
    const briar = {
      id: "briar",
      name: "Briarfall Woods",
      x: 255 + random() * 10,
      z: -149 - random() * 10,
      rx: 124,
      rz: 92,
      rotation: -0.18
    };
    game.exploration.biomes.push(mountain, desert, swamp, briar);
    setupExplorationFlatZones();
    for (const trail of windTrails) {
      registerExplorationFlatZone(trail.x,trail.z,17,44,10,1);
      registerExplorationFlatZone(trail.chime.x,trail.chime.z,5,14,5,1);
    }
    // Shape the lookout approaches before the mesh, road ribbons, village
    // pads and physics bake their elevations from this same height field.
    for (const mark of beacons) {
      const top = explorationRawTerrainHeight(mark.x, mark.z) + mark.rise;
      registerExplorationFlatZone(mark.x, mark.z, 6.5, mark.blend, top, 1);
    }

  }

  // Exploration enemies get tougher the further they roam from the homestead
  // spawn: tier 1 near home, tier 2 (veteran) mid-map, tier 3 (dread) at the rim.
  function applyEnemyTier(enemy, world) {
    const radius = HEARTLAND_RADIUS;
    const distance = Math.hypot(world.x - game.exploration.origin.x, world.z - game.exploration.origin.z);
    // A single room can straddle a tier boundary. Keep the difficulty
    // consistent inside it and reserve the dread encounters for the pass.
    const danger = distance / radius;
    const tier = enemy.delveRoom?.plan.tier ?? (danger < .25 ? 1 : danger < .5 ? 2 : 3);
    scaleValleyEnemy(enemy, tier, enemy.delveRoom?.rank);
    if (!enemy.delveRoom && distance>260) {
      // Recompute from the home on each respawn, never from scaled stats.
      const veteran=clamp((distance-260)/160,0,1);
      enemy.maxHealth=enemy.health=Math.round(enemy.maxHealth*(1+veteran*.58));
      enemy.damageMul*=1+veteran*.18;
      enemy.xpMul*=1+veteran*.9;
    }
    if (tier === 1) return;
    const dread = tier === 3;
    enemy.vanguard = enemy.type === "barbarian";
    enemy.tierScale = dread ? 1.16 : 1.08;
    enemy.radius *= enemy.tierScale;
    applyEnemyTierVisual(enemy);
  }

  function applyEnemyTierVisual(enemy) {
    if (!enemy.tier || enemy.tier < 2) {
      return;
    }
    enemy.tierVisualApplied = true;
    const dread = enemy.tier === 3;
    enemy.tierScale = dread ? 1.16 : 1.08;
    if (enemy.group) {
      enemy.group.scale.setScalar((enemy.scale || 1) * enemy.tierScale);
    }
    if (enemy.hpFill && enemy.hpFill.material) {
      enemy.hpFill.material.color.setHex(dread ? 0xff705c : 0xffd166);
    }
  }

  function seedExplorationEnemy(enemy, world, random, awareness, homeRadius = 9) {
    enemy.exploration = true;
    world.y = explorationGroundWorldY(world.x, world.z);
    enemy.position.y = world.y;
    enemy.group.position.y = enemy.type === "dragon" ? world.y + numberOrZero(enemy.hoverHeight) : world.y;
    enemy.home = world.clone();
    enemy.homeRadius = homeRadius;
    enemy.awareness = awareness;
    enemy.patrolTarget = world.clone();
    enemy.state = "patrol";
    enemy.cooldown = 0.8 + random() * 1.8;
    // Wilds Director registry: each original (build-time) seed call records
    // its point so the director can refill it after the enemy dies. Captured
    // before applyEnemyTier so baseHealth/baseSpeed are the pre-tier values
    // (including factory wave rolls). Respawned enemies arrive here with a
    // wildsSeedId already set and are not re-registered. Arena enemies never
    // pass through this function, so the registry stays exploration-only.
    if (!enemy.delveId && enemy.wildsSeedId == null) {
      const wilds = game.exploration.wilds;
      enemy.wildsSeedId = wilds.seedPoints.length;
      wilds.seedPoints.push({
        id: enemy.wildsSeedId,
        type: enemy.type,
        x: world.x,
        z: world.z,
        awareness,
        homeRadius,
        baseHealth: enemy.maxHealth,
        baseSpeed: enemy.speed,
        hoverHeight: numberOrZero(enemy.hoverHeight),
        desiredRange: numberOrZero(enemy.desiredRange),
        baseDamageMul: enemy.damageMul,
        respawnAt: 0
      });
    }
    applyEnemyTier(enemy, world);
    game.enemies.push(enemy);
    return enemy;
  }

  function addMountainRoost(group, biome, random, rockFace) {
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * TAU + random() * 0.35;
      const radius = 16 + random() * 34;
      const x = biome.x + Math.cos(angle) * radius;
      const z = biome.z + Math.sin(angle) * radius;
      const height = 4.8 + random() * 5.8;
      const baseRadius = 1.4 + random() * 1.6;
      const spire = crag(rockFace,x,z,baseRadius,height,7,true);
      setExplorationLocalGroundPosition(spire,x,z);
      spire.rotation.y = random() * TAU;
      spire.scale.x *= 0.7 + random() * 0.45;
      const footprint = baseRadius * Math.max(1, spire.scale.x);
      if (isExplorationBlocked(x,z) || overlapsRoad(x,z,footprint)) continue;
      group.add(spire);
      addExplorationCollider(x, z, footprint * .93, "rock");
    }
    // Keep the way in from the pass open. Brunna stays on the level
    // shelf between the camp supplies and the red pennant.
    addBannerPole(group,roost.x-3.6,roost.z-.8,-.4,1.1);
    addWoodPile(group,roost.x+2.6,roost.z+2.3,-.4,.86);
    addLanternPost(group,roost.x-2.8,roost.z+2.2,-.4,.9);
    game.npcs.push(createFriendlyNpc(
      game.exploration.origin.x + roost.x, game.exploration.origin.z + roost.z,
      random, roost.wander, "Brunna", "skyDrake", "mountain"
    ));
    const eggSpots = [];
    const eggSeparation = 30;
    for (let i = 0; i < 5; i += 1) {
      const spot = randomPointInBiome(random, "mountain", 10, (x, z) => {
        if (Math.hypot(x - roost.x, z - roost.z) < 16) {
          return false;
        }
        for (const [px, pz] of eggSpots) {
          if (Math.hypot(x - px, z - pz) < eggSeparation) {
            return false;
          }
        }
        return true;
      });
      eggSpots.push([spot.x, spot.z]);
    }
    for (const [ex, ez] of eggSpots) {
      createQuestItem(group, "skyDrake", ex, ez, random, {
        color: 0x7ad9c9,
        oneShot: true,
        pickupRadius: 1.6
      });
    }
  }

  function addOasis(group, biome) {
    const oasis = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.045, 42), materials.water.clone());
    weather.water(oasis);
    setExplorationLocalGroundPosition(oasis, biome.x - 22, biome.z + 18, LAKE_SURFACE_LIFT);
    oasis.scale.set(6.5, 1, 3.4);
    oasis.renderOrder = LAKE_SURFACE_RENDER_ORDER;
    oasis.receiveShadow = true;
    group.add(oasis);
    game.exploration.lakes.push({
      x: game.exploration.origin.x + oasis.position.x,
      z: game.exploration.origin.z + oasis.position.z,
      rx: 6.5,
      rz: 3.4
    });
  }

  function addDesertMarkers(group, biome, random) {
    for (let i = 0; i < 7; i += 1) {
      const point = randomPointInBiome(random, "desert", 12);
      const ribA = makeCylinder(0.035, 0.055, 1.3 + random() * 0.7, 7, materials.bone, point.x, explorationGroundLocalY(point.x, point.z, .55), point.z);
      const ribB = makeCylinder(0.035, 0.055, 1.0 + random() * 0.5, 7, materials.bone, point.x + 0.35, explorationGroundLocalY(point.x + .35, point.z + .12, .45), point.z + 0.12);
      ribA.rotation.z = 0.65;
      ribB.rotation.z = -0.65;
      group.add(ribA, ribB);
    }
    // Saffa's courser camp at the oasis edge: the Well-Road Courser quest.
    // A well-rider waters her string here; a simple hitch rail marks the pen.
    // Position sits outside the oasis ellipse (rx 6.5 + player margin) so
    // neither the NPC nor the player gets pushed around by the lake clamp.
    const campX = biome.x - 12.5;
    const campZ = biome.z + 21.5;
    game.npcs.push(createFriendlyNpc(
      game.exploration.origin.x + campX,
      game.exploration.origin.z + campZ,
      random,
      6.0,
      "Saffa",
      "duneCourser",
      "desert"
    ));
    const hitch = makeDecorGroup(group, campX + 2.4, campZ + 1.6);
    for (const dx of [-1.4, 1.4]) {
      hitch.add(makeCylinder(.115, .15, 2.15, 7, materials.wood, dx, .97, 0));
    }
    const rail = makeCylinder(.097, .097, 3.21, 7, materials.wood, 0, 1.83, 0);
    rail.rotation.z = Math.PI / 2;
    hitch.add(rail);
    addExplorationCollider(...footprint(hitch, 1.58, .15));

    // Five waterskin caches scattered across the wider Amber Dunes well-road.
    // randomPointInBiome rejects collider-blocked spots; the separation filter
    // forces a genuine traverse between caches, and a nudge keeps them off
    // Saffa's camp itself.
    const cacheSpots = [];
    const cacheSeparation = 32;
    for (let i = 0; i < 5; i += 1) {
      const spot = randomPointInBiome(random, "desert", 10, (x, z) => {
        if (Math.hypot(x - campX, z - campZ) < 18) {
          return false;
        }
        for (const [px, pz] of cacheSpots) {
          if (Math.hypot(x - px, z - pz) < cacheSeparation) {
            return false;
          }
        }
        return true;
      });
      cacheSpots.push([spot.x, spot.z]);
    }
    for (const [cx, cz] of cacheSpots) {
      createQuestItem(group, "duneCourser", cx, cz, random, {
        color: 0xf2b56b,
        pickupRadius: 1.6
      });
    }
  }

  function addSwampMarkers(group, biome, random) {
    if (!biome) {
      return;
    }
    // Stilted plank boardwalk. Every piece samples the current terrain
    // sampler: deck segments pitch to follow the ground line, posts run from
    // the deck underside down past the sampled ground (so they still reach
    // the visible floor where late-registered flat zones shift the sampler),
    // and end ramps grade the walkway flush into the bog. Heights were
    // previously hardcoded for the old, flatter swamp and broke when the
    // terrain was made more rugged.
    const walkYaw = -0.34;
    const walkDirX = Math.cos(walkYaw);
    const walkDirZ = -Math.sin(walkYaw);
    const walkX = biome.x - 24;
    const walkZ = biome.z + 9;
    const deckWidth = 3.16;
    const walkHalfLength = 9.5;
    const walkGroundAt = (along) => explorationGroundLocalY(walkX + walkDirX * along, walkZ + walkDirZ * along);
    const deckSegments = 7;
    const segmentLength = (walkHalfLength * 2) / deckSegments;
    for (let i = 0; i < deckSegments; i += 1) {
      const along = -walkHalfLength + (i + 0.5) * segmentLength;
      const nearY = walkGroundAt(along - segmentLength * 0.5);
      const farY = walkGroundAt(along + segmentLength * 0.5);
      const deck = makeBox(segmentLength + 0.1, 0.12, deckWidth, materials.swampPlank, walkX + walkDirX * along, (nearY + farY) / 2 + 0.18, walkZ + walkDirZ * along);
      deck.rotation.y = walkYaw;
      deck.rotation.z = Math.atan2(farY - nearY, segmentLength);
      group.add(deck);
    }
    for (let i = 0; i < 7; i += 1) {
      const offset = -8.4 + i * 2.8;
      const deckY = walkGroundAt(offset) + 0.18;
      for (const side of [-1, 1]) {
        const postX = walkX + walkDirX * offset - walkDirZ * side * (deckWidth / 2 - .12);
        const postZ = walkZ + walkDirZ * offset + walkDirX * side * (deckWidth / 2 - .12);
        const postTop = deckY - 0.05;
        const postBottom = explorationGroundLocalY(postX, postZ) - 1.4;
        const post = makeCylinder(.1, .13, postTop - postBottom, 6, materials.wood, postX, (postTop + postBottom) / 2, postZ);
        group.add(post);
      }
    }
    const rampLength = 1.7;
    for (const end of [-1, 1]) {
      const deckTopY = walkGroundAt(end * walkHalfLength) + 0.24;
      const rampEndY = walkGroundAt(end * (walkHalfLength + rampLength)) + 0.03;
      const ramp = makeBox(rampLength + 0.12, 0.1, deckWidth, materials.swampPlank, walkX + walkDirX * end * (walkHalfLength + rampLength * 0.5), (deckTopY + rampEndY) / 2 - 0.05, walkZ + walkDirZ * end * (walkHalfLength + rampLength * 0.5));
      ramp.rotation.y = walkYaw;
      ramp.rotation.z = Math.atan2((rampEndY - deckTopY) * end, rampLength);
      group.add(ramp);
    }
    for (let i = 0; i < 5; i += 1) {
      const point = randomPointInBiome(random, "swamp", 10);
      addBogPool(group, point.x, point.z, 2.8 + random() * 3.0, 1.8 + random() * 2.0, random);
    }
    const shrine = new THREE.Group();
    setExplorationLocalGroundPosition(shrine, biome.x - 10, biome.z + 14);
    shrine.scale.set(1.47, 2.19, 1.47);
    const base = makeBox(2.4, .66, 1.8, materials.swampPlank, 0, -.17, 0);
    const lintel = makeBox(2.0, 0.16, 0.16, materials.reed, 0, 1.72, -0.08);
    const leftPost = makeCylinder(0.07, 0.1, 1.72, 8, materials.wood, -0.78, 0.92, -0.08);
    const rightPost = makeCylinder(0.07, 0.1, 1.72, 8, materials.wood, 0.78, 0.92, -0.08);
    const glow = makeSphere(0.16, materials.wispCore.clone(), 0, 1.1, -0.12);
    shrine.add(base, lintel, leftPost, rightPost, glow);
    shrine.rotation.y = 0.35;
    group.add(shrine);
    addExplorationCollider(...footprint(shrine, 1.2, .9));
  }

  function addBriarMarkers(group, biome, random) {
    if (!biome) {
      return;
    }
    const ring = new THREE.Group();
    setExplorationLocalGroundPosition(ring, biome.x + 22, biome.z - 18, 0.08);
    const rootRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.12, 8, 38), materials.rootwood);
    rootRing.rotation.x = Math.PI / 2;
    const standingStoneCount = 6;
    for (let i = 0; i < standingStoneCount; i += 1) {
      const angle = (i / standingStoneCount) * TAU + random() * 0.12;
      const height = 3.6 + random() * .96;
      const stone = makeBox(.83, height, .62, materials.stone, Math.cos(angle) * 2.75, height / 2 - .61, Math.sin(angle) * 2.75);
      stone.rotation.y = -angle + random() * 0.2;
      stone.rotation.z = (random() - 0.5) * 0.18;
      ring.add(stone);
    }
    const glow = makeSphere(.39, materials.lampGlow.clone(), 0, 1.87, 0);
    ring.add(rootRing, glow);
    group.add(ring);
    addExplorationCollider(biome.x + 22, biome.z - 18, 3.2, "structure");
    if (!overlapsRoad(biome.x-34,biome.z+2,2)) {
      addCharcoalClamp(group,biome.x-34,biome.z+2,.34,1.2);
    }
    for (let i = 0; i < 10; i += 1) {
      const point = randomPointInBiome(random, "briar", 12);
      if (random() > 0.46) {
        addBramblePatch(group, point.x, point.z, random, 0.9 + random() * 0.45);
      } else {
        addExplorationRock(group, point.x, point.z, random, false);
      }
    }
  }

  function setupExplorationWorld() {
    clearExplorationWorld();
    const seed = explorationSeed();
    const random = seededRandom(seed);
    game.exploration.seed = seed;
    game.exploration.surveyReady = false;
    game.exploration.atlas = survey(progression.exploration.survey, seed);
    game.exploration.atlas.uncover(5.6,-7,36);
    game.exploration.spawn.copy(explorationToWorld(5.6, -7));

    const group = new THREE.Group();
    group.position.copy(game.exploration.origin);
    scene.add(group);
    game.explorationGroup = group;

    setupExplorationBiomes(group, random, seed);
    const mountainBiome = game.exploration.biomes.find(biome => biome.id === "mountain");
    const desertBiome = game.exploration.biomes.find(biome => biome.id === "desert");
    const swampBiome = game.exploration.biomes.find(biome => biome.id === "swamp");
    const briarBiome = game.exploration.biomes.find(biome => biome.id === "briar");

    // T-025 sampler/mesh unification: every flat zone must be registered
    // BEFORE the ground mesh bakes below, or the rendered
    // ground desyncs from the walk-height sampler (characters sink/float).
    // Lake and village positions are drawn from the seeded stream here,
    // their zones registered up front, and the same specs are passed to the
    // builders further down. Do NOT call registerExplorationFlatZone after
    // this block during world build (see docs/DEBUGGING.md "Terrain sampler
    // contract").
    const lakeSpecs = [
      { x: -98 - random() * 10, z: -72 - random() * 9, rx: 14, rz: 9 },
      { x: 148 + random() * 12, z: -128 - random() * 10, rx: 16, rz: 8.5 },
      { x: -262 - random() * 12, z: 84 + random() * 10, rx: 15, rz: 9.5 },
      { x: 12 + random() * 12, z: -202 - random() * 10, rx: 12, rz: 7.5 },
      { x: 152 + random() * 12, z: 10 + random() * 10, rx: 13, rz: 7.4 }
    ];
    const villageSpecs = [
      { ...townSite("village-0",118+random()*14,-86-random()*12), biome: "meadow" },
      { ...townSite("village-1",-126-random()*14,90+random()*12), biome: "meadow" },
      { x: mountainBiome.x+69+random()*8, z: mountainBiome.z-5-random()*8, biome: "mountain" },
      { x: desertBiome.x-72+random()*8, z: desertBiome.z-53+random()*8, biome: "desert" },
      { x: swampBiome.x-74+random()*5, z: swampBiome.z-21-random()*5, biome: "swamp" },
      { x: briarBiome.x+55+random()*7, z: briarBiome.z+14+random()*7, biome: "briar" }
    ];
    for (const lake of lakeSpecs) {
      registerExplorationFlatZone(lake.x, lake.z, Math.max(lake.rx, lake.rz) + 2.5, 6.5, null, 0.82);
    }
    for (const village of villageSpecs) {
      const flatRadius = village.biome === "desert" ? 24 : village.biome === "swamp" ? 25 : village.biome === "briar" ? 26 : village.biome === "mountain" ? 24 : 23;
      registerExplorationFlatZone(village.x, village.z, flatRadius+3, 16, null, 1);
    }
    const groundMaterial = materials.meadow.clone();
    groundMaterial.vertexColors = true;
    groundMaterial.color.setHex(0xffffff);
    groundMaterial.map = createMaterialDetailTexture("valley", "ground", 62, 62);
    const groundGeometry = new THREE.PlaneGeometry(EXPLORATION_TERRAIN_SIZE, EXPLORATION_TERRAIN_SIZE, EXPLORATION_TERRAIN_SEGMENTS, EXPLORATION_TERRAIN_SEGMENTS);
    const pos = groundGeometry.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, explorationTerrainHeight(x, -y, seed));
    }
    // Round off the sharp shoulder above the mountain pass. Keep the
    // summit level and leave the sheer outer ridges intact.
    const summit = beacons.find(mark => mark.id === "pine");
    const stride = EXPLORATION_TERRAIN_SEGMENTS + 1;
    for (let pass = 0; pass < 5; pass++) {
      const field = pos.array.slice();
      for (let i = stride; i < pos.count - stride; i++) {
        const distance = Math.hypot(pos.getX(i) - summit.x, -pos.getY(i) - summit.z);
        if (distance < 7 || distance > 55) continue;
        const mean = (field[3 * (i - stride) + 2] + field[3 * (i + stride) + 2]
          + field[3 * (i - 1) + 2] + field[3 * (i + 1) + 2]) / 4;
        pos.setZ(i, lerp(pos.getZ(i), mean, 0.72 * (1 - smoothstep(40, 55, distance))));
      }
    }
    sculptValley(pos, game.exploration, villageSpecs, lakeSpecs, [...beacons,...windTrails,...windTrails.map(t=>t.chime)]);
    gradeDelves(pos,EXPLORATION_TERRAIN_SIZE,EXPLORATION_TERRAIN_SEGMENTS);
    const roadPlans = planExplorationRoads(villageSpecs,[
      ...lakeSpecs, {x:desertBiome.x-22,z:desertBiome.z+18,rx:6.5,rz:3.4}
    ]);
    // The two small gate plazas cover all seeded gate positions. Continue
    // the earthworks through them even though the last stones are laid later.
    gradeRoads(pos,EXPLORATION_TERRAIN_SIZE,EXPLORATION_TERRAIN_SEGMENTS,[
      ...roadPlans,
      ...raidAprons,
      {points:[ringApproach,townSite("crownring",136,32)],width:6},
      {points:[fordApproach,townSite("crownford",14,98)],width:6}
    ]);
    gradeDelves(pos,EXPLORATION_TERRAIN_SIZE,EXPLORATION_TERRAIN_SEGMENTS);
    // Grade the northern terrace on the terrain mesh used for both feet and scenery.
    const terrace = groundHeight(pos, EXPLORATION_TERRAIN_SIZE, EXPLORATION_TERRAIN_SEGMENTS,
      observatory.x, observatory.z) + 3;
    for (let i=0; i<pos.count; i++) {
      const r = Math.hypot(pos.getX(i)-observatory.x, -pos.getY(i)-observatory.z);
      if (r<36) pos.setZ(i, lerp(terrace, pos.getZ(i), smoothstep(19,36,r)));
    }
    gradeCourts(pos,EXPLORATION_TERRAIN_SIZE,EXPLORATION_TERRAIN_SEGMENTS);
    gradeRoost(pos,EXPLORATION_TERRAIN_SIZE,EXPLORATION_TERRAIN_SEGMENTS);
    game.exploration.hillside=hillside(pos,EXPLORATION_TERRAIN_SIZE,EXPLORATION_TERRAIN_SEGMENTS,game.exploration.origin);
    // Freeze the sampled heights for all later placement and movement.
    game.exploration.groundVertices = pos;
    groundGeometry.computeVertexNormals();
    paintValley(THREE, groundGeometry, game.exploration.biomes, biomeTerrainInfluence);
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    group.add(ground);
    game.exploration.waterways = buildWaterways(group, {
      THREE, materials, makeBox, makeCone, architecture, footprint, addCollider: addExplorationCollider
    });

    setupExplorationQuests();
    applySavedExplorationProgress();
    game.exploration.xp = getCharacterProgress().xp;
    addExplorationHouse(group, 0, 0, settlement.homestead, 0, "meadow");
    game.exploration.lookouts = beacons.map(mark => {
      const base = makeDecorGroup(group, mark.x, mark.z, mark.id === "mill" ? 0.19 : 0);
      if (mark.id === "mill") base.userData.entrance = { id: "mill", depth: 2.23, biome: "meadow" };
      const art = buildBeacon(mark, {
        THREE, base, materials, box: makeBox, cone: makeCone, cylinder: makeCylinder, sphere: makeSphere
      });
      addExplorationCollider(mark.x, mark.z, 2.6, "structure");
      const point = explorationToWorld(mark.x, mark.z + (mark.id === "fen" || mark.id === "mill" || mark.id === "pine" ? -4 : 4));
      return { ...mark, ...art, point };
    });
    game.npcs.push(createFriendlyNpc(game.exploration.origin.x + 8.3, game.exploration.origin.z - 5.45, random, 4.5, "Sella", "villages", "meadow"));
    game.npcs.push(createFriendlyNpc(game.exploration.origin.x - 2.4, game.exploration.origin.z - 5.2, random, 4.5, "Mira", "herbs", "meadow"));
    game.npcs.push(createFriendlyNpc(game.exploration.origin.x + 2.4, game.exploration.origin.z - 5.5, random, 4.5, "Torren", "raiders", "meadow"));
    const eastMeadow = villageSpecs[0];
    addEastMeadowStable(group, eastMeadow, random);

    for (const lake of lakeSpecs) {
      addExplorationLake(group, lake.x, lake.z, lake.rx, lake.rz, random);
    }
    addHerbQuestItems(group, random);
    addHorseQuestItems(group, eastMeadow, random);

    for (let i = 0; i < villageSpecs.length; i += 1) {
      const village = villageSpecs[i];
      addExplorationVillage(group, village.x, village.z, random, i, village.biome);
    }
    const ford=townSite("crownford",12+random()*5,132+random()*6);
    addCrownfordCity(group,ford.x,ford.z,random);
    const ring=townSite("crownring",158+random()*7,48+random()*6);
    addCrownringCity(group,ring.x,ring.z,random);
    const { city, arenaCity } = game.exploration;
    addCityResidents(city,arenaCity);
    game.exploration.duties = cityActivities(city.grounds,arenaCity.grounds,getQuest("watchBells"),getQuest("quickstep"));
    game.exploration.duties.paint(0,0,true);
    if (progression.exploration.townLayout===1) {
      for (const town of game.exploration.villages) {
        if (game.exploration.discovered.has(town.id)) game.exploration.atlas.uncover(town.localX,town.localZ,town.radius+12);
      }
    }
    restoreSavedTownRespawnPoint();
    addRoadwardenTackWaymarks(group, random);
    syncVillageQuestProgress({ silent: true });
    addSwampQuestItems(group, swampBiome, random);
    // Lay the graded paths and reserve those same winding centrelines for scenery.
    addOasis(group, desertBiome);
    addExplorationRoadNetwork(group,roadPlans);

    const rockFace=rockFaceMaterial(outcrops[0].map);
    group.add(escarpment(explorationGroundLocalY,rockFace));
    // Preserve the original scenery stream for seeded valleys. Keep
    // buttresses and loose scree outside the nearest landmark court.
    for (let i = 0; i < 64; i += 1) {
      const angle = (i / 64) * TAU + (random() - 0.5) * 0.16;
      let radius = game.exploration.radius - 26 + random() * 44;
      const dx=Math.cos(angle), dz=Math.sin(angle);
      if (landmarks.some(p=>Math.hypot(p.x-dx*radius,p.z-dz*radius)<22)) radius=game.exploration.radius;
      const x=dx*radius, z=dz*radius;
      const height=7.5+random()*10, width=4.2+random()*3.2;
      const rock=crag(rockFace,x,z,width,height,7+Math.floor(random()*3));
      rock.rotation.y=random()*TAU;
      rock.scale.x=.82+random()*.35;
      group.add(setExplorationLocalGroundPosition(rock,x,z));
      addExplorationCollider(x,z,width*.93,"rock");
      if (i%2===0) addExplorationRock(group,dx*(radius-6),dz*(radius-6),random,true);
    }
    addMountainRoost(group, mountainBiome, random, rockFace);
    addDesertMarkers(group, desertBiome, random);
    addSwampMarkers(group, swampBiome, random);
    addBriarMarkers(group, briarBiome, random);
    addValleyDelves(group,random);
    game.exploration.churchyards = buildChurchyards(group, {
      world: game.exploration, ground: explorationGroundLocalY,
      blocked: isExplorationBlocked, collider: addExplorationCollider
    });

    for (let i = 0; i < 260; i += 1) {
      const point = randomExplorationPoint(random, 16, HEARTLAND_RADIUS - 28, (x, z) => biomeAt(x, z) === "meadow");
      addExplorationTree(group, point.x, point.z, random);
    }
    // Clustered meadow groves: thicken the woods in dense stands around
    // scattered centers instead of uniformly, so clearings stay open. Points
    // that land on roads, structures, or other trees are simply skipped.
    for (let g = 0; g < 16; g += 1) {
      const center = randomExplorationPoint(random, 26, HEARTLAND_RADIUS - 40, (x, z) => biomeAt(x, z) === "meadow");
      const stand = 7 + Math.floor(random() * 6);
      for (let i = 0; i < stand; i += 1) {
        const angle = random() * TAU;
        const dist = 2.4 + Math.sqrt(random()) * 8.5;
        const tx = center.x + Math.cos(angle) * dist;
        const tz = center.z + Math.sin(angle) * dist;
        const rim = Math.hypot(tx, tz);
        if (rim < 16 || rim > HEARTLAND_RADIUS - 28 || biomeAt(tx, tz) !== "meadow" || isExplorationBlocked(tx, tz)) {
          continue;
        }
        addExplorationTree(group, tx, tz, random);
      }
    }
    for (let i = 0; i < 168; i += 1) {
      const point = randomPointInBiome(random, "mountain", 5);
      if (random() > 0.32) {
        addMountainPine(group, point.x, point.z, random);
      } else {
        addExplorationRock(group, point.x, point.z, random, random() > 0.6);
      }
    }
    for (let i = 0; i < 132; i += 1) {
      const point = randomPointInBiome(random, "desert", 6);
      if (random() > 0.42) {
        addDesertCactus(group, point.x, point.z, random);
      } else {
        addDryBush(group, point.x, point.z, random);
      }
    }
    for (let i = 0; i < 136; i += 1) {
      const point = randomPointInBiome(random, "swamp", 6);
      if (random() > 0.5) {
        addSwampWillow(group, point.x, point.z, random);
      } else if (random() > 0.22) {
        addReeds(group, point.x, point.z, random);
      } else {
        addBogPool(group, point.x, point.z, 1.3 + random() * 1.6, 0.8 + random() * 1.1, random);
      }
    }
    for (let i = 0; i < 186; i += 1) {
      const point = randomPointInBiome(random, "briar", 6);
      if (random() > 0.34) {
        addBriarOak(group, point.x, point.z, random);
      } else if (random() > 0.18) {
        addBramblePatch(group, point.x, point.z, random, 0.85 + random() * 0.55);
      } else {
        addCharcoalClamp(group, point.x, point.z, random() * TAU, 0.72 + random() * 0.32);
      }
    }
    for (let i = 0; i < 152; i += 1) {
      const point = randomExplorationPoint(random, 13, HEARTLAND_RADIUS - 24, (x, z) => {
        const biome = biomeAt(x, z);
        return biome !== "desert" && biome !== "swamp" && biome !== "briar";
      });
      addExplorationRock(group, point.x, point.z, random, random() > 0.82);
    }
    addExplorationFlowers(group, random, 160);
    addHerbClusters(group, random);
    // The outer overlays share the atlas and biome queries, without
    // changing the meadow sampler used to place early quest items.
    game.exploration.biomes.push(...borderBiomes);

    // Resolve the landmarks before the host rolls enemies. Every player
    // sees the same clearings and still keeps personal discoveries.
    game.exploration.wildSites = buildWildSites(group, {
      ground: explorationGroundLocalY, blocked: isExplorationBlocked
    });

    game.exploration.wildQuests = createWildQuests(game.exploration.wildSites, game.quests);

    game.exploration.lightGates = dressTrails(group, {
      THREE, m:materials, group:makeDecorGroup, box:makeBox, post:makeCylinder, cone:makeCone,
      ground:explorationGroundLocalY, collider:addExplorationCollider, blocked:isExplorationBlocked,
      pine:addMountainPine, oak:addBriarOak, cactus:addDesertCactus, tree:addExplorationTree, rock:addExplorationRock,
      autumn, autumnTip
    });
    addCaveMouths(group);
    game.exploration.wildQuests.recordGates(game.exploration.caves,progression.exploration.dungeonClears);
    game.exploration.woodland = woodland(group,game.exploration,{
      ...woodlot, height:explorationGroundLocalY, region:biomeAt, blocked:isExplorationBlocked,
      collider:addExplorationCollider, distance:distanceToRoadSegment
    });
    game.exploration.signs = signLocations(group,game.exploration.origin);
    game.exploration.doors = entrances(group,game.exploration);
    game.exploration.moonGarden = moonGarden(group, explorationGroundLocalY, addExplorationCollider);
    game.exploration.landmarkRotors=buildLandmarks(group,{
      ground:explorationGroundLocalY, collider:addExplorationCollider, blocked:isExplorationBlocked
    });
    placeHoards(group);
    addWaysideHerbs(group);
    settleFieldObjects();
    const broodQuest = getQuest("skyDrake");
    const brood = game.exploration.brood = createBrood(broodQuest, game.exploration.origin);
    brood.art = broodArt(group, broodQuest, brood, game.exploration.origin, explorationGroundWorldY, fieldGoods, valleyFolk);
    // Shared actors come from the host. Enemy rolls are the final use of
    // the seeded stream, after all scenery and items have been placed.
    if (canSimulateSharedWorld()) {
      populateValleyEnemies(random);
      populateFrontiers();
      populateBorderlands();
      for (const site of game.exploration.delves) stockDelve(site);
    }
    const excludeRoots = [
      city.grounds.dynamic, arenaCity.grounds.dynamic, brood.art.root,
      game.exploration.moonGarden.root,
      ...game.exploration.landmarkRotors,
      ...game.exploration.hoards.map(item => item.art.group),
      game.exploration.wildSites?.root, game.exploration.churchyards.root,
      ...game.exploration.lookouts.flatMap(item => [item.spindle, item.rotor]),
      ...game.npcs.map(npc => npc.group),
      ...game.questItems.map(item => item.group),
      ...game.exploration.herbNodes.map(node => node.group),
      ...game.exploration.potionBenches.flatMap(bench => [bench.pestle, ...bench.bundles]),
      game.exploration.horse?.group,
      game.exploration.waterways.stream, ...game.exploration.delves.flatMap(site=>site.art.dynamic)
    ].filter(Boolean);
    game.valleyBounds = indexScenery(group, [...excludeRoots, materials.path, laneSurface, materials.reed, materials.dryBrush,
      ...game.exploration.caves.map(site=>site.mouth)],
      [...game.exploration.woodland.bounds, ...game.exploration.caves.flatMap(site=>site.walls)],
      game.exploration.delves.map(site=>site.art.gate));
    game.explorationBatches = buildStaticWorldBatches({ THREE, root: group, cellSize: 32, excludeRoots });
    weather.dressValley(group, [
      woodlot.canopy, materials.pine, materials.pineDeep, materials.pineSnow, materials.broadleaf, materials.broadleafLight,
      materials.broadleafDeep, materials.willowLeaf, materials.briarLeaf, autumn, autumnTip
    ]);
    // Keep personal encounters and drops outside the static scenery batches.
    game.exploration.sky=createSkyFlight({
      parent:group, player, ground:explorationGroundWorldY, safe:clearFooting, daylight:materials.cloud.color, level:getCharacterLevel,
      obstacleTop:(x,z,radius)=>sceneryTop(game.valleyBounds,x,z,radius),
      chimes:()=>progression.exploration.chimes, sound:playTone, effect:playSfx, banner:showBanner,
      quiet:()=>quietMotion.checked,
      reward(plan) {
        if (plan.crowns) payCrowns(plan.crowns);
        awardExplorationXp(plan.xp,false);
        saveProgress();
      },
      impact(foe,count,color=0xffda61) {
        spawnImpact(new THREE.Vector3(foe.x,foe.y,foe.z).add(group.position),color,count,"hit");
      },
      weaponHit(point,kill,reward) {
        rewardStrike(kill,reward,online.localId);
        showStrikeCue(new THREE.Vector3(point.x,point.y,point.z).add(group.position),reward);
      },
      damage(shot) {
        const dir=new THREE.Vector3(shot.vx,0,shot.vz).normalize();
        applyPlayerDamage(shot.power,shot.power*1.3,dir,.26,0,true);
      }
    });
    game.exploration.crownDrops = createCrownDrops({
      parent:group, origin:game.exploration.origin, radius:game.exploration.radius,
      ground:explorationGroundWorldY, clearFooting, wallBetween,
      saved:progression.exploration.seed === seed ? progression.exploration.crownDrops : []
    });
    updateQuestMarkers();
    updateQuestLog();
    game.exploration.surveyReady = true;
  }

  function populateFrontiers() {
    const {wildSites,seed,origin,wilds}=game.exploration;
    const random=seededRandom(seed+"frontiers");
    for (const {id,guards,level} of frontiers) {
      for (const [i,point] of (wildSites?.[id] || []).entries()) {
        // Keep patrols off settlements, roads and the exact quest station.
        for (let j=0;j<120;j++) {
          const angle=j*2.4, radius=8+j*.07;
          const x=point.x+Math.cos(angle)*radius, z=point.z+Math.sin(angle)*radius;
          if (isExplorationBlocked(x-origin.x,z-origin.z) || !wildsPatrolClear(x-origin.x,z-origin.z,2)
              || !game.exploration.hillside.footing(x,z,huntingGrade)
              || !clearFooting(x,z,1.7) || wilds.seedPoints.some(p=>(x-p.x)**2+(z-p.z)**2<10**2)) continue;
          const foe=createEnemyOfType(guards[i%guards.length],x,z,Math.floor(level/8));
          seedExplorationEnemy(foe,new THREE.Vector3(x,0,z),random,14,2);
          break;
        }
      }
    }
  }

  function populateBorderlands() {
    const {origin,seed}=game.exploration;
    const random=seededRandom(seed+":sentries");
    const clear=(x,z)=>!isExplorationBlocked(x,z) && wildsPatrolClear(x,z,4)
      && clearFooting(x+origin.x,z+origin.z,1.85)
      && game.exploration.hillside.footing(x+origin.x,z+origin.z,huntingGrade);
    for (const {x,z,type} of borderPatrols(game.exploration,clear,explorationGroundLocalY)) {
      const home=explorationToWorld(x,z);
      const foe=createEnemyOfType(type,home.x,home.z,2+Math.floor(random()*3));
      seedExplorationEnemy(foe,home,random,16,4);
    }
  }

  function populateValleyEnemies(random) {
    const { origin, wilds } = game.exploration;
    const padding = { desert:13, mountain:16, swamp:12, briar:12 };
    for (const { biome, type, count, waves, awareness, homeRadius } of WILDS_ROSTER) {
      const suitable = (x, z) => {
        if (biomeAt(x, z) !== biome || !wildsPatrolClear(x, z, homeRadius)) return false;
        const wx = origin.x + x, wz = origin.z + z;
        if (type!=="dragon" && type!=="wisp" && !game.exploration.hillside.footing(wx,wz,huntingGrade)) return false;
        let nearby = 0;
        for (const other of wilds.seedPoints) {
          const d2 = (other.x - wx) ** 2 + (other.z - wz) ** 2;
          if (d2 < WILDS_HOME_SPACING ** 2 || (d2 < WILDS_AREA_RADIUS ** 2 && ++nearby >= WILDS_AREA_CAP)) return false;
        }
        return true;
      };
      for (let i = 0; i < count; i++) {
        const point = biome === "meadow"
          ? randomExplorationPoint(random, 35, HEARTLAND_RADIUS - 32, suitable)
          : randomPointInBiome(random, biome, padding[biome], suitable);
        // Scenery samplers return an unchecked fallback on exhaustion.
        if (!suitable(point.x, point.z) || isExplorationBlocked(point.x, point.z)) continue;
        const world = explorationToWorld(point.x, point.z);
        const enemy = createEnemyOfType(type, world.x, world.z, 1 + Math.floor(random() * waves));
        if (type === "dragon") {
          enemy.hoverHeight = 2.55 + random() * .34;
          enemy.desiredRange = 9.2 + random() * 2;
        }
        const range = awareness[0] + random() * (awareness[1] - awareness[0]);
        seedExplorationEnemy(enemy, world, random, range, homeRadius);
      }
    }
  }

  function setupLighting() {
    const hemi = new THREE.HemisphereLight(0xd7eeff, 0x3b3328, 1.55);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffe3b0, 4.0);
    sun.position.set(-22, 34, -16);
    sun.castShadow = true;
    sun.shadow.mapSize.set(handheldMode ? 1024 : 2048, handheldMode ? 1024 : 2048);
    // Follow the player with one focused map rather than redraw the valley.
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 160;
    sun.shadow.camera.left = -50;
    sun.shadow.camera.right = 50;
    sun.shadow.camera.top = 50;
    sun.shadow.camera.bottom = -50;
    sun.shadow.bias = -0.00025;
    sun.shadow.normalBias = 0.035;
    scene.add(sun);
    scene.add(sun.target);

    const rim = new THREE.DirectionalLight(0x86b6ff, 1.15);
    rim.position.set(14, 10, -18);
    scene.add(rim);

    game.atmosphereLights = { hemi, sun, rim };

    const torchPositions = [
      [-17, 1.8, -17],
      [17, 1.8, -17],
      [-17, 1.8, 17],
      [17, 1.8, 17]
    ];

    game.torches = torchPositions.map((pos, index) => {
      const post = makeCylinder(0.14, 0.18, 2.7, 10, materials.wood, pos[0], 1.35, pos[2]);
      const bowl = makeCylinder(0.36, 0.25, 0.22, 12, materials.iron, pos[0], 2.72, pos[2]);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.55, 12),
        new THREE.MeshBasicMaterial({ color: index % 2 ? 0xffb548 : 0xff7b36, transparent: true, opacity: 0.92 })
      );
      flame.position.set(pos[0], 3.08, pos[2]);
      const light = new THREE.PointLight(0xff9f4a, 1.9, 17, 1.8);
      light.position.set(pos[0], 3.05, pos[2]);
      // The sun supplies character/world shadows; flickering point lights
      // otherwise require six extra scene renders per torch.
      light.castShadow = false;
      addArenaObject(post);
      addArenaObject(bowl);
      addArenaObject(flame);
      addArenaObject(light);
      return { light, flame, seed: Math.random() * 10 };
    });
  }

  function addSkyObject(object) {
    if (!game.skyGroup) {
      game.skyGroup = new THREE.Group();
      scene.add(game.skyGroup);
    }
    game.skyGroup.add(object);
    return object;
  }

  function setupSkyDetails() {
    const { horizon, aureole } = cutHorizon(materials.sunDisc);
    horizon.userData.baseY=horizon.position.y;
    game.ridgeline = addSkyObject(horizon);
    addSkyObject(aureole);
    addSkyObject(flock.mesh);
  }

  function addArenaObject(object) {
    if (!game.arenaGroup) {
      game.arenaGroup = new THREE.Group();
      scene.add(game.arenaGroup);
    }
    game.arenaGroup.add(object);
    return object;
  }

  function setArenaVisible(visible) {
    if (game.arenaGroup) {
      if (game.arenaGroup.visible !== visible) {
        brush.clear();
        kitEffects.clear();
      }
      game.arenaGroup.visible = visible;
    }
    if (game.explorationGroup) {
      game.explorationGroup.visible = !visible;
    }
  }

  function setupGrandstands() {
    const crowdMaterials = [materials.crowdRed, materials.crowdBlue, materials.crowdGreen, materials.crowdGold, materials.leather];
    const sections = 16;
    const seats = [];
    for (let section = 0; section < sections; section += 1) {
      const angle = (section / sections) * TAU + Math.PI / sections;
      const centerRadius = 41.5;
      const x = Math.cos(angle) * centerRadius;
      const z = Math.sin(angle) * centerRadius;
      const stand = new THREE.Group();
      stand.position.set(x, 0, z);
      stand.rotation.y = -angle + Math.PI / 2;

      const lowerWall = makeBox(12.6, 1.35, 0.5, materials.stone, 0, 0.68, -2.8);
      const concourse = makeBox(12.8, 0.55, 6.4, materials.darkStone, 0, 0.28, 0.15);
      const rearWall = makeBox(12.8, 2.4, 0.52, materials.stone, 0, 2.1, 3.18);
      stand.add(concourse, lowerWall, rearWall);

      for (let arch = 0; arch < 4; arch += 1) {
        const archX = -4.8 + arch * 3.2;
        const leftColumn = makeBox(0.28, 1.42, 0.62, materials.darkStone, archX - 0.74, 0.72, -3.12);
        const rightColumn = makeBox(0.28, 1.42, 0.62, materials.darkStone, archX + 0.74, 0.72, -3.12);
        const archTop = makeBox(1.78, 0.34, 0.64, materials.darkStone, archX, 1.31, -3.14);
        const shadowGap = makeBox(1.1, 0.88, 0.045, materials.fur, archX, 0.66, -3.47);
        stand.add(leftColumn, rightColumn, archTop, shadowGap);
      }

      for (let row = 0; row < 5; row += 1) {
        const y = 0.82 + row * 0.45;
        const zRow = -1.65 + row * 0.82;
        const bench = makeBox(12.2 - row * 0.35, 0.2, 0.38, row % 2 ? materials.paleWood : materials.wood, 0, y, zRow);
        const riser = makeBox(12.35 - row * 0.35, 0.5, 0.3, materials.stone, 0, y - 0.18, zRow + 0.28);
        stand.add(bench, riser);
      }

      for (let merlon = 0; merlon < 7; merlon += 1) {
        const block = makeBox(0.72, 0.58, 0.42, materials.stone, -5.1 + merlon * 1.7, 3.58, 3.15);
        stand.add(block);
      }

      for (let col = 0; col < 11; col += 1) {
        for (let row = 0; row < 5; row += 1) {
          if ((col + row + section) % 6 === 0) {
            continue;
          }
          const lx = -5.0 + col;
          const lz = -1.72 + row * 0.82;
          const local = new THREE.Vector3(lx, 1.02 + row * 0.45, lz);
          local.applyAxisAngle(up, stand.rotation.y);
          seats.push({
            x: x + local.x, y: local.y, z: z + local.z, angle: stand.rotation.y,
            variant: (col + row + section) % crowdMaterials.length, phase: section + col * .7 + row
          });
        }
      }

      addArenaObject(stand);
    }
    game.crowd = createCrowd(valleyFolk, crowdMaterials, seats);
    addArenaObject(game.crowd.group);
  }

  function setupArenaGates() {
    game.gates.length = 0;
    const gateAngles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
    const recess = new THREE.MeshBasicMaterial({color: 0x0b1528});
    for (let i = 0; i < gateAngles.length; i += 1) {
      const angle = gateAngles[i];
      const gate = new THREE.Group();
      const radial = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
      const centerRadius = arenaRadius + 2.5;
      gate.position.set(radial.x * centerRadius, 0, radial.z * centerRadius);
      gate.rotation.y = -angle + Math.PI / 2;

      // The tunnel opens onto the courtyard. The back wall sits behind
      // the spawning lanes so nobody passes through a closed portcullis.
      const path = makeBox(4.5, 0.04, 13.8, materials.dirt, 0, -0.011, -1.1);
      const ceiling = makeBox(5.3, 0.54, 6.6, materials.darkStone, 0, 3.78, 2.3);
      const tunnelDark = makeBox(5, 3.6, 0.2, recess, 0, 1.8, 5.63);
      gate.add(path, ceiling, tunnelDark);
      for (const side of [-1, 1]) {
        gate.add(makeBox(1.05, 3.65, 6.1, materials.stone, side * 2.92, 1.82, 2.59));
        for (let i = 0; i < 3; i++) {
          gate.add(makeBox(0.13, 3.51, 0.27, materials.iron, side * 2.36, 1.755, i * 2.1));
          gate.add(makeBox(0.16, 0.67, 0.24, materials.fireCore, side * 2.31, 2.25, i * 2.1));
        }
      }

      addArenaObject(gate);

      game.gates.push({
        angle,
        startRadius: arenaRadius + 6.3,
        targetRadius: arenaRadius - 7.2
      });
    }
  }

  function setupArena() {
    setupSkyDetails();
    setupGrandstands();

    addArenaObject(courtyard(THREE, 44, seededRandom("crownring-pavers")));
    setupArenaGates();
    game.gateArt = heraldry({
      THREE, group: game.arenaGroup, gates: game.gates, materials,
      box: makeBox, cylinder: makeCylinder, cone: makeCone
    });

    // Hang the bell on the north tower, outside the playable circle.
    const yieldBell = new THREE.Group();
    yieldBell.position.set(3.5, 0, -24.47);
    yieldBell.add(makeBox(0.14, 0.14, 0.74, materials.wood, 0, 1.83, -0.1));
    yieldBell.add(makeCylinder(0.16, 0.31, 0.43, 12, materials.gold, 0, 1.56, 0.13));
    yieldBell.add(makeCylinder(0.31, 0.37, 0.08, 12, materials.gold, 0, 1.35, 0.13));
    yieldBell.add(makeSphere(0.082, materials.iron, 0, 1.29, 0.13));
    addArenaObject(yieldBell);
  }

  // ---------------------------------------------------------------------
  // Kit weapon factory. Builds the held weapon mesh for a given equipment id
  // in pivot-local space (knight: blade toward -Z; wizard: shaft along +Y;
  // ranger: stave plane Y-Z, string toward +Z). Used by the local player and
  // remote player models so equipped kits are visible to everyone.
  // ---------------------------------------------------------------------
  function buildSwordTip(radiusAcrossFlats, bladeEndZ, material) {
    // 4-sided cone whose square base matches the blade cross-section and
    // whose apex points away from the hilt, joined flush at bladeEndZ.
    const tip = makeCylinder(0.0, radiusAcrossFlats * Math.SQRT2, 0.24, 4, material, 0, 0, bladeEndZ - 0.12);
    tip.rotation.x = -Math.PI / 2;
    tip.rotation.y = Math.PI / 4;
    return tip;
  }

  // Raised gold wings and an inset lozenge echo the shield's eight-ray boss.
  function inlayGuard(weapon, enamel) {
    const guard = crestRelief(cachedPrimitiveGeometry, [
      [-0.326, 0.081], [-0.239, -0.037], [-0.08, -0.04], [0, -0.111], [0.08, -0.04], [0.239, -0.037],
      [0.326, 0.081], [0.218, 0.042], [0.08, 0.034], [0, 0.138], [-0.08, 0.034], [-0.218, 0.042]
    ], materials.gold, 0.068);
    guard.rotation.x = -Math.PI / 2;
    guard.position.z = -0.26;
    const jewel = addShadow(new THREE.Mesh(cachedPrimitiveGeometry("guard-jewel", [], () => new THREE.OctahedronGeometry(0.082)), enamel));
    jewel.position.z = -0.26;
    jewel.scale.set(0.75, 1, 1.36);
    weapon.add(guard, jewel);
  }

  function buildKnightWeapon(weaponId) {
    const weapon = new THREE.Group();
    if (weaponId === "knight_rimeguard_falchion") {
      const grip = makeCylinder(.05, .05, .44, 8, materials.royalBlue, 0, 0, -.08);
      grip.rotation.x = Math.PI / 2;
      const blade = crestRelief(cachedPrimitiveGeometry,
        [[-.043, 0], [-.073, .98], [-.145, 1.22], [-.21, 1.63], [.085, 1.26], [.096, .99], [.043, 0]],
        materials.wizardTrim, .052);
      const back = crestRelief(cachedPrimitiveGeometry,
        [[-.025, 0], [-.05, .95], [-.135, 1.41], [.022, 1.13], [.025, 0]], materials.steel, .074);
      for (const plate of [blade, back]) {
        plate.rotation.x = -Math.PI / 2;
        plate.position.z = -.26;
      }
      inlayGuard(weapon, materials.royalBlue);
      weapon.add(grip, blade, back, makeSphere(.078, materials.gold, 0, 0, .16));
      return weapon;
    }
    if (weaponId === "knight_crownring_maul") {
      const haft = makeCylinder(0.05, 0.055, 1.5, 8, materials.wood, 0, 0, -0.55);
      haft.rotation.x = Math.PI / 2;
      const head = makeBox(0.3, 0.3, 0.42, materials.iron, 0, 0, -1.42);
      const bandFront = makeBox(0.33, 0.33, 0.06, materials.gold, 0, 0, -1.58);
      const bandBack = makeBox(0.33, 0.33, 0.06, materials.gold, 0, 0, -1.26);
      const stud = makeCylinder(0.0, 0.09, 0.16, 4, materials.steel.clone(), 0, 0, -1.71);
      stud.rotation.x = -Math.PI / 2;
      stud.rotation.y = Math.PI / 4;
      const pommel = makeSphere(0.08, materials.iron, 0, 0, 0.17);
      weapon.add(haft, head, bandFront, bandBack, stud, pommel);
      for (const side of [-1, 1]) {
        const cheek = makeCylinder(0.217, 0.166, 0.123, 8, materials.steel, 0, side * 0.184, -1.42);
        cheek.rotation.x = side < 0 ? Math.PI : 0;
        weapon.add(cheek);
      }
      return weapon;
    }
    if (weaponId === "knight_roadwarden_blade") {
      const grip = makeCylinder(0.05, 0.05, 0.45, 8, materials.darkLeather, 0, 0, -0.1);
      grip.rotation.x = Math.PI / 2;
      const blade = makeBox(0.085, 0.085, 1.7, materials.steel, 0, 0, -0.95);
      const fuller = makeBox(0.022, 0.015, 1.2, materials.blue, 0, 0.05, -0.92);
      const tip = buildSwordTip(0.0425, -1.8, materials.steel);
      inlayGuard(weapon, materials.wizardTrim);
      const pommel = makeSphere(0.085, materials.gold, 0, 0, 0.17);
      weapon.add(grip, blade, fuller, tip, pommel);
      return weapon;
    }
    if (weaponId === "knight_briarfall_hookblade") {
      const grip = makeCylinder(0.052, 0.052, 0.45, 8, materials.leather, 0, 0, -0.1);
      grip.rotation.x = Math.PI / 2;
      const blade = makeBox(0.08, 0.08, 1.25, materials.steel, 0, 0, -0.73);
      const tip = buildSwordTip(0.04, -1.355, materials.steel);
      const hook = makeBox(0.07, 0.26, 0.09, materials.steel.clone(), 0, 0.14, -1.24);
      hook.rotation.x = -0.55;
      inlayGuard(weapon, materials.cactus);
      const pommel = makeSphere(0.085, materials.cactus, 0, 0, 0.17);
      weapon.add(grip, blade, tip, hook, pommel);
      return weapon;
    }
    // knight_arming_sword (default)
    const grip = makeCylinder(0.055, 0.055, 0.45, 8, materials.wood, 0, 0, -0.1);
    grip.rotation.x = Math.PI / 2;
    const blade = makeBox(0.09, 0.09, 1.55, materials.steel, 0, 0, -0.88);
    const fuller = makeBox(0.025, 0.015, 1.04, materials.iron, 0, 0.052, -0.86);
    const tip = buildSwordTip(0.045, -1.655, materials.steel);
    inlayGuard(weapon, materials.cloth);
    const pommel = makeSphere(0.09, materials.gold, 0, 0, 0.17);
    weapon.add(grip, blade, fuller, tip, pommel);
    return weapon;
  }

  function arcaneGem(material, y, radius) {
    const crystal = addShadow(new THREE.Mesh(
      cachedPrimitiveGeometry("arcane-gem", [radius], () => new THREE.OctahedronGeometry(radius)),
      material.clone()
    ));
    crystal.position.y = y;
    crystal.scale.y = 1.36;
    return crystal;
  }

  function halo(y, radius, material) {
    const frame = addShadow(new THREE.Mesh(
      cachedPrimitiveGeometry("arcane-halo", [radius], () => new THREE.TorusGeometry(radius, 0.023, 5, 8)),
      material
    ));
    frame.position.y = y;
    return frame;
  }

  function buildWizardWeapon(weaponId) {
    const weapon = new THREE.Group();
    if (weaponId === "wizard_rimeglass_staff") {
      const shaft = makeCylinder(.045, .06, 1.8, 8, materials.royalBlue, 0, .22, 0);
      const setting = makeCylinder(.135, .064, .22, 6, materials.gold, 0, 1.09, 0);
      const gem = arcaneGem(materials.lightningCore, 1.395, .13);
      gem.scale.y = 1.9;
      const ring = halo(1.395, .211, materials.wizardTrim);
      ring.scale.y = 1.41;
      for (const side of [-1, 1]) {
        const shard = makeCylinder(0, .065, .405, 5, materials.wizardTrim, side * .187, 1.303, 0);
        shard.rotation.z = -side * .58;
        weapon.add(shard);
      }
      const glow = new THREE.PointLight(0x98eaff, 1.3, 6, 1.8);
      glow.position.set(0, 1.39, 0);
      weapon.add(shaft, setting, gem, ring, glow);
      return weapon;
    }
    if (weaponId === "wizard_stormcall_rod") {
      const shaft = makeCylinder(0.05, 0.06, 1.35, 10, materials.iron, 0, 0.1, 0);
      const cap = makeCylinder(0.13, 0.09, 0.16, 12, materials.gold, 0, 0.82, 0);
      const orb = arcaneGem(materials.lightningCore, 1.02, 0.192);
      for (let i = 0; i < 4; i += 1) {
        const angle = (i / 4) * TAU;
        const spike = makeCylinder(0.0, 0.04, 0.22, 5, materials.iron, Math.cos(angle) * 0.2, 1.06, Math.sin(angle) * 0.2);
        spike.rotation.z = Math.cos(angle) * -0.9;
        spike.rotation.x = Math.sin(angle) * 0.9;
        weapon.add(spike);
      }
      const glow = new THREE.PointLight(0x9fd3ff, 1.8, 7, 1.7);
      glow.position.set(0, 1.02, 0);
      weapon.add(shaft, cap, orb, glow);
      return weapon;
    }
    if (weaponId === "wizard_wayfinder_focus") {
      const shaft = makeCylinder(0.042, 0.052, 1.86, 10, materials.paleWood, 0, 0.24, 0);
      const cap = makeCylinder(0.14, 0.09, 0.18, 12, materials.gold, 0, 1.2, 0);
      const ringA = halo(1.45, 0.252, materials.gold);
      const ringB = halo(1.45, 0.211, materials.wizardTrim);
      ringB.rotation.z = Math.PI / 8;
      const crystal = arcaneGem(materials.fireCore, 1.45, 0.108);
      const glow = new THREE.PointLight(0xffd166, 1.3, 6, 1.8);
      glow.position.set(0, 1.42, 0);
      weapon.add(shaft, cap, ringA, ringB, crystal, glow);
      return weapon;
    }
    if (weaponId === "wizard_briar_focus") {
      const shaft = makeCylinder(0.045, 0.058, 1.7, 9, materials.wood, 0, 0.18, 0);
      const orb = arcaneGem(materials.wisp, 1.26, 0.16);
      const core = makeSphere(0.07, materials.wispCore.clone(), 0, 1.26, 0);
      for (let i = 0; i < 3; i += 1) {
        const angle = (i / 3) * TAU + 0.5;
        const thorn = makeCylinder(0.0, 0.035, 0.2, 5, materials.wood, Math.cos(angle) * 0.16, 1.14, Math.sin(angle) * 0.16);
        thorn.rotation.z = Math.cos(angle) * -0.85;
        thorn.rotation.x = Math.sin(angle) * 0.85;
        weapon.add(thorn);
      }
      const glow = new THREE.PointLight(0x5effbd, 1.3, 6, 1.8);
      glow.position.set(0, 1.26, 0);
      weapon.add(shaft, orb, core, glow);
      return weapon;
    }
    // wizard_oak_staff (default)
    const shaft = makeCylinder(0.045, 0.055, 1.86, 10, materials.wood, 0, 0.24, 0);
    const cap = makeCylinder(0.16, 0.1, 0.2, 12, materials.gold, 0, 1.2, 0);
    const crystal = arcaneGem(materials.lightning, 1.433, 0.137);
    const core = arcaneGem(materials.lightningCore, 1.433, 0.079);
    const crystalRing = halo(1.433, 0.235, materials.gold);
    crystalRing.scale.y = 1.14;
    weapon.add(core);
    const glow = new THREE.PointLight(0x7ae8ff, 1.35, 6, 1.8);
    glow.position.set(0, 1.38, 0);
    weapon.add(shaft, cap, crystal, crystalRing, glow);
    return weapon;
  }

  function buildRangerWeapon(weaponId) {
    const weapon = new THREE.Group();
    const recurve = weaponId === "ranger_crownring_recurve";
    const briar = weaponId === "ranger_briarstring_bow";
    const road = weaponId === "ranger_roadwarden_bow";
    const snowfin = weaponId === "ranger_snowfin_bow";
    const staveMaterial = snowfin ? materials.royalBlue : recurve || road ? materials.wood : briar ? materials.cactus : materials.paleWood;
    const tipMaterial = snowfin ? materials.wizardTrim : recurve ? materials.gold : road ? materials.steel : materials.rangerTrim.clone();
    const stave = new THREE.Mesh(new THREE.TorusGeometry(0.58, recurve ? 0.042 : 0.035, 8, 20, Math.PI * 0.62), staveMaterial);
    stave.rotation.set(0, Math.PI / 2, -Math.PI * 0.31);
    stave.position.z = 0.48;
    addShadow(stave);
    const grip = makeCylinder(0.05, 0.05, 0.26, 8, materials.leather, 0, 0, -0.1);
    // Two cached unit boxes follow the tip-to-hand segments of a real V draw.
    const upperString = makeBox(0.012, 1, 0.012, briar ? materials.rope : materials.bone, 0, 0.24, 0.15);
    const lowerString = makeBox(0.012, 1, 0.012, briar ? materials.rope : materials.bone, 0, -0.24, 0.15);
    upperString.scale.y = 0.48;
    lowerString.scale.y = 0.48;
    // Nocked shaft stays on the animated string until the projectile takes over.
    const arrow = new THREE.Group();
    const shaft = makeCylinder(.014, .018, .88, 6, materials.wood, 0, .44, 0);
    const point = makeCylinder(0, .068, .176, 4, materials.steel, 0, .935, 0);
    const vane = makeBox(.026, .148, .085, materials.bone, 0, .122, 0);
    arrow.add(shaft, point, vane);
    arrow.visible = false;
    weapon.add(arrow);
    const stringCenter = new THREE.Vector3(0, 0, 0.15);
    weapon.userData.bowString = {
      upper: upperString, lower: lowerString, center: stringCenter, drawAmount: 0, arrow,
      gripOptions: { side: 1, point: stringCenter }
    };
    // Gold nocks are attached outside the string endpoints so the animated
    // draw remains a single uninterrupted V in every pose.
    for (const side of [-1, 1]) {
      const leaf = makeCylinder(0, recurve ? 0.078 : 0.054, recurve ? 0.256 : 0.172, 4, tipMaterial, 0, side * 0.549, 0.134);
      leaf.rotation.x = side > 0 ? -0.32 : Math.PI + 0.32;
      const ferrule = makeCylinder(0.059, 0.059, 0.046, 8, materials.gold, 0, side * 0.138, -0.084);
      ferrule.rotation.x = side * 0.24;
      weapon.add(leaf, ferrule);
      if (snowfin) {
        const fin = crestRelief(cachedPrimitiveGeometry, [[0, .15], [.09, .32], [.18, .41], [.18, .6],
          [.11, .51], [.06, .44], [.05, .33], [-.048, .29]], materials.wizardTrim, .027);
        fin.rotation.y = Math.PI / 2;
        fin.scale.y = side;
        fin.position.z = -.1;
        weapon.add(fin);
      }
      if (road) {
        // A steel band wraps each limb, clear of the moving string.
        const band = makeCylinder(.048, .048, .076, 8, materials.steel, 0, side * .351, .018);
        band.rotation.x = side * .65;
        weapon.add(band);
      }
    }
    const upperTip = makeSphere(recurve ? 0.055 : 0.045, tipMaterial, 0, 0.48, 0.15);
    const lowerTip = makeSphere(recurve ? 0.055 : 0.045, tipMaterial, 0, -0.48, 0.15);
    weapon.add(stave, grip, upperString, lowerString, upperTip, lowerTip);
    if (briar) {
      for (const y of [0.3, -0.3]) {
        const thorn = makeCylinder(0.0, 0.028, 0.12, 5, materials.wood, 0, y, 0.02);
        thorn.rotation.x = -Math.PI / 2;
        weapon.add(thorn);
      }
    }
    return weapon;
  }

  function buildSentinelWeapon(weaponId) {
    // Knight pivot convention: long axis along Z, business end toward -Z.
    const weapon = new THREE.Group();
    const partisan = weaponId === "sentinel_crownring_partisan";
    const haft = makeCylinder(0.04, 0.046, 2.1, 8, partisan ? materials.darkLeather : materials.wood, 0, 0, -0.4);
    haft.rotation.x = Math.PI / 2;
    const ferrule = makeCylinder(0.052, 0.058, 0.14, 8, materials.iron, 0, 0, 0.6);
    ferrule.rotation.x = Math.PI / 2;
    const collar = makeCylinder(0.056, 0.056, 0.18, 8, materials.iron, 0, 0, -1.32);
    collar.rotation.x = Math.PI / 2;
    weapon.add(haft, ferrule, collar);
    if (weaponId === "sentinel_glacier_trident") {
      const fork = crestRelief(cachedPrimitiveGeometry, [
        [0, .76], [.063, .51], [.039, .19], [.131, .26], [.19, .56], [.211, .19], [.04, .018],
        [0, -.05], [-.04, .018], [-.211, .19], [-.19, .56], [-.131, .26], [-.039, .19], [-.063, .51]
      ], materials.wizardTrim, .047);
      fork.rotation.x = -Math.PI / 2;
      fork.position.z = -1.41;
      const jewel = crestRelief(cachedPrimitiveGeometry, [[0, .27], [.088, .145], [0, .04], [-.088, .145]], materials.gold, .071);
      jewel.rotation.copy(fork.rotation);
      jewel.position.copy(fork.position);
      weapon.add(fork, jewel);
      return weapon;
    }
    if (partisan) {
      // Broad parade point with side lugs and a steward's tassel.
      const point = crestRelief(cachedPrimitiveGeometry,
        [[0, 0.74], [0.136, 0.244], [0.078, 0.12], [0.156, 0.014], [0, 0.032], [-0.156, 0.014], [-0.078, 0.12], [-0.136, 0.244]], materials.steel, 0.04);
      point.rotation.x = -Math.PI / 2;
      point.position.z = -1.413;
      const tip = crestRelief(cachedPrimitiveGeometry, [[0, 0.55], [0.044, 0.2], [0, 0.059], [-0.044, 0.2]], materials.gold, 0.072);
      tip.rotation.x = point.rotation.x;
      tip.position.z = point.position.z;
      const lugLeft = makeCylinder(0.0, 0.045, 0.2, 5, materials.gold, -0.11, 0, -1.44);
      lugLeft.rotation.z = Math.PI / 2;
      const lugRight = makeCylinder(0.0, 0.045, 0.2, 5, materials.gold, 0.11, 0, -1.44);
      lugRight.rotation.z = -Math.PI / 2;
      const tassel = makeBox(0.06, 0.2, 0.06, materials.cloth, 0, -0.14, -1.36);
      weapon.add(point, tip, lugLeft, lugRight, tassel);
      return weapon;
    }
    const bill = weaponId === "sentinel_briarfall_bill";
    if (bill || weaponId === "sentinel_roadwarden_glaive") {
      // An inward hook on the bill and a broad cutting edge on the glaive.
      const outline = bill
        ? [[-.055, 0], [-.055, .48], [0, .65], [.052, .44], [.22, .35], [.27, .24], [.2, .08], [.16, .23], [.06, .25], [.05, 0]]
        : [[-.055, 0], [-.16, .13], [-.21, .32], [-.17, .47], [-.05, .64], [.057, .36], [.05, 0]];
      const inlay = bill
        ? [[0, .31], [.026, .39], [.2, .32], [.215, .27]]
        : [[-.055, .09], [-.14, .22], [-.15, .36], [-.08, .51], [-.087, .32]];
      for (const plate of [
        crestRelief(cachedPrimitiveGeometry, outline, materials.steel, .04),
        crestRelief(cachedPrimitiveGeometry, inlay, bill ? materials.cactus : materials.gold, .055)
      ]) {
        plate.rotation.x = -Math.PI / 2;
        plate.position.z = -1.4;
        weapon.add(plate);
      }
      return weapon;
    }
    // Ironshod Halberd: spike, axe blade, back hook.
    const spike = makeBox(0.07, 0.04, 0.32, materials.steel, 0, 0, -1.58);
    const tip = buildSwordTip(0.035, -1.74, materials.steel);
    const blade = crestRelief(cachedPrimitiveGeometry, [
      [0, 0.102], [-0.139, 0.104], [-0.352, 0.298], [-0.432, 0.098], [-0.424, -0.128],
      [-0.302, -0.321], [-0.214, -0.139], [-0.116, -0.066], [0, -0.048]
    ], materials.steel, 0.044);
    blade.rotation.x = -Math.PI / 2;
    blade.position.z = -1.36;
    const bladeEdge = crestRelief(cachedPrimitiveGeometry, [
      [-0.352, 0.298], [-0.432, 0.098], [-0.424, -0.128], [-0.302, -0.321], [-0.351, -0.11], [-0.357, 0.073]
    ], materials.gold, 0.061);
    bladeEdge.rotation.x = blade.rotation.x;
    bladeEdge.position.z = blade.position.z;
    const backSpike = makeCylinder(0.0, 0.04, 0.22, 5, materials.steel.clone(), 0.15, 0, -1.36);
    backSpike.rotation.z = -Math.PI / 2;
    weapon.add(spike, tip, blade, bladeEdge, backSpike);
    return weapon;
  }

  function buildWeaponModel(weaponId) {
    const definition = equipmentDefs[weaponId];
    const character = definition ? definition.character : "knight";
    if (definition?.affix) {
      const model = buildMarketWeapon(character, definition.affix, {materials,makeBox,makeCylinder});
      if (character === "knight" || character === "sentinel") {
        model.userData.tipZ = new THREE.Box3().setFromObject(model, true).min.z;
      }
      return model;
    }
    if (character === "wizard") {
      return buildWizardWeapon(weaponId);
    }
    if (character === "ranger") {
      return buildRangerWeapon(weaponId);
    }
    const model = character === "sentinel" ? buildSentinelWeapon(weaponId) : buildKnightWeapon(weaponId);
    // Measure once in the unparented model's own coordinates. A short
    // blade and a long partisan must leave different strokes.
    model.userData.tipZ = new THREE.Box3().setFromObject(model, true).min.z;
    return model;
  }

  function localWeaponPivot() {
    return player.swordPivot || player.staffPivot || player.bowPivot;
  }

  function refreshLocalWeaponModel() {
    const pivot = localWeaponPivot();
    if (!pivot) {
      return;
    }
    if (player.weaponGroup) {
      pivot.remove(player.weaponGroup);
    }
    player.weaponGroup = buildWeaponModel(equippedWeapon());
    pivot.add(player.weaponGroup);
  }

  // Hero silhouettes, hand targets and effects are identical for previews,
  // the controlled character and co-op allies. Only the equipment ID and
  // party trim are supplied by the caller.
  const SENTINEL_HALBERD_REST = { x: 1.08, y: 0, z: -0.08 };

  function createHeroDetails(group, character, weaponId, palette = null) {
    const parts = sculptHero(group, character, palette, { materials, cachedPrimitiveGeometry, makeCylinder, makeBox });
    const knight = character === "knight", wizard = character === "wizard";
    const ranger = character === "ranger", sentinel = character === "sentinel";
    const weaponPivot = new THREE.Group();
    if (knight) {
      weaponPivot.position.set(0.7, 1.27, -0.05);
      weaponPivot.rotation.set(-0.22, -0.24, -0.42);
    } else if (wizard) {
      weaponPivot.position.set(0.64, 1.02, -0.08);
      weaponPivot.rotation.set(0.08, 0, -0.16);
    } else if (ranger) {
      // Carry the bow clear of the cloak so the silhouette reads from behind.
      weaponPivot.scale.y = 1.32;
      weaponPivot.position.set(-0.7, 1, -0.08);
      weaponPivot.rotation.set(0, -0.3, -0.06);
    } else {
      weaponPivot.position.set(0.66, 1.12, -0.04);
      weaponPivot.rotation.set(SENTINEL_HALBERD_REST.x, SENTINEL_HALBERD_REST.y, SENTINEL_HALBERD_REST.z);
    }
    const weaponGroup = buildWeaponModel(weaponId || defaultWeaponByCharacter[character]);
    weaponPivot.add(weaponGroup);
    parts.motion.upper.add(weaponPivot);

    function effect(geometry, material, x, y, z, angle) {
      const mesh = new THREE.Mesh(geometry, material.clone());
      mesh.position.set(x, y, z);
      mesh.rotation.x = angle;
      mesh.visible = false;
      group.add(mesh);
      return mesh;
    }
    let resolveAura = null, castGlow = null, burstRing = null;
    if (knight) {
      resolveAura = effect(sunSeal(.78, .98, 12), materials.arcane, 0, 0.07, 0, -Math.PI / 2);
      resolveAura.material.color.setHex(0xffd889);
    } else if (wizard) {
      castGlow = effect(new THREE.OctahedronGeometry(0.162), materials.lightningCore, -0.52, 1.05, -0.18, 0);
      burstRing = effect(sunSeal(.65, .82, 8), materials.arcane, 0, 0.08, 0, Math.PI / 2);
    }
    const hitFlash = effect(sunSeal(.42, .5, 7), materials.hit, 0, 1.55, -0.63, Math.PI / 2);
    const nameTagY = wizard ? 3.36 : knight ? 3.22 : 3.02;
    return { ...parts, weaponGroup, weaponPivot, resolveAura, castGlow, burstRing, hitFlash, nameTagY };
  }

  function dressPlayer(character) {
    const group = new THREE.Group();
    group.position.copy(player.position);
    const { weaponPivot, nameTagY, ...parts } = createHeroDetails(group, character, equippedWeapon(character));
    Object.assign(player, parts, {
      group,
      swordBlade: null,
      swordPivot: character === "knight" || character === "sentinel" ? weaponPivot : null,
      staffPivot: character === "wizard" ? weaponPivot : null,
      bowPivot: character === "ranger" ? weaponPivot : null
    });
    scene.add(group);
  }

  function createKnight() {
    dressPlayer("knight");
  }

  function createWizard() {
    dressPlayer("wizard");
  }

  function createRanger() {
    dressPlayer("ranger");
  }

  function createSentinel() {
    dressPlayer("sentinel");
  }

  const alignArmGrip = createArmGripSolver({ THREE });
  const rightWeaponGrip = { side: 1, point: { x: 0, y: 0, z: -0.1 } };
  const rightShaftGrip = { side: 1 };
  const leftBowGrip = { side: -1, point: { x: 0, y: 0, z: -0.1 } };
  const leftShieldGrip = { side: -1, point: { x: 0, y: -0.15, z: 0 } };
  const rightAxeGrip = { side: 1, point: { x: 0, y: 0, z: -0.2 } };
  const rightBoneGrip = { side: 1, point: { x: 0, y: 0, z: -0.4 } };

  function updateEnemyGrips(enemy) {
    if (enemy.rightArm?.userData.gripRig) {
      alignArmGrip(enemy.rightArm, enemy.weaponPivot, enemy.type === "bonewarden" ? rightBoneGrip : rightAxeGrip);
    }
  }

  function updateCharacterGrips(actor) {
    const pivot = actor.weaponPivot || actor.bowPivot || actor.staffPivot || actor.swordPivot;
    if (actor.character === "ranger") {
      alignArmGrip(actor.leftArm, pivot, leftBowGrip);
      for (const weapon of pivot?.children || []) {
        const string = weapon.userData.bowString;
        if (string?.holding) alignArmGrip(actor.rightArm, weapon, string.gripOptions);
        if (string) break;
      }
    } else {
      alignArmGrip(actor.rightArm, pivot, actor.character === "knight" ? rightWeaponGrip : rightShaftGrip);
      if (actor.character === "knight") alignArmGrip(actor.leftArm, actor.shieldPivot, leftShieldGrip);
      else if (actor.motion?.offHand) alignArmGrip(actor.leftArm, actor.motion.upper, actor.motion.offHand);
    }
  }

  function setPlayerCharacter(character, resetVitals = true) {
    resetTechnique(player);
    game.selectedCharacter = character;
    player.character = character;
    if (player.group) {
      scene.remove(player.group);
    }
    player.bowPivot = null;
    player.quiver = null;

    if (character === "wizard") {
      createWizard();
    } else if (character === "ranger") {
      createRanger();
    } else if (character === "sentinel") {
      createSentinel();
    } else {
      createKnight();
    }
    updateCharacterGrips(player);
    applyProgressionStats(resetVitals);
    game.exploration.xp = getCharacterProgress(character).xp;

    if (resetVitals) {
      player.attacking = false;
      player.attackTimer = 0;
      player.blocking = false;
      player.blockHeld = false;
      player.utilityCooldown = 0;
      player.payoffCooldown = 0;
      player.resolveTimer = 0;
      player.rollTimer = 0;
    }

    updateCharacterUi();
  }

  function specialAbilityId(key = characterKey(player.character)) {
    return key === "wizard" ? "potion" : key === "ranger" ? "pierce" : key === "sentinel" ? "moulinet" : "bash";
  }

  function utilityAbilityId(key = characterKey(player.character)) {
    return key === "wizard" ? "frostbind" : key === "ranger" ? "parting" : key === "sentinel" ? "hook" : "resolve";
  }

  function payoffAbilityId(key = characterKey(player.character)) {
    return key === "wizard" ? "stormcrown" : key === "ranger" ? "heartseeker" : key === "sentinel" ? "skewer" : "sweep";
  }

  function setAbilityLock(icon, ability) {
    const locked = !hasAbility(ability);
    const horse = isPlayerMounted() && game.exploration.horse;
    if (!locked && horse && !game.exploration.sky?.air && (icon !== attackIcon || horse.run?.fill !== 1)) {
      const primary = icon === attackIcon;
      icon.classList.add("locked");
      icon.dataset.lock = primary ? "GALLOP" : "ON FOOT";
      icon.title = primary ? "Gallop " + runDistance + " m to strike" : "Dismount to use " + abilityDisplayName(ability);
      return;
    }
    icon.classList.toggle("locked", locked);
    icon.dataset.lock = locked ? "LV " + abilityUnlockLevel(ability) : "";
    icon.title = locked ? abilityDisplayName(ability) + " unlocks at level " + abilityUnlockLevel(ability) : abilityDisplayName(ability);
  }

  function updateAbilityLocks() {
    const key = characterKey(player.character);
    setAbilityLock(attackIcon, key === "wizard" ? "lightning" : key === "ranger" ? "arrow" : key === "sentinel" ? "thrust" : "slash");
    setAbilityLock(blockIcon, key === "wizard" ? "burst" : key === "ranger" ? "roll" : key === "sentinel" ? "shove" : "block");
    setAbilityLock(potionIcon, specialAbilityId(key));
    setAbilityLock(utilityIcon, utilityAbilityId(key));
    setAbilityLock(payoffIcon, payoffAbilityId(key));
  }

  // One transform write + (rarely) one text write per slot per frame; no layout reads.
  function updateCooldownOverlay(fill, timeText, remaining, duration, activeRemaining = 0) {
    const cooling = remaining > 0 && duration > 0;
    const pct = cooling ? clamp(remaining / duration, 0, 1) : 0;
    fill.style.transform = "scaleY(" + pct.toFixed(3) + ")";
    const label = activeRemaining > 0 ? String(Math.ceil(activeRemaining)) : cooling ? String(Math.ceil(remaining)) : "";
    if (timeText.textContent !== label) {
      timeText.textContent = label;
    }
  }

  function characterDisplayName(character = player.character) {
    const key = characterKey(character);
    return key === "wizard" ? "Wizard" : key === "ranger" ? "Ranger" : key === "sentinel" ? "Sentinel" : "Knight";
  }

  function getStartButtonText() {
    if (game.menuPhase === "trialSetup") return "Enter as " + characterDisplayName();
    const prefix = game.menuPhase === "joinReady" ? "Join as " : "Play as ";
    return prefix + characterDisplayName();
  }

  function updateModeDescription() {
    overlayCopy.textContent = "Step out from the homestead, meet villagers, take quests, and roam the wilds.";
  }

  function setGameMode(mode) {
    mode = "exploration";
    game.mode = mode;
    startButton.textContent = getStartButtonText();
    updateModeDescription();
    if (online.connected) {
      updateOnlineStatus("Connected");
    }
    updateSessionMenu();
  }

  function updateCharacterUi() {
    const key = characterKey(player.character);
    const wizard = key === "wizard";
    const ranger = key === "ranger";
    const sentinel = key === "sentinel";
    hud.classList.toggle("wizard-mode", wizard);
    hud.classList.toggle("ranger-mode", ranger);
    hud.classList.toggle("sentinel-mode", sentinel);
    classLabel.textContent = characterDisplayName();
    statusPanel.dataset.hero = key;
    resourceLabel.textContent = wizard ? "Magica" : ranger ? "Focus" : sentinel ? "Vigor" : "Guard";
    statusPanel.setAttribute("aria-label", characterDisplayName() + " status");
    startButton.textContent = getStartButtonText();
    const { abilities } = helpClassGuide.find(entry => entry.character === key);
    const slots = ["attack", "secondary", "special", "utility", "payoff"];
    const icons = [attackIcon, blockIcon, potionIcon, utilityIcon, payoffIcon];
    for (const [i, { id, keys, touch }] of abilities.entries()) {
      const svg = actionIcons[id];
      const cooldown = i ? '<span class="cooldown-fill"></span><span class="cooldown-time"></span>' : "";
      icons[i].innerHTML = svg + '<span class="keybind"></span>' + cooldown;
      icons[i].dataset.label = abilityDisplayName(id);
      icons[i].dataset.shortLabel = touch;
      setPromptText(icons[i].querySelector(".keybind"), padLabels ? padLabels[skillButtons[i]] : keys);
      const button = touchButtons.find(button => button.dataset.touchAction === slots[i]);
      button.innerHTML = svg + '<span class="touch-label">' + touch + '</span><span class="touch-state"></span>' + cooldown;
    }
    potionIcon.hidden = false;
    utilityCooldownFill = utilityIcon.querySelector(".cooldown-fill");
    utilityCooldownTime = utilityIcon.querySelector(".cooldown-time");
    payoffCooldownFill = payoffIcon.querySelector(".cooldown-fill");
    payoffCooldownTime = payoffIcon.querySelector(".cooldown-time");
    const drink = touchButtons.find(button => button.dataset.touchAction === "drink");
    drink.innerHTML = actionIcons.potion + '<span class="touch-label">Drink</span><span class="touch-state"></span>';
    characterCards.forEach(card => {
      const selected = card.dataset.character === player.character;
      card.classList.toggle("selected", selected);
      card.setAttribute("aria-checked", selected ? "true" : "false");
    });
    updateAbilityLocks();
  }

  function updateOnlineStatus(text) {
    if (onlineStatus.textContent !== text) onlineStatus.textContent = text;
  }

  function sessionIsActive() {
    return game.state === "playing" || game.state === "paused" || game.pausedFromPlay;
  }

  function simulationActive() {
    return game.state === "playing" || (game.state === "paused" && online.connected);
  }

  function sanitizeRoomPhase(phase) {
    return [
      "lobby",
      "loading",
      "exploration",
      "arena-active",
      "arena-intermission",
      "closing",
      "abandoned"
    ].includes(phase) ? phase : "lobby";
  }

  function currentRoomPhase() {
    if (online.role === "host" && !online.connected && !roomIsOpen()) {
      return "lobby";
    }
    if (arenaActivityActive()) {
      return game.exploration.arenaActivity.phase === "intermission" ? "arena-intermission" : "arena-active";
    }
    if (game.state === "playing" || game.state === "paused") {
      return "exploration";
    }
    if (online.connected) {
      return online.role === "join" ? sanitizeRoomPhase(online.roomPhase) : "lobby";
    }
    return "lobby";
  }

  function roomPhaseLabel(phase = currentRoomPhase()) {
    const safePhase = sanitizeRoomPhase(phase);
    if (safePhase === "arena-active") return "Arena active";
    if (safePhase === "arena-intermission") return "Arena intermission";
    if (safePhase === "exploration") return "Exploration";
    if (safePhase === "loading") return "Loading";
    if (safePhase === "closing") return "Closing";
    if (safePhase === "abandoned") return "Host disconnected";
    return "Lobby";
  }

  function roomIsOpen() {
    return !!online.topic && (online.connected || sessionIsActive());
  }

  function setSessionNote(text) {
    sessionNote.textContent = text || "";
    sessionNote.hidden = !text;
  }

  const fieldGuide = createFieldGuide({
    tabs: document.getElementById("helpTabs"), body: helpBody,
    hero(character) {
      const fresh = game.menuPhase === "soloSetup" && !LOCAL_GOD_MODE;
      const weaponId = fresh ? defaultWeaponByCharacter[character] : equippedWeapon(character);
      const perks = fresh ? [] : getCharacterProgress(character).perks;
      return {
        level: fresh ? 1 : getCharacterLevel(character), unlocked: LOCAL_GOD_MODE,
        weaponId, perks, kits: fresh ? [weaponId] : availableEquipmentForCharacter(character),
        apparel: fresh ? [] : getCharacterProgress(character).unlockedApparel,
        tuning: combatTuningFor(character, { weaponId, perks, level: fresh ? 1 : getCharacterLevel(character) })
      };
    },
    rewards: () => game.menuPhase === "soloSetup" ? [] : helpPermanentRewardItems.filter(item =>
      game.quests.some(q => q.title === item.label && (q.state === "done" || canTrackQuest(q, questPrerequisiteMet))) ||
      delves.some(plan => plan.name === item.label && progression.exploration.dungeonClears[plan.id]))
  });

  function openHelpPanel() {
    closeHandheldJournal();
    startCard.hidden = true;
    helpPanel.hidden = false;
    const saved = game.menuPhase === "landing" && savedActiveGame();
    fieldGuide.open(saved?.character || player.character, handheldMode, padLabels);
    playSfx("ui", 0.8);
  }

  function closeHelpPanel() {
    if (helpPanel.hidden) return;
    helpPanel.hidden = true;
    startCard.hidden = false;
    const trigger = game.menuPhase === "pause" ? document.getElementById("pauseHelp") : helpButton;
    if (!trigger.hidden) (handheldIsPortrait() ? orientationHelp : trigger).focus({ preventScroll: true });
  }

  function addRosterRow(name, detail, id = "") {
    const row = document.createElement("div");
    row.className = "roster-row";
    const label = document.createElement("span");
    label.textContent = name;
    row.appendChild(label);
    const role = document.createElement("em");
    role.textContent = detail;
    row.appendChild(role);
    if (online.role === "host" && id) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "kick-button";
      button.textContent = "Kick";
      button.setAttribute("aria-label", "Kick " + name);
      button.addEventListener("click", () => kickRemotePlayer(id));
      if (game.menuPhase !== "pause") role.remove();
      row.appendChild(button);
    }
    roomRosterList.appendChild(row);
  }

  function updateRoomRoster() {
    roomRoster.querySelector("strong").textContent = online.connected ? "Players · " + online.client.route : "Players";
    roomRosterList.replaceChildren();
    addRosterRow(player.name || "Player", online.role === "host" ? "Host" : "You");
    for (const [id, remote] of online.remotePlayers) {
      const host = game.menuPhase === "pause" && id === online.hostId ? "Host · " : "";
      addRosterRow(remote.nameTag ? remote.nameTag.text : "Player", host + characterDisplayName(remote.character), id);
    }
    const showRoster = !overlay.classList.contains("hidden")
      && (game.menuPhase === "hostSetup" || game.menuPhase === "joinReady" || game.menuPhase === "pause" || online.remotePlayers.size > 0)
      && (roomIsOpen() || online.remotePlayers.size > 0);
    roomRoster.hidden = !showRoster;
    if (handheldJournal.hidden) {
      const parent = game.menuPhase === "pause" ? document.getElementById("pauseParty") : startCard;
      if (roomRoster.parentNode !== parent) parent.append(roomRoster);
    }
    if (game.state === "paused") updatePause();
  }

  function activeCombatEffects() {
    const entries = [];
    if (player.resolveTimer > 0) {
      const reduction = Math.round((1 - combatTuningFor("knight").resolveDamageTaken) * 100);
      entries.push({ group:"active", label: "Warden's Resolve", value: "-" + reduction + "% damage, " + Math.ceil(player.resolveTimer) + "s" });
    }
    if (localPlayerInArenaActivity()) {
      const ring = game.exploration.arenaActivity;
      for (const id of ring.sigils) {
        const sigil = sigils[id];
        const value = id === "ward" && !ring.ward ? "Spent this wave" : sigil.text;
        entries.push({group:"active", label:sigil.name, value});
      }
    }
    return entries;
  }

  function activeEffectEntries() {
    const entries = [];
    if (localGodModeEnabled()) {
      entries.push({ label: "Local god mode", value: "All kits, mounts, tack, and abilities" });
    }
    entries.push(...activeCombatEffects());
    const kit = equipmentDefs[equippedWeapon()];
    const worn = apparelDefs[getCharacterProgress().equipment.apparel];
    if (worn) entries.push({ group:"gear", label: worn.name, value: worn.summary });
    if (kit && kit.summary && kit.summary !== "Balanced") {
      entries.push({ group:"gear", label: kit.name, value: kit.summary });
    }
    if (game.mode === "exploration" && progression && progression.exploration) {
      const craft = crafts[progression.exploration.ledger.trade];
      if (craft && !localPlayerInSharedActivity()) entries.push({group:"boon",label:craft.boon,value:craft.effect});
      const guide = helpClassGuide.find(c => c.character === player.character);
      const reduction = player.character === "wizard" ? wizardPotionTier().cooldown - player.potionCooldownMax : 0;
      entries.push(...heroBoons(guide, progression.exploration.boons || {}, reduction));
      const roads = game.exploration.roadBonus;
      if (roads && !localPlayerInSharedActivity()) entries.push({group:"boon", label:"Wind chimes", value:"+" + roads + "% road speed on foot"});
      const pet = familiars[selectedFamiliar(progression.exploration)];
      if (pet) entries.push({group:"gear", label:pet.name, value:pet.summary});
      for (const perkId of getCharacterProgress().perks || []) {
        const perk = perkDefs[perkId];
        if (perk) {
          entries.push({ label: perk.name, value: "Rank " + perkAtLevel(perkId, getCharacterLevel()).rank });
        }
      }
      const armor = barding[progression.exploration.purse.armor];
      if (armor) entries.push({ group:"gear", label:armor.name, value:armor.summary });
      if (isPlayerMounted()) {
        const mountId = (game.exploration.horse && game.exploration.horse.mountId) || currentMountId();
        entries.push({
          group:"gear", label: "Mounted · " + mounts[mountId].name,
          value: mountQuality(mountId,hasRoadwardenTack())
        });
      }
    }
    return entries;
  }

  const pauseMenu = createPauseMenu(document, {
    exit() {
      if (online.role === "host") closeRoomAndReturn();
      else if (online.role === "join") leaveRoomToMenu();
      else returnToLanding();
    },
    yieldTrial() {
      if (!localPlayerInArenaActivity()) return;
      resumeSession();
      endCrownringArenaActivity("yield");
    },
    journal(tab) {
      if (tab === "placesTab") openJournalMap();
      else {
        openHandheldJournal();
        turnPage(document.getElementById(tab), true);
      }
    },
    scores: openPvpBoard, help: openHelpPanel
  });

  function pauseActivity() {
    const cave = currentCave();
    if (cave) return {
      topic: (cave.plan.raid ? "Raid" : "Cavern") + " · Lv " + cave.plan.level,
      objective: cave.plan.name, detail: raidText(cave, caveGuardian(cave))
    };
    const delve = currentDelve();
    if (delve) return {
      topic: "Dungeon", objective: delve.plan.name, detail: delveStatus(delve)
    };
    const { windRun, sky } = game.exploration;
    if (windRun) return {
      topic:"Wind trail", objective:windRun.trail.name,
      detail:windRun.seconds.toFixed(1) + " s · Gold time " + windRun.trail.gold + " s", map:true
    };
    if (sky?.air) {
      const target = sky.route();
      return { topic:"Sky islands", objective:target?.name || "Above the valley",
        detail:target ? target.meters + " m to target" : "Climb above the clouds to find the islands." };
    }
  }

  function updatePause() {
    if (game.state !== "paused" || startCard.hidden || game.menuPhase !== "pause") return;
    const {role, connected, roomCode, combatRules, localId, remotePlayers} = online;
    const ring = localPlayerInArenaActivity() ? game.exploration.arenaActivity : null;
    const level = getCharacterLevel();
    const earned = getCharacterProgress().xp - xpForLevel(level);
    const span = xpForLevel(level + 1) - xpForLevel(level);
    pauseMenu.render({
      role, connected, code:roomCode, mode:combatRules[0], localId,
      board:pvpBoardAvailable() ? online.pvpBoard : null,
      protectedHere:role && combatRules[0] !== "coop" && !roomCombatant(localId),
      hero:{key:player.character, name:characterDisplayName()}, level,
      hp:Math.ceil(player.health) + " / " + player.maxHealth, weapon:equipmentDefs[equippedWeapon()]?.name || "Starter kit",
      save:saveHint.textContent, count:remotePlayers.size + 1,
      ring:ring && {phase:ring.phase, wave:ring.wave, localXpEarned:ring.localXpEarned, pot:ring.pot, oath:ring.oath},
      activity:!ring && pauseActivity(),
      route:getQuest(route?.questId)?.title || route?.person || route?.label || waypoint?.label,
      distance:waypoint && travelHint(player.position, waypoint),
      progress:level === maxLevel ? "Max level" : earned + " / " + span + " XP to level " + (level + 1)
    });
    setUiHidden(document.getElementById("handheldKitButton"),
      !handheldMode || kitChangeBlocked() || availableEquipmentForCharacter(player.character).length < 2);
    setUiHidden(document.getElementById("handheldMountButton"),
      !handheldMode || !!mountChangeReason() || ownedMountIds().length < 2);
  }

  function pvpBoardAvailable() {
    return online.connected && online.combatRules[0] === "pvp" && !!online.pvpBoard;
  }

  function openPvpBoard() {
    if (!pvpBoardAvailable() || pvpView.open || handheldIsPortrait()) return;
    resumeFromPvpBoard = game.state === "playing";
    if (resumeFromPvpBoard) openSessionMenu();
    pvpView.show();
  }

  function closePvpBoard() {
    pvpView.hide();
    const resume = resumeFromPvpBoard;
    resumeFromPvpBoard = false;
    if (resume && online.connected) resumeSession();
  }

  function startNextPvpRound() {
    if (pvpBoardAvailable() && online.role === "host" && online.pvpBoard.winner
        && online.pvpLedger.startRound()) publishPvpBoard();
  }

  function receivePvpBoard(board) {
    const previous = online.pvpBoard;
    if (!Number.isSafeInteger(board.version) || board.version <= (previous?.version || 0)
        || !Array.isArray(board.standings) || !Array.isArray(board.history)) return;
    online.pvpBoard = board;
    pvpView.render(board, online.localId, online.role === "host", sessionIsActive() ? previous?.version : null);
    updateSessionMenu();
  }

  function publishPvpBoard() {
    const board = online.pvpLedger.snapshot();
    receivePvpBoard(board);
    sendOnlineMessage({ kind: "pvpBoard", pvpBoard: board });
  }

  function changePvpLimit() {
    if (online.role !== "host" || !pvpBoardAvailable() || game.menuPhase !== "hostSetup" || sessionIsActive()) return;
    if (online.pvpLedger.configure(Number(pvpLimitSelect.value))) publishPvpBoard();
  }

  function resetPvpLife() {
    online.pvpLife = globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
    online.pvpHits = [];
  }

  function updateRoomCombatMenu(hostPhase, joinReady) {
    const mode = roomCombatModes[online.combatRules[0]];
    const canEdit = hostPhase && online.connected && online.role === "host" && !sessionIsActive();
    roomCombatPanel.hidden = !hostPhase && !joinReady;
    roomCombatSelect.hidden = !canEdit;
    roomCombatSelect.value = online.combatRules[0];
    roomCombatLabel.hidden = canEdit;
    roomCombatLabel.textContent = mode.label;
    roomCombatDetail.textContent = mode.detail;
    const scores = pvpBoardAvailable();
    pvpLimitRow.hidden = !scores;
    pvpLimitSelect.hidden = !canEdit;
    pvpLimitSelect.value = String(online.pvpBoard?.limit ?? 0);
    pvpLimitLabel.hidden = canEdit;
    pvpLimitLabel.textContent = pvpLimitSelect.selectedOptions[0]?.textContent || "";
    pvpStandingsButton.hidden = !scores;
  }

  function changeRoomCombat() {
    const mode = roomCombatSelect.value;
    if (online.role !== "host" || !online.connected || game.menuPhase !== "hostSetup"
        || sessionIsActive() || !Object.hasOwn(roomCombatModes, mode) || online.combatRules[0] === mode) return;
    online.combatRules = [mode, online.combatRules[1] + 1];
    if (mode === "pvp") {
      for (const [id, remote] of online.remotePlayers) {
        if (remote.playing && remote.pvpLife) online.pvpLedger.track(id, remote.nameTag.text);
      }
      publishPvpBoard();
    } else {
      pvpView.clearFeed();
      sendOnlineMessage({ kind: "roomCombat" });
    }
    updateSessionMenu();
  }

  function updateSessionMenu() {
    if (game.state === "playing" && overlay.classList.contains("hidden")) return;
    const phase = game.menuPhase;
    const hostPhase = phase === "hostSetup";
    const soloPhase = phase === "soloSetup";
    const trialPhase = phase === "trialSetup";
    trialsButton.hidden = phase !== "landing";
    const joinPhase = phase === "joinSetup";
    const joinReady = phase === "joinReady";
    const pausePhase = phase === "pause";
    const showOnlinePanel = hostPhase || joinPhase || joinReady;
    const activeGame = savedActiveGame();
    const roomPhase = currentRoomPhase();
    const roomPhaseText = roomPhaseLabel(roomPhase);

    overlay.dataset.phase = phase;
    sessionSelect.hidden = phase !== "landing";
    sessionSelect.classList.toggle("has-resume", !!activeGame);
    if (phase === "landing") {
      hostSessionButton.disabled = joinSessionButton.disabled = !navigator.onLine;
      document.getElementById("hostSummary").textContent = !navigator.onLine ? "Internet required"
        : activeGame ? "Bring your progress into co-op" : "Invite friends to your world";
      joinSessionButton.querySelector("span").textContent = navigator.onLine ? "Enter a four-digit room code" : "Internet required";
    }
    resumeGameButton.hidden = !activeGame;
    if (activeGame) {
      const className = characterDisplayName(activeGame.character);
      const completed = Object.values(progression.exploration.quests).filter(q => q.state === "done").length;
      resumeGameSummary.textContent = className + "  ·  Level " + getCharacterLevel(activeGame.character) + "  ·  " + completed + " quests complete";
    }
    backMenuButton.hidden = phase === "landing" || pausePhase;
    onlinePanel.hidden = !showOnlinePanel;
    updateRoomCombatMenu(hostPhase, joinReady);
    characterSelect.hidden = !(trialPhase || soloPhase || hostPhase || joinReady);
    startButton.hidden = characterSelect.hidden;
    document.getElementById("replaceSave").hidden = !soloPhase || !activeGame;
    startButton.disabled = (soloPhase && !!activeGame && !confirmReplace.checked)
      || ((hostPhase || joinReady) && !online.connected);
    const preview = document.getElementById("heroPreview");
    preview.hidden = characterSelect.hidden;
    if (!preview.hidden) {
      const guide = helpClassGuide.find(entry => entry.character === player.character);
      const level = soloPhase ? 1 : getCharacterLevel();
      const unlocked = guide.abilities.filter(skill => abilityUnlockLevel(skill.id) <= level || LOCAL_GOD_MODE);
      preview.textContent = "Level " + level + "  ·  " + unlocked.map(skill => abilityDisplayName(skill.id)).join("  ·  ") + " — " + guide.tagline;
    }
    startCard.querySelector(".button-row").hidden = pausePhase;
    helpButton.hidden = !pausePhase && phase !== "landing" && characterSelect.hidden;
    orientationHelp.hidden = helpButton.hidden;
    helpButton.textContent = "How to play";
    if (helpButton.hidden && !helpPanel.hidden) {
      closeHelpPanel();
    }
    closeRoomButton.hidden = !(online.role === "host" && hostPhase);
    leaveRoomButton.hidden = !(online.role === "join" && joinReady);
    restartButton.hidden = true;
    joinControls.hidden = !joinPhase;
    const joining = joinPhase && !online.retryCode && !!(online.loading || online.client);
    joinButton.disabled = roomCodeInput.disabled = joining;
    joinButton.textContent = joining ? "Joining…" : online.retryCode ? "Retry" : "Join";
    retryRoomButton.hidden = !hostPhase || !online.retryCode;
    roomCodeCard.hidden = !(online.connected && online.role === "host" && online.roomCode && hostPhase);

    if (phase === "landing") {
      overlayCopy.textContent = LOCAL_GOD_MODE ? "Sandbox  ·  Separate save" : "The Crownford Valley";
      setSessionNote("");
      updateOnlineStatus(online.lastRoomCode ? "Last room " + online.lastRoomCode + " ready to rejoin" : "Choose start or join");
    } else if (trialPhase) {
      overlayCopy.textContent = "Crownring trials  ·  Best wave " + getCharacterProgress().bestWave;
      const n = unlockedRedraws(new Set(progression.exploration.discovered));
      setSessionNote(n ? "Redraws per run  ·  " + n : "Draft sigils and earn XP. Discover valley beacons to unlock redraws.");
    } else if (soloPhase) {
      overlayCopy.textContent = "Choose your hero for a new solo journey.";
      setSessionNote("");
    } else if (hostPhase) {
      overlayCopy.textContent = activeGame ? "Host a new valley with your saved progress." : "Choose your hero and share the code with friends.";
      setSessionNote(online.connected ? "Room " + online.roomCode + " · " + roomPhaseText : "");
    } else if (joinPhase) {
      overlayCopy.textContent = "Enter the host's four digit code. Your saved progress stays with you.";
      setSessionNote(online.lastRoomCode ? "Last room " + online.lastRoomCode : "");
    } else if (joinReady) {
      if (roomPhase === "arena-active") {
        overlayCopy.textContent = "The Crownring is underway. You will wait at the infirmary and enter at the next bell.";
      } else if (roomPhase === "arena-intermission") {
        overlayCopy.textContent = "The Crownring is between waves. Join now and you can enter with the next bell.";
      } else {
        overlayCopy.textContent = online.combatRules[0] === "coop"
          ? "Blue chevrons mark an ally’s target. Fight together for shared XP."
          : "The host sets player combat for this room.";
      }
      setSessionNote("Room " + (online.roomCode || "----") + " - " + roomPhaseText);
    } else if (pausePhase) {
      setSessionNote("");
    }

    startButton.textContent = getStartButtonText();
    updateRoomRoster();
  }

  function setMenuPhase(phase) {
    if (phase !== "pause") closeHandheldJournal();
    startCard.scrollTop = 0;
    game.menuPhase = phase;
    fullscreenHint.hidden = true;
    pauseMenu.setVisible(phase === "pause");
    if (phase === "landing") saveMenu?.landing();
    updateSessionMenu();
    updateHandheldHud();
  }

  function startSoloSetup() {
    confirmReplace.checked = false;
    setPlayerCharacter("knight", true);
    setMenuPhase("soloSetup");
  }

  function startHostSessionFlow() {
    syncPlayerName();
    setPlayerCharacter(savedActiveGame()?.character || "knight", true);
    setMenuPhase("hostSetup");
    openOnlineRoom(randomRoomCode(), "host");
  }

  function resumeSavedGameFlow() {
    const activeGame = savedActiveGame();
    if (!activeGame) {
      updateOnlineStatus("No saved game");
      updateSessionMenu();
      return;
    }
    syncPlayerName();
    setGameMode(activeGame.mode);
    setPlayerCharacter(activeGame.character, true);
    beginPlay();
  }

  function startJoinSessionFlow() {
    syncPlayerName();
    const activeGame = savedActiveGame();
    if (activeGame) {
      setPlayerCharacter(activeGame.character, true);
    }
    setGameMode("exploration");
    if (!roomCodeInput.value && online.lastRoomCode) {
      roomCodeInput.value = online.lastRoomCode;
    }
    setMenuPhase("joinSetup");
    updateOnlineStatus("Enter 4 digits");
  }

  function backToSessionLanding() {
    online.retryCode = "";
    online.loading = null;
    if (online.client || online.role) {
      if (online.role === "host") {
        sendOnlineMessage({ kind: "roomClosed" });
      }
      closeOnlineConnection(true, true, online.role === "join");
    }
    setMenuPhase("landing");
  }

  function openSessionMenu() {
    if (signs.active) signs.close(false);
    if (visit.active) leaveInterior(false);
    if (game.state !== "playing") {
      return;
    }
    saveProgress();
    game.state = "paused";
    if (!questDialog.hidden) closeQuestDialog();
    closeBenchDialog();
    game.pausedFromPlay = true;
    clearAttackInput();
    handheldInput?.reset();
    player.blockHeld = false;
    player.blocking = false;
    overlay.classList.remove("hidden");
    document.exitPointerLock?.();
    // Stop music here directly: the rAF loop that normally drives setMusicPaused
    // is frozen by the browser when the tab is hidden/blurred, which is the most
    // common way to enter pause, so relying on it would leave music playing.
    setMusicPaused(true);
    syncBell();
    updateQuestMap();
    setMenuPhase("pause");
  }

  function pauseForControlLoss() {
    if (game.state !== "playing") {
      return;
    }
    // Don't pause for the pointer-lock drop that chat typing/closing causes.
    if (chat.open || performance.now() < chat.suppressPauseUntil) {
      return;
    }
    if (performance.now() < game.suppressControlLossUntil) {
      return;
    }
    openSessionMenu();
  }

  function resumeSession(lockPointer = true) {
    if (handheldIsPortrait()) { syncHandheldOrientation(); return; }
    if (game.state !== "paused") {
      return;
    }
    closeHandheldJournal();
    handheldInput?.reset();
    game.state = "playing";
    dayTickAt = performance.now();
    overlay.classList.add("hidden");
    roomRoster.hidden = true;
    setMusicPaused(false);
    updateQuestMap();
    if (lockPointer) requestGamePointerLock();
    sendOnlineMessage({ kind: "state", state: serializePlayerState() });
  }

  function returnToLanding(message = "") {
    if (questDialog.open) closeQuestDialog(false);
    saveProgress();
    finishPassage();
    game.state = "menu";
    game.pausedFromPlay = false;
    clearAttackInput();
    handheldInput?.reset();
    player.blockHeld = false;
    player.blocking = false;
    overlay.classList.remove("hidden");
    document.exitPointerLock?.();
    setMusicPaused(true);
    updateQuestMap();
    setMenuPhase("landing");
    if (message) {
      updateOnlineStatus(message);
    }
  }

  function closeRoomAndReturn() {
    if (online.role === "host") {
      sendOnlineMessage({ kind: "roomClosed" });
    }
    closeOnlineConnection(true, true, false);
    returnToLanding("Room closed. Host a room to invite friends again.");
  }

  function leaveRoomToMenu(message = "Left room", preserveCode = true) {
    const previousCode = online.roomCode || online.lastRoomCode || roomCodeInput.value;
    closeOnlineConnection(true, true, preserveCode);
    if (preserveCode && previousCode) {
      roomCodeInput.value = previousCode;
      online.lastRoomCode = previousCode;
      online.lastRoomMode = game.mode;
      message += ". Use Join a room to rejoin " + previousCode + ".";
    }
    returnToLanding(message);
  }

  function kickRemotePlayer(id) {
    if (online.role !== "host" || !id) {
      return;
    }
    online.kickedIds.add(id);
    sendOnlineMessage({ kind: "kick", targetId: id });
    forgetRoomPlayer(id);
  }

  function forgetRoomPlayer(id) {
    const remote = online.remotePlayers.get(id);
    if (remote) {
      removeRemotePlayer(remote);
      online.remotePlayers.delete(id);
    }
    if (online.role === "host") {
      if (online.kickedIds.has(id)) {
        removeArenaParticipant(id);
      } else if (activeCombatActivity()) {
        // Remove the body immediately, but hold the seat through a brief
        // network switch. Yielding and defeat still opt out immediately.
        online.absentSince.set(id, clock.elapsedTime);
      }
    }
    if (online.role === "host" && online.pvpLedger?.leave(id) && online.combatRules[0] === "pvp") publishPvpBoard();
    updateRoomRoster();
  }

  function normalizeRoomCode(value) {
    return (value || "").replace(/\D/g, "").slice(0, 4);
  }

  function randomRoomCode() {
    return String(1000 + Math.floor(Math.random() * 9000));
  }

  async function openOnlineRoom(code, role) {
    if (online.loading || (online.client && !online.retryCode)) return;
    const request = {};
    online.loading = request;
    online.retryCode = "";
    updateOnlineStatus("Loading online play…");
    updateSessionMenu();
    let service, timer;
    try {
      service = await Promise.race([
        firebaseSession(),
        new Promise((_, reject) => { timer = setTimeout(reject, 16000); })
      ]);
    } catch {
      if (online.loading === request) {
        online.loading = null;
        online.retryCode = code;
        updateOnlineStatus("Couldn't load online play. Check your connection.");
        updateSessionMenu();
      }
      return;
    } finally {
      clearTimeout(timer);
    }
    if (online.loading !== request) return;
    online.loading = null;
    connectRoom(code, role, service);
  }

  function showRoomCode(code) {
    online.roomCode = code || "";
    roomCodeText.textContent = code || "----";
    if (code) {
      online.lastRoomCode = code;
      online.lastRoomMode = game.mode;
      roomCodeInput.value = code;
      rememberRoomCode(code);
    }
    updateSessionMenu();
  }

  function closeOnlineConnection(removeRemotes = true, clearRoom = true, preserveCode = false) {
    const previousCode = online.roomCode || online.lastRoomCode || roomCodeInput.value;
    online.loading = null;
    online.retryCode = "";
    online.client?.end();
    online.client = null;
    online.events = null;
    online.topic = "";
    syncRoomVisibility();
    online.connected = false;
    online.role = null;
    online.hostId = "";
    online.combatRules = ["coop", 0];
    online.pvpLedger = online.pvpBoard = null;
    online.pvpHits = [];
    online.pvpLife = "";
    closePvpBoard();
    pvpView.clearFeed();
    roomCombatHud.hidden = true;
    online.worldSendTimer = online.pingTimer = online.sendTimer = 0;
    online.lastWorldSeq = 0;
    online.absentSince.clear();
    online.seenEffects?.clear();
    online.viewDelaySeconds = .08;
    networkDebug.rttMs = networkDebug.lastWorldAt = networkDebug.lastWorldBytes = 0;
    networkDebug.worldSamples.length = 0;
    if (clearRoom) {
      showRoomCode("");
      if (preserveCode && previousCode) {
        online.lastRoomCode = previousCode;
        online.lastRoomMode = game.mode;
        roomCodeInput.value = previousCode;
        rememberRoomCode(previousCode);
      } else {
        online.lastRoomCode = "";
        roomCodeInput.value = "";
        rememberRoomCode("");
      }
    }
    if (removeRemotes) {
      for (const remote of online.remotePlayers.values()) {
        removeRemotePlayer(remote);
      }
      online.remotePlayers.clear();
    }
    updateOnlineStatus("Not connected");
    updateSessionMenu();
  }

  function connectRoom(code, role, service) {
    closeOnlineConnection(true, false);
    const host = role === "host";
    online.role = role;
    online.localId = service.uid;
    online.topic = "coop/" + code;
    online.hostId = host ? online.localId : "";
    online.roomPhase = "lobby";
    if (host) {
      online.kickedIds.clear();
      online.pvpLedger = createPvpLedger();
    }
    updateOnlineStatus(host ? "Opening room…" : "Joining room…");
    online.events = roomEvents(handleOnlineMessage);
    online.client = createRoomConnection({
      service, code, host,
      hello: () => encodeOnlineMessage({ kind: "hello", state: serializePlayerState() }),
      onStatus(text, canRetry = false) {
        online.connected = false;
        if (canRetry && host && sessionIsActive()) {
          saveProgress();
          leaveRoomToMenu("Connection lost. Host a new room to continue.", false);
          return;
        }
        if (canRetry && !host && online.hostId) {
          leaveRoomToMenu("Host disconnected", true);
          startJoinSessionFlow();
        }
        online.retryCode = canRetry ? code : "";
        updateOnlineStatus(text);
        updateSessionMenu();
      },
      onReady() {
        online.connected = true;
        syncRoomVisibility();
        showRoomCode(code);
        if (host) {
          updateOnlineStatus("Share the code with friends");
        }
      },
      onRoute() {
        online.pingTimer = online.sendTimer = online.worldSendTimer = 0;
        networkDebug.rttMs = 0;
        online.viewDelaySeconds = online.client.direct ? .03 : .08;
        updateRoomRoster();
      },
      onLeave: forgetRoomPlayer,
      onMessage: online.events.incoming
    });
    online.client.start();
    updateSessionMenu();
  }

  function joinOnlineGame() {
    const code = normalizeRoomCode(roomCodeInput.value);
    roomCodeInput.value = code;
    if (code.length !== 4) {
      updateOnlineStatus("Enter 4 digits");
      return;
    }
    openOnlineRoom(code, "join");
  }

  function serializePlayerState() {
    const horse = game.mode === "exploration" ? game.exploration.horse : null;
    const cave=game.mode==="exploration" && caveAt(game.exploration,player.position);
    return {
      id: online.localId,
      clearedCave:cave && progression.exploration.dungeonClears[cave.plan.id] ? cave.plan.id : undefined,
      mode: game.mode,
      playing: game.state === "playing" || game.state === "paused",
      worldWire: 1,
      roomCombat: 1,
      pvpLife: online.pvpLife || undefined,
      jump: player.jump ? netRound(player.jump.elapsed,3) : undefined,
      drawing: player.draw?.kind,
      tension: player.draw ? netRound(player.draw.power, 3) : undefined,
      passage: player.passage ? { kind: player.passage.kind, time: netRound(player.passage.time) } : undefined,
      vx: netRound(player.velocity?.x || 0),
      vz: netRound(player.velocity?.z || 0),
      character: player.character,
      name: player.name,
      weaponId: equippedWeapon(),
      apparelId: player.motion?.apparelId || undefined,
      skinId: player.motion?.skinId || undefined,
      familiarId: selectedFamiliar(progression.exploration) || undefined,
      coatId: horse?.coatId || undefined,
      armorId: horse?.armorId || undefined,
      perks: getCharacterProgress().perks.slice(0, 8),
      level: getCharacterLevel(),
      health: player.health,
      maxHealth: player.maxHealth,
      x: netRound(player.position.x),
      z: netRound(player.position.z),
      yaw: netRound(player.yaw, 3),
      guarding: player.blocking,
      parryPose: netRound(player.motion?.parry || 0, 2),
      // Ranged aim elevation in radians. Bows commit aim on release.
      // Older clients ignore it and treat missing values as flat aim.
      aimPitch: Math.round((player.attackAimPitch ?? 0) * 1000) / 1000,
      // Remaining dodge invulnerability (s). The host honors this so a joiner
      // who dodged on their screen is not hit by stale host-side resolution.
      iframe: netRound(Math.max(0, player.invulnTimer || 0), 2),
      // Keep the view delay estimate for peers using earlier room clients.
      viewDelay: netRound(online.viewDelaySeconds || 0, 3),
      hasHorse: !!horse,
      mountTackId: currentMountTackId(),
      mountId: horse ? horse.mountId || "horse" : currentMountId(),
      mounted: !!horse && horse.mounted,
      airY: game.exploration.sky?.air ? netRound(game.exploration.sky.air.y) : null,
      horseX: horse ? horse.position.x : null,
      horseZ: horse ? horse.position.z : null,
      horseYaw: horse ? horse.yaw : player.yaw
    };
  }

  function encodeOnlineMessage(message) {
    return JSON.stringify({
      ...message,
      id: online.localId,
      mode: game.mode,
      roomPhase: currentRoomPhase(),
      combatRules: online.role === "host" ? online.combatRules : undefined,
      sentAt: Date.now()
    });
  }

  function sendOnlineMessage(message) {
    if (!online.connected) return;
    if (message.kind === "action") online.sendTimer = online.client.direct ? .05 : .12;
    online.client.publish(encodeOnlineMessage(online.events.outgoing(message)));
  }

  function combatKey() {
    const activity = activeCombatActivity();
    return activity ? activity.activityId + "/" + (activity.wave || 0) : "";
  }

  function isProjectileAction(action) {
    return ["arrow", "pierce", "heartseeker", "lightning", "frostbind"].includes(action);
  }

  // Capture the saddle on commitment, including offline play. Instant
  // defensive actions must not overwrite a pending weapon contact.
  function commitAttack(action) {
    player.queuedSkill = null;
    const horse = game.exploration?.horse;
    player.ride = horse?.mounted
      ? saddleAttack(horse, horse.mountId, player.position, action, techniqueFor(action, player.technique))
      : null;
    sendOnlineAction(action);
  }

  function sendOnlineAction(action) {
    // Island encounters are personal, even in a shared valley.
    if (game.exploration?.sky?.air?.foot || !online.connected || !online.topic) {
      return;
    }
    const state = { ...serializePlayerState(), technique: techniqueFor(action, player.technique), combatKey: combatKey() };
    // Older clients omit this flag and keep the original weapon offset.
    state.shotPower = shotPower(action, player);
    if (player.attackFirstPerson && isProjectileAction(action)) state.firstPerson = true;
    sendOnlineMessage({ kind: "action", action, state });
  }

  function sanitizeChatText(value) {
    if (typeof value !== "string") {
      return "";
    }
    // Strip control chars and angle brackets (rendering already uses
    // textContent, so this is defense in depth), collapse whitespace, trim,
    // and hard-cap the length so a peer cannot spam a wall of text.
    return value
      .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
      .replace(/[<>]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, CHAT_MAX_LEN);
  }

  function chatColorFor(id, preferredColor) {
    if (typeof preferredColor === "number" && Number.isFinite(preferredColor)) {
      return Math.max(0, Math.min(0xffffff, Math.floor(preferredColor)));
    }
    // Same glow used for minimap ally dots and nametags, so a speaker reads
    // as the same color everywhere.
    return remotePalette(id || "remote").glow;
  }

  function chatColorToCss(color) {
    return "#" + (color & 0xffffff).toString(16).padStart(6, "0");
  }

  function chatSenderAllowed(id, now) {
    const key = id || "anon";
    const recent = (chat.senders.get(key) || []).filter(ts => now - ts < CHAT_BURST_WINDOW_MS);
    if (recent.length >= CHAT_BURST_LIMIT) {
      chat.senders.set(key, recent);
      return false;
    }
    recent.push(now);
    chat.senders.set(key, recent);
    return true;
  }

  function pushChatMessage(name, text, color, ts) {
    chat.messages.push({
      name: name || "Player",
      text,
      color: color & 0xffffff,
      ts: ts || Date.now()
    });
    if (chat.messages.length > 40) {
      chat.messages.splice(0, chat.messages.length - 40);
    }
    renderChatLog();
  }

  function renderChatLog() {
    if (!chatLog) {
      return;
    }
    const visible = chat.messages.slice(-CHAT_HISTORY);
    chatLog.replaceChildren();
    for (const message of visible) {
      const row = document.createElement("div");
      row.className = "chat-msg";
      row.dataset.ts = String(message.ts);
      const name = document.createElement("span");
      name.className = "chat-name";
      name.style.color = chatColorToCss(message.color);
      name.textContent = message.name;
      const body = document.createElement("span");
      body.textContent = message.text;
      row.appendChild(name);
      row.appendChild(body);
      chatLog.appendChild(row);
    }
    refreshChatFade();
  }

  function refreshChatFade() {
    if (!chatLog) {
      return;
    }
    // Full backlog stays visible while the input is open or while paused;
    // during live play each line fades a few seconds after arrival.
    const holdOpen = chat.open || game.state === "paused";
    const now = Date.now();
    for (const row of chatLog.children) {
      const ts = Number(row.dataset.ts) || 0;
      const faded = !holdOpen && now - ts > CHAT_FADE_MS;
      row.classList.toggle("chat-msg--faded", faded);
    }
  }

  function chatAvailable() {
    return online.connected && (game.state === "playing" || game.state === "paused");
  }

  function refreshChatPanel() {
    if (!chatPanel) {
      return;
    }
    if (!chatAvailable()) {
      if (chat.open) {
        closeChatInput(true);
      }
      if (chat.messages.length && !online.connected) {
        chat.messages.length = 0;
        chat.senders.clear();
        renderChatLog();
      }
      if (chat.panelShown) {
        chatPanel.hidden = true;
        chat.panelShown = false;
      }
      return;
    }
    if (!chat.panelShown) {
      chatPanel.hidden = false;
      chat.panelShown = true;
    }
    refreshChatFade();
  }

  function chatPlaceholder() {
    return padLabels ? plainPrompt(padLabels.A) + " to type a party message" : handheldMode ? "Message your party" : "Message your party - Enter to send, Esc to cancel";
  }

  function openChatInput() {
    if (!chatAvailable() || chat.open || !chatForm || !chatInput) {
      return;
    }
    chat.open = true;
    document.documentElement.classList.add("chat-typing");
    handheldInput?.reset();
    chatPanel.hidden = false;
    chat.panelShown = true;
    chatForm.hidden = false;
    chatInput.value = "";
    chatInput.placeholder = chatPlaceholder();
    // Drop any held movement/attack so typing never leaks into gameplay.
    clearAttackInput();
    player.blockHeld = false;
    refreshChatFade();
    const focusChat = () => {
      try {
        chatInput.focus({ preventScroll: true });
      } catch (error) {
        chatInput.focus();
      }
    };
    // Mobile Safari opens the software keyboard only while the tap still
    // owns user activation. Desktop can keep its deferred focus behavior.
    if (handheldMode || padLabels) focusChat();
    else window.setTimeout(focusChat, 0);
  }

  function closeChatInput(silent = false) {
    if (!chat.open) {
      return;
    }
    chat.open = false;
    document.documentElement.classList.remove("chat-typing");
    if (chatForm) {
      chatForm.hidden = true;
    }
    if (chatInput) {
      chatInput.value = "";
      chatInput.blur();
    }
    refreshChatFade();
    if (!silent && game.state === "playing") {
      // Escape force-drops pointer lock; re-grab control and keep the
      // resulting pointerlockchange from bouncing us into the pause menu.
      chat.suppressPauseUntil = performance.now() + 1500;
      requestGamePointerLock();
    }
  }

  function submitChatInput() {
    if (!chatInput) {
      return;
    }
    const text = sanitizeChatText(chatInput.value);
    chatInput.value = "";
    if (!text) {
      closeChatInput();
      return;
    }
    const now = Date.now();
    if (now - chat.lastSentAt < CHAT_SEND_GAP_MS || !chatSenderAllowed(online.localId, now)) {
      closeChatInput();
      return;
    }
    chat.lastSentAt = now;
    const name = sanitizePlayerName(player.name);
    const color = chatColorFor(online.localId);
    pushChatMessage(name, text, color, now);
    sendOnlineMessage({ kind: "chat", name, text, color, ts: now });
    closeChatInput();
  }

  function handleIncomingChat(message) {
    const text = sanitizeChatText(message && message.text);
    if (!text) {
      return;
    }
    const now = Date.now();
    if (!chatSenderAllowed(message.id, now)) {
      return;
    }
    const remote = online.remotePlayers.get(message.id);
    const remoteName = remote && remote.nameTag ? remote.nameTag.text : "";
    const name = sanitizePlayerName(message.name || remoteName || "Player");
    const color = chatColorFor(message.id, message.color);
    pushChatMessage(name, text, color, now);
    refreshChatPanel();
  }

  function messageFromKnownHost(message) {
    return online.role !== "join" || (!!online.hostId && message.id === online.hostId);
  }

  function isJoinedClient() {
    return online.role === "join" && !!online.topic;
  }

  function canSimulateSharedWorld() {
    return online.role !== "join";
  }

  function nextNetworkId(prefix) {
    if (prefix === "enemy") {
      return "e" + game.nextEnemyId++;
    }
    if (prefix === "fireball") {
      return "f" + game.nextFireballId++;
    }
    if (prefix === "potion") {
      return "p" + game.nextPotionId++;
    }
    return "x" + game.nextProjectileId++;
  }

  function assignEnemyId(enemy, id = "") {
    enemy.netId = id || enemy.netId || nextNetworkId("enemy");
    return enemy;
  }

  function assignFireballId(fireball, id = "") {
    fireball.netId = id || fireball.netId || nextNetworkId("fireball");
    return fireball;
  }

  function assignPotionId(potion, id = "") {
    potion.netId = id || potion.netId || nextNetworkId("potion");
    return potion;
  }

  function clearSharedWorldActors({ enemies = true, fireballs = true, potions = true } = {}) {
    if (enemies) {
      for (const enemy of game.enemies) {
        scene.remove(enemy.group);
      }
      game.enemies.length = 0;
    }
    if (fireballs) {
      for (const fireball of game.fireballs) {
        removeProjectile(fireball);
      }
      game.fireballs.length = 0;
    }
    if (potions) {
      for (const potion of game.potions) {
        scene.remove(potion.group);
      }
      game.potions.length = 0;
    }
  }

  // Keep each world self-contained. Centimetre positions and velocities
  // and hundredths of a radian avoid sending long float tails.
  function netRound(value, decimals = 2) {
    if (!Number.isFinite(value)) {
      return 0;
    }
    const factor = decimals === 2 ? 100 : decimals === 3 ? 1000 : Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }

  function serializeEnemyState(enemy) {
    const groupY = enemy.group ? enemy.group.position.y : 0;
    const attacking = REMOTE_TELEGRAPH_STATES.has(enemy.state);
    return {
      enemyId: enemy.netId,
      type: enemy.type,
      x: netRound(enemy.position.x),
      z: netRound(enemy.position.z),
      y: netRound(groupY),
      // Replicated planar velocity drives joiner dead-reckoning and host
      // lag-compensated hit tests; absent on older hosts (treated as 0).
      vx: netRound(enemy.velocity ? enemy.velocity.x : 0),
      vz: netRound(enemy.velocity ? enemy.velocity.z : 0),
      yaw: netRound(enemy.yaw || 0, 3),
      scale: enemy.scale || 1,
      radius: enemy.radius || 0.7,
      health: Math.max(0, Math.round(enemy.health)),
      maxHealth: enemy.maxHealth,
      speed: enemy.speed,
      state: enemy.state,
      attackType: enemy.attackType || "",
      attackTimer: netRound(enemy.attackTimer || 0, 3),
      attackDuration: netRound(enemy.attackDuration || 0, 3),
      cooldown: enemy.cooldown || 0,
      stunned: enemy.stunned || 0,
      // Omit idle timers and target IDs from the many patrolling actors.
      // Missing fields always clear a previous snapshot's short-lived cues.
      entering: !!enemy.entering,
      entryDelay: enemy.entryDelay > 0 ? netRound(enemy.entryDelay, 3) : undefined,
      openTime: enemy.openTime > 0 ? netRound(enemy.openTime, 3) : undefined,
      sparkTime: enemy.sparkTime > 0 ? netRound(enemy.sparkTime, 3) : undefined,
      quarry: enemy.quarry > 0 ? netRound(enemy.quarry, 3) : undefined,
      followUp: enemy.followUp ? { id: enemy.followUp.id, time: netRound(enemy.followUp.time) } : undefined,
      hitGrace: enemy.hitGrace > 0 ? netRound(enemy.hitGrace, 3) : undefined,
      targetId: attacking ? enemy.targetId : undefined,
      aimDistance: attacking && enemy.aimDistance > 0 ? netRound(enemy.aimDistance) : undefined,
      attackHitDone: attacking ? !!enemy.attackHitDone : undefined,
      volleyCount: enemy.state === "fire" ? enemy.volleyCount : undefined,
      burn: enemy.burnTicksLeft > 0 ? {
        left: enemy.burnTicksLeft, next: netRound(enemy.burnTickIn, 3),
        interval: enemy.burnTickInterval, damage: enemy.burnTickDamage, owner: enemy.burnSourceId
      } : undefined,
      hoverHeight: enemy.hoverHeight || 0,
      desiredRange: enemy.desiredRange || 0,
      exploration: !!enemy.exploration,
      tier: enemy.tier || 1,
      vanguard: enemy.vanguard || undefined,
      delveId: enemy.delveId || undefined,
      activityType: enemy.activityType || "",
      activityId: enemy.activityId || ""
    };
  }

  function serializeFireballState(fireball) {
    return {
      fireballId: fireball.netId,
      variant: fireball.variant || "fire",
      x: netRound(fireball.group.position.x),
      y: netRound(fireball.group.position.y),
      z: netRound(fireball.group.position.z),
      vx: netRound(fireball.velocity.x),
      vy: netRound(fireball.velocity.y),
      vz: netRound(fireball.velocity.z),
      speed: fireball.speed,
      turnRate: fireball.turnRate,
      life: fireball.life,
      damage: fireball.damage,
      guardDamage: fireball.guardDamage,
      targetId: fireball.targetId || online.localId,
      activityType: fireball.activityType || "",
      activityId: fireball.activityId || ""
    };
  }

  function serializePotionState(potion) {
    return {
      potionId: potion.netId,
      x: potion.position.x,
      z: potion.position.z,
      kind: potion.kind || (potion.fullHeal ? "full" : "small"),
      healAmount: potion.healAmount,
      pickupRadius: potion.pickupRadius,
      fullHeal: !!potion.fullHeal,
      activityType: potion.activityType || "",
      activityId: potion.activityId || ""
    };
  }

  function serializeWorldSnapshot() {
    return {
      roomPhase: currentRoomPhase(),
      dayPhase: dayClock.phase,
      wave: game.wave,
      kills: game.kills,
      nextWaveIn: game.nextWaveIn,
      arenaActivity: serializeArenaActivityState(),
      raids: raidSnapshot(game.exploration.caves),
      caves: game.exploration.caves.filter(s=>s.stocked).map(s=>s.plan.id),
      delves: Object.fromEntries(game.exploration.delves.map(s =>
        [s.plan.id,[s.mask,Math.ceil(s.seconds),s.remaining,s.cycle,s.rank]])),
      enemies: game.enemies.filter(enemy => !enemy.dead).map(serializeEnemyState),
      fireballs: game.fireballs.map(serializeFireballState),
      potions: game.potions.map(serializePotionState)
    };
  }

  function sendWorldSnapshot(force = false) {
    if (online.role !== "host" || !online.connected || !simulationActive()) return;
    const players = Array.from(online.remotePlayers.values()).filter(remote => remote.playing);
    if (!players.length) return;
    // Let a slow socket drain instead of queuing obsolete positions ahead
    // of hits and chat. The next frame is complete, even after a skipped send.
    if (!force && online.client.congested) return;
    const world = serializeWorldSnapshot();
    const packed = players.every(remote => remote.worldWire === 1) && encodeWorld(world);
    // Coalesce the two high-frequency streams. Reserve capacity on the
    // relay for actions, damage, chat and acknowledgements.
    const frame = packed ? { packed, state: serializePlayerState() } : { world };
    const seq = ++online.worldSeq;
    // Infrequent full copies recover a missed event packet without putting
    // the standings and history into every movement frame.
    const pvpBoard = online.pvpBoard && online.combatRules[0] === "pvp" && seq % 20 === 1 ? online.pvpBoard : undefined;
    sendOnlineMessage({ kind: "world", seq, ...frame, pvpBoard });
    online.worldSendTimer = online.client.direct ? .05 : .12;
    if (packed) online.sendTimer = .2;
  }

  function normalizeEnemyType(type) {
    return type === "briarRaider" ? "briarBeast" : type;
  }

  // Single factory dispatch shared by the joiner snapshot path and the host
  // Wilds Director respawns, so the two stay in sync by construction.
  function createEnemyOfType(rawType, x, z, wave) {
    const type = normalizeEnemyType(rawType);
    if (type === "dragon") {
      return createDragon(x, z, wave);
    }
    if (type === "spider") {
      return createSpider(x, z, wave);
    }
    if (type === "wisp") {
      return createWisp(x, z, wave);
    }
    if (type === "briarBeast") {
      return createBriarBeast(x, z, wave);
    }
    if (type === "banditArcher") {
      return createBanditArcher(x, z, wave);
    }
    if (type === "sandViper") {
      return createSandViper(x, z, wave);
    }
    if (type === "bonewarden") {
      return createBonewarden(x, z, wave);
    }
    if (type === "bogLurker") {
      return createBogLurker(x, z, wave);
    }
    if (type === "bellDiver" || type === "sunScorpion" || type === "frostHart") {
      const body = foeArt.delve(type);
      const health = body.health + Math.min(4, wave) * 6;
      const enemy = {
        ...body, type, health, maxHealth: health, speed: body.speed * ENEMY_SPEED_MULTIPLIER,
        position: new THREE.Vector3(x,0,z), velocity: new THREE.Vector3(), yaw: 0, scale: 1,
        state: "patrol", cooldown: .9, stunned: 0, dead: false, walkTime: Math.random() * 10,
        attackType: null, attackTimer: 0, attackDuration: 0, attackHitDone: false
      };
      assignEnemyId(enemy);
      enemy.group.position.copy(enemy.position);
      scene.add(enemy.group);
      return enemy;
    }
    return createBarbarian(x, z, wave);
  }

  function createEnemyFromSnapshot(state) {
    const wave = Math.max(1, game.wave || 1);
    const enemy = createEnemyOfType(state.type, state.x, state.z, wave);
    enemy.remoteControlled = true;
    assignEnemyId(enemy, state.enemyId);
    game.enemies.push(enemy);
    return enemy;
  }

  function applyEnemySnapshot(enemy, state, firstSeen = false) {
    enemy.remoteControlled = true;
    const previousState = enemy.state;
    const previousAttackType = enemy.attackType;
    const previousTimer = enemy.attackTimer || 0;
    const sameWindup = previousState === state.state && (previousAttackType || "") === (state.attackType || "")
      && state.attackTimer >= enemy.lastWireTimer;
    enemy.lastWireTimer = state.attackTimer;
    enemy.networkTargetPosition = enemy.networkTargetPosition || new THREE.Vector3();
    enemy.networkTargetPosition.set(state.x || 0, 0, state.z || 0);
    enemy.networkTargetY = state.y ?? 0;
    enemy.networkTargetYaw = state.yaw ?? 0;
    // Time already spent in transit, measured without comparing device clocks.
    enemy.networkVelocity = enemy.networkVelocity || new THREE.Vector3();
    enemy.networkVelocity.set(state.vx || 0, 0, state.vz || 0);
    enemy.networkAge = Math.min(.12, online.viewDelaySeconds || 0);
    enemy.type = normalizeEnemyType(state.type) || enemy.type;
    enemy.scale = state.scale || enemy.scale || 1;
    enemy.radius = state.radius || enemy.radius;
    enemy.health = state.health ?? enemy.health;
    enemy.maxHealth = state.maxHealth || enemy.maxHealth;
    enemy.speed = state.speed || enemy.speed;
    enemy.state = state.state || enemy.state;
    enemy.attackType = state.attackType || null;
    enemy.attackTimer = state.attackTimer || 0;
    enemy.attackDuration = state.attackDuration || enemy.attackDuration || 0;
    enemy.cooldown = state.cooldown || 0;
    enemy.stunned = state.stunned || 0;
    enemy.entering = !!state.entering;
    enemy.entryDelay = state.entryDelay || 0;
    enemy.openTime = state.openTime || 0;
    enemy.sparkTime = state.sparkTime || 0;
    enemy.quarry = state.quarry || 0;
    enemy.followUp = state.followUp ? { ...state.followUp } : null;
    enemy.hitGrace = state.hitGrace || 0;
    enemy.targetId = state.targetId || "";
    enemy.aimDistance = state.aimDistance || 0;
    enemy.attackHitDone = !!state.attackHitDone;
    enemy.volleyCount = state.volleyCount || 0;
    enemy.burnTicksLeft = state.burn?.left || 0;
    enemy.burnTickIn = state.burn?.next || 0;
    enemy.burnTickInterval = state.burn?.interval || 0;
    enemy.burnTickDamage = state.burn?.damage || 0;
    enemy.burnSourceId = state.burn?.owner || "";
    enemy.hoverHeight = state.hoverHeight || enemy.hoverHeight || 0;
    enemy.desiredRange = state.desiredRange || enemy.desiredRange || 0;
    enemy.exploration = !!state.exploration;
    enemy.tier = state.tier || enemy.tier || 1;
    enemy.vanguard = !!state.vanguard;
    enemy.delveId = state.delveId || "";
    if (enemy.delveId && !enemy.mantle) {
      const cave=raidSites.find(plan=>plan.id===enemy.delveId);
      if (cave) dressCaveEnemy(enemy,cave);
    }
    enemy.activityType = state.activityType || "";
    enemy.activityId = state.activityId || "";
    enemy.lastWorldSeen = clock.elapsedTime;
    if (enemy.networkAge) advanceRemoteAttack(enemy, enemy.networkAge);
    // A late frame may be behind the animation already shown. Don't
    // wind the same attack backwards or replay its strike cue.
    if (sameWindup && REMOTE_TELEGRAPH_STATES.has(enemy.state)) {
      enemy.attackTimer = Math.max(previousTimer, enemy.attackTimer);
    }
    if (enemy.group) {
      enemy.group.scale.setScalar(enemy.scale);
    }
    applyEnemyTierVisual(enemy);
    if (firstSeen) {
      enemy.position.copy(enemy.networkTargetPosition);
      enemy.yaw = enemy.networkTargetYaw;
      if (enemy.group) {
        const firstY = enemy.type === "dragon"
          ? (enemy.networkTargetY || enemy.hoverHeight || 2.2)
          : enemy.exploration
          ? explorationGroundWorldY(state.x || 0, state.z || 0)
          : (enemy.networkTargetY ?? 0);
        enemy.group.position.set(state.x || 0, firstY, state.z || 0);
        enemy.group.rotation.y = enemy.yaw;
      }
    }
    if (!firstSeen) {
      playEnemyStateSound(enemy, previousState, previousAttackType);
    }
  }

  function upsertEnemySnapshot(state, existing) {
    if (!state || !state.enemyId) {
      return null;
    }
    let enemy = existing.get(state.enemyId);
    const firstSeen = !enemy;
    if (!enemy) {
      enemy = createEnemyFromSnapshot(state);
    }
    applyEnemySnapshot(enemy, state, firstSeen);
    return enemy;
  }

  // Visual/impact palette per enemy-projectile variant. All variants ride the
  // same replicated fireball pipeline; only the look and impact cue differ.
  function fireballVariantStyle(variant) {
    if (variant === "venom") {
      return { shellMat: materials.venomOrb, coreMat: materials.venomOrbCore, glow: 0x8fd94a, impact: 0x9be04a, impactSfx: "venomImpact" };
    }
    if (variant === "hex") {
      return { shellMat: materials.hexOrb, coreMat: materials.hexOrbCore, glow: 0x6ff0cf, impact: 0x8affd2, impactSfx: "hexImpact" };
    }
    return { shellMat: materials.fire, coreMat: materials.fireCore, glow: 0xff7b2e, impact: 0xff7b2e, impactSfx: "fireballImpact" };
  }

  function createFireballVisual(state) {
    const variant = state.variant || "fire";
    const group = new THREE.Group();
    const ownedGeometries = [];
    const ownedMaterials = [];
    group.position.set(state.x || 0, state.y || 0.9, state.z || 0);
    let shell = null;
    let core = null;
    let style;
    if (variant === "arrow") {
      // Reuses the fireball pipeline but reads as a loosed arrow: a straight,
      // non-glowing shaft that the joiner sees replicated like any projectile.
      const shaft = makeCylinder(0.024, 0.024, 0.82, 6, materials.bowWood, 0, 0, 0);
      shaft.rotation.x = Math.PI / 2;
      const head = makeCylinder(0.0, 0.05, 0.16, 6, materials.steel.clone(), 0, 0, -0.47);
      ownedMaterials.push(head.material);
      head.rotation.x = -Math.PI / 2;
      const fletch = makeBox(0.014, 0.1, 0.16, materials.banditTunic, 0, 0, 0.34);
      group.add(shaft, head, fletch);
      style = { impact: 0xe7d4a6, impactSfx: "arrowImpact" };
    } else {
      style = fireballVariantStyle(variant);
      shell = new THREE.Mesh(new THREE.DodecahedronGeometry(.19), style.shellMat.clone());
      core = new THREE.Mesh(new THREE.OctahedronGeometry(.12), style.coreMat.clone());
      ownedGeometries.push(shell.geometry, core.geometry);
      ownedMaterials.push(shell.material, core.material);
      const glow = new THREE.PointLight(style.glow, variant === "hex" ? 2.2 : 2.6, 9, 1.7);
      shell.castShadow = true;
      group.add(shell, core, glow);
      if (variant === "hex") {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(.26, .023, 4, 6), style.coreMat.clone());
        ownedGeometries.push(ring.geometry);
        ownedMaterials.push(ring.material);
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
      }
    }
    scene.add(group);
    return assignFireballId({
      group,
      ownedGeometries,
      ownedMaterials,
      shell,
      core,
      variant,
      impactColor: style.impact,
      impactSfx: style.impactSfx,
      velocity: new THREE.Vector3(state.vx || 0, state.vy || 0, state.vz || 0),
      speed: state.speed || 5.1,
      turnRate: state.turnRate ?? 0.82,
      life: state.life || 4.2,
      damage: state.damage || 24,
      guardDamage: state.guardDamage || 36,
      targetId: state.targetId || online.localId,
      activityType: state.activityType || "",
      activityId: state.activityId || "",
      remoteControlled: true
    }, state.fireballId);
  }

  function upsertFireballSnapshot(state) {
    if (!state || !state.fireballId) {
      return null;
    }
    let fireball = game.fireballs.find(candidate => candidate.netId === state.fireballId);
    const firstSeen = !fireball;
    if (!fireball) {
      fireball = createFireballVisual(state);
      game.fireballs.push(fireball);
      const sound = fireball.variant === "arrow" ? "arrow" : fireball.variant === "venom" ? "spit"
        : fireball.variant === "hex" ? "hex" : "dragonFire";
      playPositionalSfx(sound, fireball.group.position, .75, sound === "dragonFire" ? 70 : 46);
    }
    fireball.remoteControlled = true;
    fireball.networkTargetPosition = fireball.networkTargetPosition || new THREE.Vector3();
    fireball.networkTargetPosition.set(state.x || 0, state.y ?? 0.9, state.z || 0);
    fireball.velocity.set(state.vx || 0, state.vy || 0, state.vz || 0);
    fireball.networkAge = Math.min(.12, online.viewDelaySeconds || 0);
    fireball.speed = state.speed || fireball.speed;
    fireball.turnRate = state.turnRate ?? fireball.turnRate;
    fireball.life = state.life || fireball.life;
    fireball.damage = state.damage || fireball.damage;
    fireball.guardDamage = state.guardDamage || fireball.guardDamage;
    fireball.targetId = state.targetId || fireball.targetId;
    fireball.activityType = state.activityType || "";
    fireball.activityId = state.activityId || "";
    fireball.lastWorldSeen = clock.elapsedTime;
    if (firstSeen) {
      fireball.group.position.copy(fireball.networkTargetPosition);
    }
    return fireball;
  }

  function upsertPotionSnapshot(state) {
    if (!state || !state.potionId) {
      return null;
    }
    let potion = game.potions.find(candidate => candidate.netId === state.potionId);
    if (!potion) {
      const kind = state.fullHeal ? "full" : state.kind || "small";
      potion = createHealthPotion(state.x || 0, state.z || 0, {
        kind,
        healAmount: state.healAmount,
        netId: state.potionId,
        activityType: state.activityType || "",
        activityId: state.activityId || ""
      });
      potion.remoteControlled = true;
      game.potions.push(potion);
    }
    potion.position.set(state.x || 0, explorationGroundWorldY(state.x || 0, state.z || 0), state.z || 0);
    potion.group.position.x = potion.position.x;
    potion.group.position.z = potion.position.z;
    potion.healAmount = state.healAmount || potion.healAmount;
    if (numberOrZero(state.pickupRadius) > 0) {
      potion.pickupRadius = state.pickupRadius;
    }
    potion.fullHeal = !!state.fullHeal;
    potion.kind = state.kind || potion.kind;
    potion.activityType = state.activityType || "";
    potion.activityId = state.activityId || "";
    potion.lastWorldSeen = clock.elapsedTime;
    return potion;
  }

  function removeActorsMissingFromSnapshot(collection, ids, idKey = "netId", removeActor = null) {
    for (let i = collection.length - 1; i >= 0; i -= 1) {
      const actor = collection[i];
      if (!actor[idKey] || ids.has(actor[idKey])) {
        continue;
      }
      if (removeActor) {
        removeActor(actor);
      } else {
        scene.remove(actor.group);
      }
      collection.splice(i, 1);
    }
  }

  function applyWorldSnapshot(world) {
    if (!world || online.role !== "join" || player.passage?.kind === "death") {
      return;
    }
    const previousPhase = online.roomPhase;
    online.roomPhase = sanitizeRoomPhase(world.roomPhase || previousPhase);
    if (previousPhase !== online.roomPhase) updateSessionMenu();
    if (dayClock.sync(world.dayPhase)) {
      daySyncedAt = performance.now();
    }
    game.wave = world.wave ?? game.wave;
    game.kills = world.kills ?? 0;
    game.nextWaveIn = world.nextWaveIn ?? 0;
    applyArenaActivitySnapshot(world.arenaActivity);
    applyDelveSnapshot(world.delves);
    for (const site of game.exploration.caves) {
      readRaid(site,world.raids?.[site.plan.id]);
      if (!world.raids) site.stocked=Array.isArray(world.caves) && world.caves.includes(site.plan.id);
    }

    const existing = new Map(game.enemies.map(enemy => [enemy.netId, enemy]));
    for (const state of world.enemies) {
      upsertEnemySnapshot(state, existing);
      existing.delete(state.enemyId);
    }
    if (existing.size) {
      for (const enemy of existing.values()) scene.remove(enemy.group);
      game.enemies = game.enemies.filter(enemy => !existing.has(enemy.netId));
    }

    const fireballIds = new Set();
    for (const fireballState of world.fireballs || []) {
      fireballIds.add(fireballState.fireballId);
      upsertFireballSnapshot(fireballState);
    }
    removeActorsMissingFromSnapshot(game.fireballs, fireballIds, "netId", removeProjectile);

    const potionIds = new Set();
    for (const potionState of world.potions || []) {
      potionIds.add(potionState.potionId);
      upsertPotionSnapshot(potionState);
    }
    removeActorsMissingFromSnapshot(game.potions, potionIds);
  }

  const REMOTE_TELEGRAPH_STATES = new Set(["attack", "lunge", "pulse", "draw", "spit", "hex", "fire"]);

  // Predict the same pose clock as the host between replicated states.
  // The host clears interrupted attacks on its next snapshot.
  function advanceRemoteAttack(enemy, dt) {
    // Opportunities and the gate queue run in real time, even during stun.
    if (enemy.entryDelay > 0) enemy.entryDelay = Math.max(0, enemy.entryDelay - dt);
    if (enemy.quarry > 0) enemy.quarry = Math.max(0, enemy.quarry - dt);
    tickEnemyCombat(enemy, dt);
    if (enemy.combos) tickKitStatus(enemy, dt);
    if (enemy.stunned > 0) {
      const held = Math.min(enemy.stunned, dt);
      enemy.stunned -= held;
      dt -= held;
    }
    if (!dt || !REMOTE_TELEGRAPH_STATES.has(enemy.state)) return;
    if (enemy.attackDuration > 0) {
      enemy.attackTimer = Math.min(enemy.attackDuration, enemy.attackTimer + dt);
    }
  }

  function updateRemoteWorldActors(dt) {
    for (const enemy of game.enemies) {
      if (!enemy.remoteControlled || enemy.dead) continue;
      const { x, z } = enemy.position;
      enemy.networkAge = followSample(enemy.position, enemy.networkTargetPosition, enemy.networkVelocity, enemy.networkAge, dt);
      enemy.velocity.set(enemy.position.x - x, 0, enemy.position.z - z).multiplyScalar(1 / Math.max(.001, dt));
      // The model already eases yaw in updateEnemyPose. A second filter
      // made charging enemies point away from their actual target.
      enemy.yaw = enemy.networkTargetYaw;
      advanceRemoteAttack(enemy, dt);
      if (enemy.exploration && horizontalDistanceSq(enemy.position, player.position) > EXPLORATION_NPC_VISIBLE_DISTANCE_SQ) continue;
      if (enemy.type === "dragon") {
        const targetY = enemy.networkTargetY || enemy.hoverHeight || 2.2;
        const y = lerp(enemy.group.position.y, targetY, 1 - Math.pow(0.0001, dt));
        enemy.group.position.set(enemy.position.x, y, enemy.position.z);
      } else {
        const groundY = enemy.exploration
          ? explorationGroundWorldY(enemy.position.x, enemy.position.z)
          : (enemy.networkTargetY ?? 0);
        enemy.group.position.set(enemy.position.x, groundY, enemy.position.z);
      }
      updateEnemyPose(enemy, dt);
      updateEnemyMovementAudio(enemy, dt);
    }

    for (const fireball of game.fireballs) {
      if (!fireball.remoteControlled) {
        continue;
      }
      fireball.networkAge = followSample(fireball.group.position, fireball.networkTargetPosition,
        fireball.velocity, fireball.networkAge, dt, true);
      if (fireball.shell) {
        fireball.shell.rotation.y += dt * 7.5;
        fireball.shell.rotation.x += dt * 5.8;
        const pulse = 1 + Math.sin(clock.elapsedTime * 18) * 0.14;
        fireball.shell.scale.setScalar(pulse);
        fireball.core.scale.setScalar(1.08 + Math.sin(clock.elapsedTime * 24) * 0.2);
      } else {
        fireball.group.rotation.y = Math.atan2(-fireball.velocity.x, -fireball.velocity.z);
        fireball.group.rotation.x = Math.atan2(fireball.velocity.y, Math.hypot(fireball.velocity.x, fireball.velocity.z));
      }
    }
  }

  function broadcastOnlineEffect(effect) {
    if (online.role !== "host" || !online.connected || !online.topic) {
      return;
    }
    online.effectSeq += 1;
    sendOnlineMessage({
      kind: "effect",
      effect: {
        ...effect,
        effectId: online.localId + "-" + online.effectSeq
      }
    });
  }

  // Show exactly which actor took the hit while the next world frame is
  // still in flight. Only the host resolves damage and grants a reward.
  function applyEnemyImpact(effect) {
    const enemy = game.enemies.find(actor => actor.netId === effect.enemyId);
    if (!enemy || enemy.dead) return;
    if (Number.isFinite(effect.health)) enemy.health = effect.health;
    if (effect.kill) {
      enemy.dead = true;
      brush.scatter(enemy);
      enemy.group.visible = false;
      return;
    }
    if (effect.hitBy && effect.hitBy !== online.localId) enemy.allyHitUntil = clock.elapsedTime + 3;
    enemy.openTime = effect.openTime || 0;
    enemy.sparkTime = effect.sparkTime || 0;
    // Replicate the owner's timed cue. Only the host can spend it.
    if (effect.hitBy === online.localId && effect.reward?.comboTime !== undefined) {
      const {affix,comboTime} = effect.reward;
      if (comboTime > 0) (enemy.combos ??= new Map()).set(effect.hitBy,{affix,time:comboTime});
      else enemy.combos?.delete(effect.hitBy);
    }
    enemy.followUp = effect.followUp ? { ...effect.followUp } : null;
    if (effect.stunned > 0) {
      enemy.stunned = effect.stunned;
      if (effect.interrupted) {
        enemy.state = "chase";
        enemy.attackType = null;
        enemy.attackTimer = 0;
      }
    }
    updateEnemyHealthBillboard(enemy);
  }

  function applyOnlineEffect(effect) {
    if (!effect || effect.ownerId === online.localId) {
      return;
    }
    if (effect.type === "impact") {
      if (effect.combatKey !== undefined && effect.combatKey !== combatKey()) return;
      if (effect.enemyId) applyEnemyImpact(effect);
      rewardStrike(effect.kill, effect.reward, effect.hitBy);
      const position = new THREE.Vector3(effect.x || 0, effect.y || 0, effect.z || 0);
      if (effect.assist) showAssist(effect.hitBy,effect.assist,position);
      if (effect.enemyId) showStrikeCue(position, effect.reward);
      spawnImpact(position, effect.color || 0xffffff, effect.count || 10, effect.kill ? "kill" : "hit");
      playPositionalSfx(effect.sfx || "enemyHit", position, effect.sfxIntensity || 0.8, effect.sfxDistance || 42);
      return;
    }
    if (effect.type === "action" && effect.state) {
      applyRemoteAction(effect.action, effect.state, { damageEnemies: false, broadcast: false });
    }
  }

  function removePotionById(potionId) {
    const index = game.potions.findIndex(potion => potion.netId === potionId);
    if (index < 0) {
      return null;
    }
    const [potion] = game.potions.splice(index, 1);
    scene.remove(potion.group);
    return potion;
  }

  function handlePotionPickupRequest(message) {
    if (online.role !== "host" || !message.potionId || !message.state) {
      return;
    }
    upsertRemotePlayer(message.state);
    const remote = online.remotePlayers.get(message.id);
    const potion = game.potions.find(candidate => candidate.netId === message.potionId);
    const remoteUnlockedSlots = potionSlotsUnlockedForLevel(remote ? remote.level : message.state.level);
    const remotePotionCount = clamp(Math.floor(numberOrZero(message.inventoryCount)), 0, POTION_INVENTORY_CAPACITY);
    const wantsStore = !!message.store
      && remotePotionCount < remoteUnlockedSlots
      && !!storedPotionFromDrop(potion)
      && potionStorableNow(potion);
    // No owner gate here: wizard Healing Draughts are shared party pickups,
    // including for the wizard who dropped them.
    if (!remote || !potion || (!wantsStore && remote.health >= remote.maxHealth)) {
      return;
    }
    const remotePosition = remote.targetPosition || remote.group.position;
    const distance = Math.hypot(remotePosition.x - potion.position.x, remotePosition.z - potion.position.z);
    if (distance > potion.pickupRadius + 1.0) {
      return;
    }
    gathering.take(potion, remote.rider);
    removePotionById(potion.netId);
    if (!wantsStore) {
      remote.health = potion.fullHeal ? remote.maxHealth : Math.min(remote.maxHealth, remote.health + potionValue(potion, apparelDefs[remote.motion?.apparelId]?.healing));
      if (remote.nameTag) {
        updateNameTag(remote.nameTag, remote.nameTag.text || "Player", remote.health, remote.maxHealth);
      }
    }
    // potionKind (not a second "kind" key, which would clobber the message
    // kind and break joiner-side dispatch) carries the drop type so the
    // requester can convert a stored pickup correctly.
    sendOnlineMessage({
      kind: "potionPicked",
      targetId: message.id,
      potionId: message.potionId,
      stored: wantsStore,
      potionKind: potion.kind,
      healAmount: potion.healAmount,
      fullHeal: potion.fullHeal
    });
    const sfx = wantsStore ? "bottle" : "potion";
    playPositionalSfx(sfx,potion.position,.9,36);
    broadcastOnlineEffect({ type: "impact", ownerId: message.id, x: potion.position.x, y: 0, z: potion.position.z, color: potionPickupColor(potion), count: 16, sfx, sfxIntensity: 0.9, sfxDistance: 36 });
  }

  function handleRemotePotionDrop(message) {
    if (online.role !== "host" || !message.state) {
      return;
    }
    upsertRemotePlayer(message.state);
    const remote = online.remotePlayers.get(message.id);
    if (!remote) {
      return;
    }
    const remotePosition = remote.targetPosition || remote.group.position;
    const x = Number.isFinite(message.x) ? message.x : remotePosition.x;
    const z = Number.isFinite(message.z) ? message.z : remotePosition.z;
    if (Math.hypot(remotePosition.x - x, remotePosition.z - z) > 4.0) {
      return;
    }
    const inArena = message.activityType === "arena"
      && arenaActivityActive()
      && arenaListIncludes(game.exploration.arenaActivity.participants, message.id);
    if (remote.character !== "wizard" || remote.level < abilityUnlockLevels.potion) return;
    const tier = wizardPotionTier(remote.level, defaultCombatTuning);
    game.potions.push(createHealthPotion(x, z, {
      kind: "wizard",
      healAmount: tier.heal,
      pickupRadius: tier.radius,
      activityType: inArena ? "arena" : "",
      activityId: inArena ? game.exploration.arenaActivity.activityId : ""
    }));
    trimPotionDrops();
    playPositionalSfx("bottle", {x,z}, .85, 36);
    broadcastOnlineEffect({ type: "impact", ownerId: message.id, x, y: 0, z, color: 0x7ae8ff, count: 12, sfx: "bottle", sfxIntensity: 0.85, sfxDistance: 36 });
    sendWorldSnapshot(true);
  }

  function handlePotionPicked(message) {
    if (!message || !message.potionId) {
      return;
    }
    const potion = removePotionById(message.potionId);
    gathering.take(potion, message.targetId === online.localId ? player.group : online.remotePlayers.get(message.targetId)?.rider);
    if (message.targetId !== online.localId) {
      return;
    }
    if (message.stored) {
      storePotionItem(storedPotionFromMessage(message));
      return;
    }
    const beforeHeal = player.health;
    player.health = message.fullHeal ? player.maxHealth : Math.min(player.maxHealth, player.health + potionValue(message,player.potionHealing));
    const healed = Math.ceil(player.health - beforeHeal);
    spawnImpact(player.position, 0xff7f96, 18, "boon");
    playSfx("potion", message.fullHeal ? 1.15 : 0.9);
    showBanner(message.fullHeal ? "Fully recovered" : "Recovered +" + healed);
  }

  function handlePlayerDamageMessage(message) {
    if (!message || message.targetId !== online.localId || atBell()
        || (game.state !== "playing" && game.state !== "paused")) return;
    const activity = activeCombatActivity();
    if (activity && !arenaListIncludes(activity.participants, online.localId)) return;
    const contact = message.playerCombat;
    let rule, attacker;
    if (contact) {
      rule = online.combatRules[0];
      if (rule === "coop" || contact.revision !== online.combatRules[1]
          || !roomCombatant(online.localId)) return;
      if (contact.id && (rule !== "pvp" || contact.life !== online.pvpLife
          || (online.pvpBoard && (contact.round !== online.pvpBoard.round || online.pvpBoard.winner)))) return;
      attacker = online.remotePlayers.get(contact.attacker);
    }
    // A delayed hit from the previous wave must not consume a fresh ward.
    if (message.combatKey !== undefined && message.combatKey !== combatKey()) return;
    const direction = new THREE.Vector3(message.dx || 0, 0, message.dz || 0);
    if (direction.lengthSq() < 0.0001) {
      direction.copy(forwardFromYaw(player.yaw, direction)).multiplyScalar(-1);
    } else {
      direction.normalize();
    }
    // Only the defender knows whether the impact consumed a parry or ward.
    // Send their actual vitals immediately instead of guessing raw damage.
    const { guard, parryWindow, invulnTimer } = player;
    const ward = activity?.ward;
    const { x, z } = player.position;
    const health = player.health;
    const pvpHits = online.pvpHits;
    const opponent = contact ? online.pvpBoard?.standings.find(p => p.id === contact.attacker)?.name
      || attacker?.nameTag?.text || "Another player" : "";
    applyPlayerDamage(message.damage || 0, message.guardDamage || 0, direction, message.extraPush || 0,
      message.stun, false, rule && { mode: rule, opponent });
    if (contact?.id && player.health < health) {
      if (player.health <= 0) {
        const result = { kind: "pvpDefeat", hit: contact.id, assists: pvpHits.slice() };
        if (online.role === "host") {
          if (online.pvpLedger.confirm(online.localId, result)) publishPvpBoard();
        } else {
          sendOnlineMessage(result);
        }
      } else {
        pvpHits.push(contact.id);
        if (pvpHits.length > PVP_ASSIST_LIMIT) pvpHits.shift();
      }
    }
    if (contact && player.health > 0 && player.health < health && player.guard === guard && !player.stunTime) {
      showDefense(opponent + " · −" + Math.ceil(health - player.health) + " HP");
    }
    // Defeat can already have sent a respawn or activity-leave message.
    if (activity !== activeCombatActivity() || player.position.x !== x || player.position.z !== z
        || (contact && player.health <= 0)) return;
    const outcome = invulnTimer > 0 ? "evade"
      : ward && !activity.ward ? "ward"
      : parryWindow > 0 && !player.parryWindow ? "parry"
      : player.guard < guard ? "block" : "hit";
    sendOnlineMessage({
      kind: "state", state: serializePlayerState(),
      defense: { outcome, hostId: message.id, combatKey: combatKey() }
    });
  }

  function showRemoteDefense(id, defense) {
    if (defense.hostId !== online.hostId || defense.combatKey !== combatKey() || atBell()) return;
    const target = combatTargetById(id);
    if (!target || target.local) return;
    const outcome = defense.outcome;
    if (!["parry", "ward", "evade", "block", "hit"].includes(outcome)) return;
    const color = outcome === "parry" ? 0xffd889 : outcome === "ward" ? 0x8dffd4
      : outcome === "evade" ? 0xbfe9ff : outcome === "block" ? 0x99ddff : 0xff6350;
    const impact = target.position.clone();
    impact.y += 1.05;
    spawnImpact(impact, color, 12, outcome === "ward" ? "parry" : outcome);
    const sound = outcome === "parry" ? "parry" : outcome === "evade" ? "evade"
      : outcome === "hit" ? "enemyHit" : "block";
    playPositionalSfx(sound, impact, .8, 36);
  }

  function explorationRewardForEnemy(enemy) {
    // Dragons pay out like the group encounter they now are (was 28).
    const base = enemy.type === "dragon" ? 60
      : enemy.type === "wisp" ? 14
      : enemy.type === "spider" ? 10
      : enemy.type === "briarBeast" ? 13
      : enemy.type === "banditArcher" ? 14
      : enemy.type === "sandViper" ? 13
      : enemy.type === "bonewarden" ? 16
      : enemy.type === "bogLurker" ? 15
      : enemy.type === "bellDiver" || enemy.type === "sunScorpion" || enemy.type === "frostHart" ? 18
      : 12;
    return Math.round(base * (enemy.xpMul || 1));
  }

  function explorationProgressForEnemy(enemy) {
    const progress = ["raiders"];
    if (enemy.type === "spider") {
      progress.push("spiders");
    } else if (enemy.type === "dragon") {
      progress.push("dragons");
      if (wildDragon(enemy)) progress.push("drakeEmber");
    } else if (enemy.type === "wisp") {
      progress.push("wisps");
    } else if (enemy.type === "briarBeast") {
      progress.push("briarStalkers");
    }
    return progress;
  }

  function grantExplorationKill(xp, progress, assist, x, z, bonus=0) {
    // Surface drops persist on the map. Bank underground kills immediately
    // because the save resumes outside the entrance.
    if (caveAt(game.exploration,{x,z})) payCrowns(huntPay(xp)+bonus);
    else game.exploration.crownDrops.add(x, z, huntPay(xp));
    awardExplorationXp(xp);
    if (assist) showDefense("Assist  ·  +" + fieldXp(xp) + " XP");
    for (const questType of progress) {
      if (questType === "drakeEmber") {
        if (getQuest("skyDrake")?.progress === 1) updateQuestProgress("skyDrake", 1);
      } else if (questType !== "skyDrake") updateQuestProgress(questType, 1);
    }
  }

  function applyExplorationEnemyReward(enemy, sourceId) {
    const xp = explorationRewardForEnemy(enemy);
    const progress = explorationProgressForEnemy(enemy);
    const claimId = enemy.netId + "/" + Date.now();
    const x = netRound(enemy.position.x), z = netRound(enemy.position.z);
    const partyKill=enemy.delveRoom?.run && enemy.type===enemy.delveRoom.plan.guardian;
    const bonus=partyKill ? enemy.delveRoom.run.veteran : 0;
    const grant = targetId => {
      const assist = targetId !== sourceId;
      if (targetId === online.localId) grantExplorationKill(xp, progress, assist, x, z, bonus);
      else sendOnlineMessage({ kind: "enemyReward", targetId, claimId, xp, progress, assist, x, z, bonus:bonus || undefined });
    };
    grant(sourceId);
    // Leave the finisher's reward intact. An assist lasts ten seconds and
    // reaches a fully drawn Heartseeker even on uneven terrain.
    if (online.role === "host" && online.connected && (enemy.recentHits || partyKill)) {
      for (const target of combatTargets()) {
        if (target.id === sourceId) continue;
        const actor = target.local ? player : online.remotePlayers.get(target.id);
        if (partyKill && horizontalDistanceSq(enemy.position,target.position)<=32**2) {
          grant(target.id);
          continue;
        }
        const lastHit = enemy.recentHits?.get(actor);
        if (lastHit !== undefined && clock.elapsedTime - lastHit <= 10
            && horizontalDistanceSq(enemy.position, target.position) <= 80 * 80) {
          grant(target.id);
        }
      }
    }
    enemy.recentHits = null;
  }

  function handleEnemyReward(message) {
    if (!message || online.role !== "join" || !online.connected || !messageFromKnownHost(message)
        || message.targetId !== online.localId || game.mode !== "exploration" || activeCombatActivity()
        || (message.mode && message.mode !== game.mode) || (game.state !== "playing" && game.state !== "paused")) return;
    if (!Number.isSafeInteger(message.xp) || message.xp <= 0 || !Array.isArray(message.progress)) return;
    // Older hosts send only the finisher reward, without a claim ID.
    if (message.claimId) {
      const claims = online.enemyRewardClaims ??= new Set();
      const key = message.id + "/" + message.claimId;
      if (claims.has(key)) return;
      claims.add(key);
      if (claims.size > 128) claims.delete(claims.values().next().value);
    }
    // A host running the older build has no drop coordinates.
    const point = message.x === undefined && message.z === undefined ? player.position : message;
    grantExplorationKill(message.xp, message.progress, message.assist === true, point.x, point.z,
      Number.isInteger(message.bonus) && message.bonus>=30 && message.bonus<=maxLevel ? message.bonus : 0);
  }

  function handleOnlineMessage(message, bytes = 0) {
    if (message.id === online.localId) return;
    if (online.role === "host" && message.id && online.kickedIds.has(message.id)) {
      sendOnlineMessage({ kind: "kick", targetId: message.id });
      return;
    }
    if (message.kind === "ping") {
      // RTT probe: only the host echoes, giving joiners a host round-trip.
      if (online.role === "host") {
        sendOnlineMessage({ kind: "pong", t: message.t, to: message.id });
      }
      return;
    }
    if (message.kind === "pong") {
      if (online.role === "join" && message.id === online.hostId && message.to === online.localId && Number.isFinite(message.t)) {
        const rtt = performance.now() - message.t;
        // A probe held during startup or a background tab suspension
        // must not skew the next several seconds of motion.
        if (rtt < 0 || rtt > 2000) return;
        // Estimate the age of a guest’s view from half the round-trip time.
        networkDebug.rttMs = networkDebug.rttMs > 0 ? networkDebug.rttMs * 0.6 + rtt * 0.4 : rtt;
        online.viewDelaySeconds = clamp(networkDebug.rttMs / 2000, 0, REMOTE_LAG_COMP_MAX);
      }
      return;
    }
    if (message.kind === "chat") {
      handleIncomingChat(message);
      return;
    }
    if (message.kind === "welcome" && message.targetId && message.targetId !== online.localId) return;
    if (online.role === "join" && message.kind === "welcome" && !online.hostId) online.hostId = message.id;
    if (online.role === "join" && message.id === online.hostId && message.combatRules
        && receivedRoomCombat(message.combatRules, online.combatRules[1])) {
      online.combatRules = message.combatRules;
      updateSessionMenu();
    }
    if (online.role === "join" && online.combatRules?.[0] === "pvp" && message.pvpBoard
        && message.id === online.hostId) receivePvpBoard(message.pvpBoard);
    if (message.kind === "pvpDefeat") {
      if (online.role === "host" && online.combatRules[0] === "pvp"
          && online.pvpLedger?.confirm(message.id, message)) publishPvpBoard();
      return;
    }
    if (message.kind !== "world" && online.role === "join" && message.roomPhase && message.id === online.hostId
        && online.roomPhase !== sanitizeRoomPhase(message.roomPhase)) {
      online.roomPhase = sanitizeRoomPhase(message.roomPhase);
      updateSessionMenu();
    }
    if (message.state && message.id) {
      message.state.id = message.id;
    }
    if (message.kind === "kick" && message.targetId === online.localId) {
      leaveRoomToMenu("Removed by host", false);
      return;
    }
    if (message.kind === "roomClosed" && online.role === "join" && messageFromKnownHost(message)) {
      leaveRoomToMenu("Room closed", false);
      return;
    }
    if (message.kind === "playerDamage") {
      if (online.role === "join" && messageFromKnownHost(message)) handlePlayerDamageMessage(message);
      return;
    }
    if (message.kind === "enemyReward") {
      handleEnemyReward(message);
      return;
    }
    if (message.kind === "arenaReward") {
      handleArenaReward(message);
      return;
    }
    if (message.kind === "arenaQueued") {
      if (!messageFromKnownHost(message) || message.targetId !== online.localId) {
        return;
      }
      if (message.ready) {
        showBanner("Crownring bell is open", 2.2);
      } else {
        showBanner("Queued for the next Crownring bell", 2.4);
      }
      return;
    }
    if (message.kind === "potionPickup") {
      handlePotionPickupRequest(message);
      return;
    }
    if (message.kind === "dropPotion") {
      handleRemotePotionDrop(message);
      return;
    }
    if (message.kind === "arenaStartRequest") {
      if (online.role !== "host" || game.mode !== "exploration" || game.state !== "playing") {
        return;
      }
      if (message.state) {
        upsertRemotePlayer(message.state);
      }
      startCrownringArenaActivity();
      return;
    }
    if (message.kind === "delveSeal") {
      if (online.role !== "host" || game.mode !== "exploration" || arenaActivityActive()) return;
      const site = game.exploration.delves.find(s => s.plan.id === message.site);
      const actor = combatTargetById(message.id);
      if (actor && site && (message.index === 0 || message.index === 1) &&
          canReachDelvePoint(actor.position, site.runes[message.index],4.2)) activateSeal(site,message.index);
      return;
    }
    if (message.kind === "arenaLeaveRequest" || message.kind === "arenaDefeated") {
      if (online.role !== "host") {
        return;
      }
      if (message.state) {
        upsertRemotePlayer(message.state);
      }
      removeArenaParticipant(message.id);
      return;
    }
    if (message.kind === "potionPicked") {
      if (!messageFromKnownHost(message)) {
        return;
      }
      handlePotionPicked(message);
      return;
    }
    if (message.kind === "world") {
      // A guest picking a hero has no terrain yet. The next snapshot is complete.
      if (online.role !== "join" || !messageFromKnownHost(message)) return;
      if (game.state === "menu") {
        if (message.state) upsertRemotePlayer(message.state);
        return;
      }
      if (message.seq != null && (!Number.isSafeInteger(message.seq) || message.seq <= online.lastWorldSeq)) return;
      const world = decodeWorld(message.packed ?? message.world);
      if (!world) return;
      if (message.seq != null) online.lastWorldSeq = message.seq;
      const now = performance.now();
      networkDebug.lastWorldAt = now;
      networkDebug.lastWorldBytes = bytes;
      networkDebug.worldSamples.push(now);
      while (networkDebug.worldSamples.length && now - networkDebug.worldSamples[0] > 4000) {
        networkDebug.worldSamples.shift();
      }
      applyWorldSnapshot(world);
      if (message.state) upsertRemotePlayer(message.state);
      return;
    }
    if (message.kind === "effect") {
      if (online.role !== "join" || game.state === "menu" || !messageFromKnownHost(message)) return;
      if (message.effect?.effectId) {
        const seen = online.seenEffects ??= new Set();
        if (seen.has(message.effect.effectId)) return;
        seen.add(message.effect.effectId);
        if (seen.size > 128) seen.delete(seen.values().next().value);
      }
      applyOnlineEffect(message.effect);
      return;
    }
    if (online.role === "join" && message.kind === "welcome" && message.mode && game.state !== "playing" && game.mode !== message.mode) {
      setGameMode(message.mode);
    }
    if (message.state) {
      upsertRemotePlayer(message.state);
      if (message.kind === "state" && message.defense) showRemoteDefense(message.id, message.defense);
      if (online.role === "host") {
        maybeQueueArenaLateParticipant(message.id, message.state);
        if (online.combatRules?.[0] === "pvp" && message.state.playing && validPvpLife(message.state.pvpLife)
            && online.pvpLedger?.track(message.id, sanitizePlayerName(message.state.name))) publishPvpBoard();
      }
      if (online.role === "join" && message.kind === "welcome") {
        updateOnlineStatus("Joined room");
        if (game.menuPhase === "joinSetup") setMenuPhase("joinReady");
      }
    }
    if (message.kind === "hello" && online.role === "host") {
      updateOnlineStatus("Player joined");
      const pvpBoard = online.combatRules[0] === "pvp" ? online.pvpBoard : undefined;
      sendOnlineMessage({ kind: "welcome", targetId: message.id, state: serializePlayerState(), pvpBoard });
      if (message.state?.playing) sendWorldSnapshot(true);
    }
    if (message.kind === "state" && !message.state) {
      upsertRemotePlayer(message);
    }
    if (message.kind === "action" && message.state) {
      if (online.role === "host") {
        applyRemoteAction(message.action, { ...message.state, id: message.id }, { damageEnemies: true, broadcast: true });
      } else if (message.id === online.hostId) {
        applyRemoteAction(message.action, message.state, { damageEnemies: false, broadcast: false });
      }
    }
  }

  function remotePalette(id) {
    // Keep class colors readable. Only embroidery, clasps and map indicators
    // identify individual party members.
    const schemes = [
      { trim: 0xffda8a, glow: 0x7ae8ff },
      { trim: 0xb2efab, glow: 0x9fffd1 },
      { trim: 0xeebdff, glow: 0xc8abff },
      { trim: 0xffcd84, glow: 0xffd889 },
      { trim: 0x9fd3ff, glow: 0x9fd3ff }
    ];
    return schemes[hashString(id || "remote") % schemes.length];
  }

  function createRemoteKnightDetails(group, palette) {
    return createHeroDetails(group, "knight", defaultWeaponByCharacter.knight, palette);
  }

  function createRemoteRangerDetails(group, palette) {
    return createHeroDetails(group, "ranger", defaultWeaponByCharacter.ranger, palette);
  }

  function createRemoteWizardDetails(group, palette) {
    return createHeroDetails(group, "wizard", defaultWeaponByCharacter.wizard, palette);
  }

  function createRemoteSentinelDetails(group, palette) {
    return createHeroDetails(group, "sentinel", defaultWeaponByCharacter.sentinel, palette);
  }

  function createRemotePlayerModel(character, id) {
    const group = new THREE.Group();
    const rider = new THREE.Group();
    const allyMode = game.mode === "exploration";
    const palette = remotePalette(id);
    const marker = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.58, 32),
      new THREE.MeshBasicMaterial({ color: allyMode ? 0x7ae8ff : 0xff705c, transparent: true, opacity: 0.5, depthWrite: false })
    );
    marker.rotation.x = Math.PI / 2;
    marker.position.y = 0.03;
    group.add(marker, rider);
    const details = character === "wizard"
      ? createRemoteWizardDetails(rider, palette)
      : character === "ranger"
      ? createRemoteRangerDetails(rider, palette)
      : character === "sentinel"
      ? createRemoteSentinelDetails(rider, palette)
      : createRemoteKnightDetails(rider, palette);
    const nameTag = createNameTag("", allyMode ? palette.glow : palette.trim);
    nameTag.sprite.position.set(0, details.nameTagY, 0);
    rider.add(nameTag.sprite);
    const horse = createHorseModel();
    horse.group.visible = false;
    horse.walkTime = Math.random() * 10;
    scene.add(horse.group);
    scene.add(group);
    return {
      group,
      rider,
      horse,
      marker,
      nameTag,
      leftLeg: details.leftLeg,
      rightLeg: details.rightLeg,
      leftArm: details.leftArm,
      rightArm: details.rightArm,
      body: details.body,
      motion: details.motion,
      weaponPivot: details.weaponPivot,
      shieldPivot: details.shieldPivot || null,
      resolveAura: details.resolveAura || null,
      castGlow: details.castGlow || null,
      burstRing: details.burstRing || null,
      renderedWeaponId: defaultWeaponByCharacter[characterKey(character)],
      character,
      modeKey: game.mode,
      targetPosition: new THREE.Vector3(),
      lastPosition: new THREE.Vector3(),
      health: 100,
      maxHealth: 100,
      mountTackId: "",
      renderedMountId: "horse",
      walkTime: 0,
      // Replicated ability pose state, driven by triggerRemoteActionPose.
      actionAnim: "",
      actionAnimTimer: 0,
      actionAnimDuration: 0,
      actionAnimHitDone: false,
      resolveVisualTimer: 0
    };
  }

  function createNameTag(text, color) {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 112;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
    sprite.scale.set(3.15, 1.1, 1);
    const tag = { canvas, texture, sprite, text: "", color, health: -1, maxHealth: -1 };
    updateNameTag(tag, text, 1, 1);
    return tag;
  }

  function updateNameTag(tag, text, health = tag.health, maxHealth = tag.maxHealth) {
    const label = sanitizePlayerName(text);
    const safeMaxHealth = Math.max(1, numberOrZero(maxHealth) || 1);
    const safeHealth = clamp(numberOrZero(health), 0, safeMaxHealth);
    const roundedHealth = Math.round(safeHealth);
    const roundedMaxHealth = Math.round(safeMaxHealth);
    if (tag.text === label && tag.health === roundedHealth && tag.maxHealth === roundedMaxHealth) {
      return;
    }
    tag.text = label;
    tag.health = roundedHealth;
    tag.maxHealth = roundedMaxHealth;
    const healthRatio = clamp(safeHealth / safeMaxHealth, 0, 1);
    const ctx = tag.canvas.getContext("2d");
    ctx.clearRect(0, 0, tag.canvas.width, tag.canvas.height);
    ctx.fillStyle = "rgba(5, 9, 11, 0.72)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 3;
    roundRect(ctx, 28, 10, 264, 44, 13);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#" + tag.color.toString(16).padStart(6, "0");
    ctx.font = "900 23px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 160, 32, 236);

    const barX = 46;
    const barY = 68;
    const barWidth = 228;
    const barHeight = 16;
    ctx.fillStyle = "rgba(7, 12, 12, 0.74)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    roundRect(ctx, barX, barY, barWidth, barHeight, 8);
    ctx.fill();
    ctx.stroke();
    const fillWidth = Math.max(4, (barWidth - 6) * healthRatio);
    ctx.fillStyle = healthRatio > 0.55 ? "#63f28f" : healthRatio > 0.28 ? "#ffd166" : "#ff6350";
    roundRect(ctx, barX + 3, barY + 3, fillWidth, barHeight - 6, 5);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
    ctx.font = "800 10px system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(roundedHealth + "/" + roundedMaxHealth, barX + barWidth - 8, barY + barHeight / 2, 78);
    tag.texture.needsUpdate = true;
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function removeRemotePlayer(remote) {
    remote.follower?.group.removeFromParent();
    scene.remove(remote.group);
    if (remote.horse) {
      scene.remove(remote.horse.group);
      remote.horse.dispose?.();
    }
  }

  function upsertRemotePlayer(state) {
    online.absentSince.delete(state.id);
    let remote = online.remotePlayers.get(state.id);
    const previousName = remote?.nameTag?.text;
    const previousCharacter = remote?.character;
    const nextCharacter = state.character || "knight";
    if (!remote || remote.character !== nextCharacter || remote.modeKey !== game.mode) {
      const previous = remote;
      const previousPosition = previous ? previous.group.position.clone() : null;
      const previousTarget = previous ? previous.targetPosition.clone() : null;
      const previousWalk = previous ? previous.walkTime : 0;
      const previousHorsePosition = previous && previous.horse ? previous.horse.group.position.clone() : null;
      if (previous) {
        removeRemotePlayer(previous);
      }
      remote = createRemotePlayerModel(nextCharacter, state.id);
      online.remotePlayers.set(state.id, remote);
      remote.group.position.copy(previousPosition || new THREE.Vector3(
        state.x || 0,
        explorationGroundWorldY(state.x || 0, state.z || 0),
        state.z || 0
      ));
      remote.targetPosition.copy(remote.group.position);
      const horseX = state.horseX ?? state.x ?? 0;
      const horseZ = state.horseZ ?? state.z ?? 0;
      remote.horse.group.position.copy(previousHorsePosition || new THREE.Vector3(
        horseX,
        explorationGroundWorldY(horseX, horseZ),
        horseZ
      ));
      remote.horseTargetPosition = remote.horse.group.position.clone();
      if (previousTarget) {
        remote.targetPosition.copy(previousTarget);
      }
      remote.walkTime = previousWalk;
    }
    const entering = !remote.playing && state.playing === true;
    remote.playing = state.playing === true;
    remote.group.visible = remote.playing;
    remote.worldWire = state.worldWire;
    remote.roomCombat = state.roomCombat === 1;
    remote.pvpLife = validPvpLife(state.pvpLife) ? state.pvpLife : "";
    if (remote.lastSeen && state.health < remote.health) remote.hurtTimer = .42;
    remote.blocking = !state.mounted && !!state.guarding;
    remote.motion.parry = clamp(numberOrZero(state.parryPose), 0, .28);
    remote.health = state.health ?? remote.health;
    const stage = state.passage;
    if (stage && Object.hasOwn(passageDuration, stage.kind)) {
      const elapsed = remote.passage?.kind === stage.kind ? remote.passage.time : 0;
      remote.passage = { kind: stage.kind, time: Math.max(elapsed, numberOrZero(stage.time)) };
    } else {
      remote.passage = null;
    }
    remote.maxHealth = state.maxHealth ?? remote.maxHealth;
    // Honor the joiner's dodge: store when their reported i-frame window ends
    // on the host clock. We trust the full reported remainder (it is already
    // stale by ~half RTT), which biases in the dodger's favor within the short
    // window — the right call for responsiveness.
    if (numberOrZero(state.iframe) > 0) {
      remote.iframeExpiresAt = clock.elapsedTime + clamp(numberOrZero(state.iframe), 0, DODGE_IFRAME_SECONDS);
    }
    remote.viewDelay = clamp(numberOrZero(state.viewDelay), 0, REMOTE_LAG_COMP_MAX);
    remote.cleared = state.clearedCave || "";
    remote.level = clamp(Math.floor(numberOrZero(state.level) || 1), 1, maxLevel);
    if (remote.nameTag) {
      updateNameTag(remote.nameTag, state.name || "Player", remote.health, remote.maxHealth);
    }
    const claimedProfile = sanitizedCombatProfile(nextCharacter, state.weaponId, state.perks, state.level);
    remote.combatProfile = claimedProfile;
    remote.weaponId = remote.combatProfile.weaponId;
    remote.perks = remote.combatProfile.perks.slice();
    remote.motion.wearApparel?.(state.apparelId);
    remote.motion.wearSkin?.(state.skinId);
    remote.familiarId = familiarId(state.familiarId);
    if (remote.weaponPivot && remote.renderedWeaponId !== remote.weaponId) {
      remote.renderedWeaponId = remote.weaponId;
      remote.weaponPivot.clear();
      remote.weaponPivot.add(buildWeaponModel(remote.weaponId));
    }
    remote.targetPosition.set(
      state.x || 0,
      explorationGroundWorldY(state.x || 0, state.z || 0),
      state.z || 0
    );
    remote.targetYaw = state.yaw || 0;
    if (nextCharacter === "ranger") {
      const drawing = ["arrow", "pierce", "heartseeker"].includes(state.drawing);
      remote.draw = drawing ? { kind: state.drawing, power: clamp(numberOrZero(state.tension), 0, 1) } : null;
      if (drawing) remote.attackAimPitch = clamp(numberOrZero(state.aimPitch), AIM_PITCH_MIN, AIM_PITCH_MAX);
    }
    remote.networkAge = Math.min(.12, online.role === "host" ? remote.viewDelay : online.viewDelaySeconds || 0);
    remote.networkVelocity ??= new THREE.Vector3();
    remote.networkVelocity.set(clamp(numberOrZero(state.vx), -40, 40), 0, clamp(numberOrZero(state.vz), -40, 40));
    if (entering || remote.group.position.distanceToSquared(remote.targetPosition) > 64) {
      remote.group.position.copy(remote.targetPosition);
      remote.group.rotation.y = remote.targetYaw;
    }
    remote.hasHorse = remote.playing && !!state.hasHorse && game.mode === "exploration";
    remote.airY = remote.hasHorse && (state.mountId==="drake" || state.mountId==="starwhale")
      && Number.isFinite(state.airY) ? clamp(state.airY,-30,ceiling) : null;
    if (remote.airY!=null) remote.targetPosition.y=remote.airY;
    remote.mountTackId = state.mountTackId === ROADWARDEN_TACK_ID ? ROADWARDEN_TACK_ID : "";
    const nextMountId = mountIds.includes(state.mountId) ? state.mountId : "horse";
    if (remote.horse && remote.renderedMountId !== nextMountId) {
      const mountPosition = remote.horse.group.position.clone();
      const mountYaw = remote.horse.group.rotation.y;
      const mountWalk = remote.horse.walkTime || 0;
      scene.remove(remote.horse.group);
      remote.horse.dispose?.();
      remote.horse = buildMountModel(nextMountId, remote.mountTackId);
      remote.horse.walkTime = mountWalk;
      remote.horse.group.position.copy(mountPosition);
      remote.horse.group.rotation.y = mountYaw;
      remote.horse.group.visible = !!remote.hasHorse;
      scene.add(remote.horse.group);
      remote.renderedMountId = nextMountId;
    }
    setHorseTack(remote.horse, remote.mountTackId);
    remote.horse?.dress?.(state.coatId, state.armorId);
    const boarding = !!state.mounted && remote.hasHorse;
    if (remote.hasHorse && remote.mounted !== undefined && remote.mounted !== boarding) {
      const from = remote.rider.getWorldPosition(new THREE.Vector3());
      startVault(remote.horse, from, remote.targetPosition, boarding, quietMotion.checked);
      if (boarding) remote.group.position.copy(remote.targetPosition);
    }
    remote.mounted = boarding;
    if (state.jump != null || remote.jump) {
      const canLeap = !boarding || !mounts[nextMountId].airSpeed;
      readJump(remote, canLeap ? state.jump : null, boarding);
    }
    if (remote.horse) trackRun(remote.horse, remote.targetPosition, remote.networkVelocity,
      boarding && remote.airY == null && !remote.passage && remote.health > 0, true);
    if (!remote.horseTargetPosition) {
      remote.horseTargetPosition = new THREE.Vector3();
    }
    const targetHorseX = state.horseX ?? state.x ?? 0;
    const targetHorseZ = state.horseZ ?? state.z ?? 0;
    remote.horseTargetPosition.set(
      targetHorseX,
      remote.airY ?? explorationGroundWorldY(targetHorseX, targetHorseZ),
      targetHorseZ
    );
    remote.horseTargetYaw = state.horseYaw ?? state.yaw ?? 0;
    if (remote.hasHorse && (entering || remote.horse.group.position.distanceToSquared(remote.horseTargetPosition) > 64)) {
      remote.horse.group.position.copy(remote.horseTargetPosition);
      remote.horse.group.rotation.y = remote.horseTargetYaw;
    }
    remote.lastSeen = clock.elapsedTime;
    if (previousCharacter !== remote.character || previousName !== remote.nameTag?.text) updateRoomRoster();
  }

  function constrainFollower(position) {
    if (game.mode !== "exploration") return;
    const cave = caveAt(game.exploration,position);
    if (cave) constrainCave(cave,position,.45);
    else if (!activeCombatActivity()) resolveExplorationPosition(position,tmpVec.set(0,0,0),.32);
  }

  function updateFollower(hero, id, riding, dt) {
    if (!id && !hero.follower) return;
    if (hero.follower?.id !== id) {
      hero.follower?.group.removeFromParent();
      hero.follower = id ? createFamiliar(id) : null;
      if (hero.follower) scene.add(hero.follower.group);
    }
    const pet = hero.follower;
    if (!pet) return;
    const position = hero.group.position;
    const grounded = hero===player ? !game.exploration.sky?.air : hero.airY==null;
    const visible = grounded && hero.group.visible && !hero.passage && hero.health > 0 &&
      (hero === player || horizontalDistanceSq(position,player.position) < 70**2);
    pet.group.visible = visible;
    if (!visible) { pet.placed = false; return; }
    const gold = id === "glowroot" && hero === player && !player.draw && game.mode === "exploration" &&
      !localPlayerInSharedActivity() && seekGold(position,game.exploration.hoards);
    followHero(pet,position,hero.group.rotation.y,riding,dt,quietMotion.checked ? 0 : sceneryTime,
      explorationGroundWorldY,wallBetween,gold,constrainFollower);
    clearLens(pet.group,.45,id === "amber" ? 1.1 : .55);
  }

  function updateRemotePlayers(dt) {
    for (const [id, left] of online.absentSince) {
      if (clock.elapsedTime - left < 16) continue;
      online.absentSince.delete(id);
      removeArenaParticipant(id, false);
    }
    const activity = activeCombatActivity();
    const inside = localPlayerInSharedActivity();
    for (const [id, remote] of online.remotePlayers) {
      remote.group.visible = remote.playing && (!activity || arenaListIncludes(activity.participants, id) === inside);
      const before = remote.lastPosition.copy(remote.group.position);
      remote.networkAge = followSample(remote.group.position, remote.targetPosition, remote.networkVelocity, remote.networkAge, dt);
      if (remote.jump) advanceJump(remote,dt);
      remote.group.position.y = remote.airY ?? explorationGroundWorldY(remote.group.position.x, remote.group.position.z) + (remote.jump?.rise || 0);
      if (remote.airY>=cloudLine && !(game.exploration.sky?.air?.y>=cloudLine)) remote.group.visible=false;
      remote.group.rotation.y = lerpAngle(remote.group.rotation.y, (remote.mounted ? remote.horseTargetYaw : remote.targetYaw) || 0, 1 - Math.exp(-19 * dt));
      const moved = Math.hypot(remote.group.position.x-before.x,remote.group.position.z-before.z);
      const remoteSpeed = moved / Math.max(0.001, dt);
      remote.walkTime += moved * 2.8;
      const riderEase = 1 - Math.pow(0.0001, dt);
      if (!remote.mounted) poseRiderLegs(remote, false, 0, riderEase);
      updateRemoteActionPose(remote, dt);
      if (remote.passage) {
        const stage = remote.passage;
        stage.time = Math.min(stage.time + dt, passageDuration[stage.kind]);
        posePassage(remote, stage.kind, stage.time, quietMotion.checked);
        updateCharacterGrips(remote);
      } else {
        poseHero(remote, dt, clock.elapsedTime, remote.group.position.x - before.x, remote.group.position.z - before.z, remote.mounted);
        if (remote.mounted) updateMountedPlayerPose(dt, remote);
        updateCharacterGrips(remote);
        settleRoll(remote);
      }
      if (remote.horse) {
        remote.horse.group.visible = remote.group.visible && !!remote.hasHorse;
        if (remote.hasHorse) {
          const previousHorseX = remote.horse.group.position.x;
          const previousHorseZ = remote.horse.group.position.z;
          const horseTarget = remote.horseTargetPosition || remote.targetPosition;
          // Once mounted, share one smoothed transform. Independently easing
          // both would slide the rider off the saddle on turns and slopes.
          const mount = remote.horse.group;
          if (remote.mounted) {
            mount.position.x = remote.group.position.x;
            mount.position.z = remote.group.position.z;
            mount.rotation.y = remote.group.rotation.y;
          } else {
            mount.position.x = lerp(mount.position.x, horseTarget.x, 1 - Math.pow(0.0002, dt));
            mount.position.z = lerp(mount.position.z, horseTarget.z, 1 - Math.pow(0.0002, dt));
            mount.rotation.y = lerpAngle(mount.rotation.y, remote.horseTargetYaw || 0, 1 - Math.pow(0.00005, dt));
          }
          const horseMoved = Math.hypot(remote.horse.group.position.x - previousHorseX, remote.horse.group.position.z - previousHorseZ);
          const horseSpeed = horseMoved / Math.max(0.001, dt);
          const floor = remote.airY ?? explorationGroundWorldY(mount.position.x,mount.position.z);
          mount.position.y = floor + advanceMount(remote.horse, horseSpeed, dt, mount.rotation.y,
            (mount.position.x - previousHorseX) * Math.sin(mount.rotation.y)
              + (mount.position.z - previousHorseZ) * Math.cos(mount.rotation.y) > .1 * dt ? -1 : 1, remote.mounted && remote.jump);
        }
      }
      if (remote.rider) {
        const offset = remote.mounted
          ? remote.horse.group.position.y - remote.group.position.y + remote.horse.seatHeight : 0;
        remote.rider.position.set(0, offset, 0);
        if (remote.hasHorse && remote.horse.vault) {
          const landing = remote.group.localToWorld(remote.rider.position);
          advanceVault(remote.horse, landing, dt);
          remote.group.worldToLocal(landing);
        }
      }
      movementFeedback(remote, remote.mounted ? remote.horse : null, remoteSpeed);
      if (!quietMotion.checked) remote.marker.rotation.z += dt * 0.9;
      if (clock.elapsedTime - (remote.lastSeen || 0) > 12) {
        forgetRoomPlayer(id);
      }
    }
  }

  function updateOnline(dt) {
    if (!online.connected || !online.topic) {
      return;
    }
    online.sendTimer -= dt;
    if (online.role === "host") {
      online.worldSendTimer -= dt;
      if (online.worldSendTimer <= 0) {
        online.worldSendTimer = online.client.direct ? .05 : .12;
        sendWorldSnapshot();
      }
    } else if (online.role === "join") {
      online.pingTimer -= dt;
      if (online.pingTimer <= 0) {
        online.pingTimer = 2.0;
        if (online.hostId) {
          sendOnlineMessage({ kind: "ping", t: performance.now() });
        }
      }
    }
    if (online.sendTimer <= 0) {
      online.sendTimer = online.client.direct ? .05 : .12;
      sendOnlineMessage({ kind: "state", state: serializePlayerState() });
    }
    updateRemotePlayers(dt);
  }

  function applyRemoteAction(action, state, options = {}) {
    if (!Object.hasOwn(remoteDuration, action) && !["resolve", "parting", "roll"].includes(action)) return;
    const hero = helpClassGuide.find(entry => entry.character === state.character);
    if (!hero?.abilities.some(ability => ability.id === action)
        || (numberOrZero(state.level) || 1) < abilityUnlockLevels[action]) return;
    // Reject a second strike or a class skill before relaying the pose.
    // Otherwise a late input can also erase a legitimate pending contact.
    const remote = online.remotePlayers.get(state.id);
    let ride = null;
    if (state.mounted || remote?.mounted) {
      if (!remote?.mounted || !state.mounted || remote.airY != null || remote.renderedMountId !== state.mountId) return;
      ride = saddleAttack(remote.horse, remote.renderedMountId, remote.targetPosition, action, state.technique, !options.damageEnemies);
      if (!ride) return;
    }
    const source = new THREE.Vector3(state.x || 0, 0, state.z || 0);
    playPositionalSfx(action, source, .8, action === "roll" ? 24 : 40);
    triggerRemoteActionPose(action, state, ride);
    if (options.broadcast) {
      broadcastOnlineEffect({ type: "action", ownerId: state.id || "", action, state });
    }

    if (options.damageEnemies && game.mode === "exploration") {
      applyRemoteActionToEnemies(action, state, ride);
    }
  }

  // Instant abilities can overlap an ongoing attack.
  const remoteDuration = Object.freeze({
    slash: .42, sweep: .62, bash: .5, lightning: .46, burst: .58, frostbind: .5, stormcrown: .62,
    arrow: .34, pierce: .52, heartseeker: .7, thrust: .44, shove: .4, moulinet: .62, hook: .55, skewer: .66
  });

  function triggerRemoteActionPose(action, state, ride) {
    const remote = state && state.id ? online.remotePlayers.get(state.id) : null;
    if (!remote) {
      return;
    }
    if (action === "resolve") {
      remote.resolveVisualTimer = 4.0;
      remote.resolveFlourishTimer = .45;
      return;
    }
    if (action === "roll" || action === "parting") {
      remote.rollTimer = action === "roll" ? .38 : .3;
      remote.partingPoseTimer = action === "parting" ? .3 : 0;
      return;
    }
    if (!Object.hasOwn(remoteDuration, action)) return;
    // A buffered follow-up is sent only after primary contact. Jitter
    // can deliver both actions together, before our pose reaches that beat.
    if (!remote.actionAnimHitDone && ((action === "burst" && remote.actionAnim === "lightning")
        || (action === "shove" && remote.actionAnim === "thrust"))) {
      releaseRemoteContact(remote, remote.actionAnim);
    }
    const duration = remoteDuration[action];
    remote.attackAimPitch = clamp(numberOrZero(state.aimPitch), AIM_PITCH_MIN, AIM_PITCH_MAX);
    remote.attackAimYaw = numberOrZero(state.yaw);
    remote.visualShot = null;
    remote.shotPower = shotPower(action, state);
    if (!canSimulateSharedWorld() && isProjectileAction(action)) {
      const profile = sanitizedCombatProfile(state.character, state.weaponId, state.perks, state.level);
      remote.visualShot = {
        action, sourceId: state.id, shotPower: remote.shotPower,
        technique: techniqueFor(action, state.technique, remote.shotPower),
        tuning: combatTuningFor(profile.character, profile),
        ride,
        yaw: remote.attackAimYaw, pitch: remote.attackAimPitch, firstPerson: state.firstPerson === true
      };
    }
    remote.actionAnim = action;
    // The attacker started the swing before sending it. Recover up to
    // 100 ms, keeping contact and the release itself on the same beat.
    const transit = online.role === "host" ? remote.viewDelay : online.viewDelaySeconds;
    remote.actionAnimTimer = Math.min(.1, transit || 0, duration * contactBeat[action] * .8);
    if (remote.shotPower !== undefined) {
      remote.draw = null;
      remote.actionAnimTimer = duration * contactBeat[action];
    }
    remote.actionAnimDuration = duration;
    remote.actionAnimHitDone = false;
  }

  function endRemoteActionPose(remote) {
    remote.pendingAttack = remote.visualShot = null;
    remote.actionAnim = "";
    if (remote.castGlow) {
      remote.castGlow.visible = false;
    }
    if (remote.burstRing) {
      remote.burstRing.visible = false;
    }
  }

  function updateRemoteActionPose(remote, dt) {
    // Persistent Warden's Resolve aura, replicated via the resolve action.
    if (remote.resolveAura) {
      remote.resolveVisualTimer = Math.max(0, (remote.resolveVisualTimer || 0) - dt);
      const auraActive = remote.resolveVisualTimer > 0;
      remote.resolveAura.visible = auraActive;
      if (auraActive) {
        const pulse = 1 + Math.sin(clock.elapsedTime * 5.2) * 0.07;
        remote.resolveAura.scale.set(pulse, pulse, 1);
        remote.resolveAura.material.opacity = (0.46 + Math.sin(clock.elapsedTime * 5.2) * 0.12)
          * Math.min(1, remote.resolveVisualTimer / 0.6);
      }
    }
    remote.hurtTimer = Math.max(0, (remote.hurtTimer || 0) - dt);
    remote.resolveFlourishTimer = Math.max(0, (remote.resolveFlourishTimer || 0) - dt);
    remote.partingPoseTimer = Math.max(0, (remote.partingPoseTimer || 0) - dt);
    remote.rollTimer = Math.max(0, (remote.rollTimer || 0) - dt);
    if (!remote.actionAnim) return;
    remote.actionAnimTimer += dt;
    const t = remote.actionAnimTimer / remote.actionAnimDuration;
    if (t >= 1) {
      endRemoteActionPose(remote);
      return;
    }
    const action = remote.actionAnim;
    if (remote.character === "wizard") {
      updateWizardCastLight(remote, action, t, Math.sin(t * Math.PI));
    }
    // Host applies a single real contact. Other guests only animate it.
    if (remote.actionAnimHitDone || t < contactBeat[action]) return;
    releaseRemoteContact(remote, action);
  }

  function releaseRemoteContact(remote, action) {
    remote.actionAnimHitDone = true;
    if (remote.airY!=null) {
      remote.pendingAttack=remote.visualShot=null;
      return;
    }
    if (remote.pendingAttack) {
      const attack = remote.pendingAttack;
      remote.pendingAttack = null;
      const sameSeat = attack.ride ? remote.mounted && remote.renderedMountId === attack.ride.id : !remote.mounted;
      if (attack.action === action && sameSeat && combatTargetById(attack.sourceId)
          && !atBell() && attack.combatKey === combatKey() && canSimulateSharedWorld()) {
        releaseAttack(attack, remote.targetPosition, attack.yaw);
      }
      return;
    }
    if (!remote.group.visible || atBell()) return;
    const source = remote.group.position;
    if (remote.visualShot && !canSimulateSharedWorld()) {
      launchShot(remote.visualShot, remote.targetPosition || source);
    } else if (action === "stormcrown") {
      const crown = source.clone();
      crown.y += 3.1;
      spawnImpact(crown, 0xbfe2ff, 12);
    }
  }

  function applyRemoteActionToEnemies(action, state, ride) {
    const remote = online.remotePlayers.get(state.id);
    const activity = activeCombatActivity();
    if (!remote?.playing || remote.airY != null || remote.health <= 0 || atBell()) return;
    if (remote.mounted && (activity || !ride)) return;
    if (activity && !arenaListIncludes(activity.participants, state.id)) return;
    if (state.combatKey !== undefined && state.combatKey !== combatKey()) return;
    const profile = sanitizedCombatProfile(state.character, state.weaponId, state.perks, state.level);
    const power = shotPower(action, state);
    const attack = {
      action, sourceId: state.id, combatKey: combatKey(),
      ride,
      shotPower: power,
      technique: techniqueFor(action, state.technique, power),
      tuning: combatTuningFor(profile.character, profile),
      yaw: numberOrZero(state.yaw),
      pitch: clamp(numberOrZero(state.aimPitch), AIM_PITCH_MIN, AIM_PITCH_MAX),
      firstPerson: state.firstPerson === true
    };
    if (action === "parting") {
      releaseAttack(attack, remote.targetPosition, attack.yaw);
    } else if (Object.hasOwn(remoteDuration, action)) {
      remote.pendingAttack = attack;
    }
  }

  function playerHasNearbyCombatThreat() {
    if (game.exploration?.sky?.air) return game.exploration.sky.sites.some(s=>s.active && !s.clear);
    const threatRadiusSq = PLAYER_REGEN_THREAT_RADIUS * PLAYER_REGEN_THREAT_RADIUS;
    for (const enemy of game.enemies) {
      if (!enemy || enemy.dead) {
        continue;
      }
      const dx = player.position.x - enemy.position.x;
      const dz = player.position.z - enemy.position.z;
      if (dx * dx + dz * dz <= threatRadiusSq && !wallBetween(enemy.position,player.position)) {
        return true;
      }
    }
    return false;
  }

  function playerHasActiveCombatIntent() {
    return player.attacking
      || player.rollTimer > 0
      || game.playerProjectiles.some(projectile => !projectile.visualOnly);
  }

  function updatePlayerHealthRegen(dt) {
    player.recovering = false;
    if (!simulationActive() || player.health <= 0 || player.health >= player.maxHealth || player.maxHealth <= 0) {
      return;
    }
    const inCombat = game.mode !== "exploration"
      || localPlayerInSharedActivity()
      || playerHasActiveCombatIntent()
      || playerHasNearbyCombatThreat();
    if (inCombat) {
      player.combatRegenDelay = PLAYER_REGEN_DELAY;
      return;
    }
    if (player.combatRegenDelay > 0) {
      player.combatRegenDelay = Math.max(0, player.combatRegenDelay - dt);
      return;
    }
    player.recovering = true;
    player.health = Math.min(player.maxHealth, player.health + PLAYER_REGEN_RATE * dt);
  }

  function combatTargets() {
    const activity = activeCombatActivity();
    const targets = [];
    const local = combatTargetById(online.localId, activity);
    if (local) targets.push(local);
    if (online.role === "host") {
      for (const id of online.remotePlayers.keys()) {
        const target = combatTargetById(id, activity);
        if (target) targets.push(target);
      }
    }
    return targets;
  }

  function combatTargetById(id, activity = activeCombatActivity()) {
    id = id || online.localId;
    if (activity && !arenaListIncludes(activity.participants, id)) return null;
    const local = id === online.localId;
    const actor = local ? player : online.remotePlayers.get(id);
    if (!actor || actor.passage || !(actor.health > 0) || (!local && actor.playing !== true)) return null;
    if (local ? game.exploration?.sky?.air : actor.airY!=null) return null;
    return {
      id, local, rise:actor.jump?.rise || 0,
      swing: local ? player.attacking && !player.attackHitDone && player.attackKind
        : !actor.actionAnimHitDone && actor.actionAnim,
      yaw: local ? player.yaw : actor.attackAimYaw,
      position: local ? actor.position : actor.targetPosition || actor.group.position,
      health: actor.health,
      maxHealth: actor.maxHealth
    };
  }

  function roomCombatant(id) {
    if (!online.connected || game.mode !== "exploration" || !simulationActive() || atBell() || activeCombatActivity()) return null;
    const target = combatTargetById(id);
    if (!target) return null;
    const remote = online.remotePlayers.get(id);
    if (target.local ? isPlayerMounted() : !remote?.roomCombat || remote.mounted) return null;
    if (online.combatRules[0] === "pvp" && online.pvpBoard) {
      if (!online.pvpBoard.round || online.pvpBoard.winner
          || (online.role === "host" && !target.local && !remote.pvpLife)) return null;
    }
    return roomCombatProtected(game.exploration, target.position, settlement) ? null : target;
  }

  function roomCombatTargets(sourceId) {
    if (!roomCombatant(sourceId)) return [];
    return combatTargets().filter(target => target.id !== sourceId && roomCombatant(target.id));
  }

  function applyRoomCombatContact(target, attack, rawDamage, direction, push, stun) {
    const [mode, revision] = online.combatRules;
    const ledger = mode === "pvp" ? online.pvpLedger : null;
    const life = target.local ? online.pvpLife : online.remotePlayers.get(target.id)?.pvpLife;
    const scored = ledger?.issue(attack.sourceId, target.id, life, abilityDisplayName(attack.action));
    if (ledger && !scored) return;
    const damage = roomContactDamage(mode, attack, rawDamage);
    const hit = {
      kind: "playerDamage", targetId: target.id,
      playerCombat: { revision, attacker: attack.sourceId, ...scored },
      damage, guardDamage: Math.min(24, damage),
      dx: direction.x, dz: direction.z,
      extraPush: mode === "pvp" ? clamp(push * .07, -.4, .45) : 0,
      stun: mode === "pvp" ? Math.min(.28, stun) : 0
    };
    if (target.local) handlePlayerDamageMessage({ ...hit, id: online.localId });
    else sendOnlineMessage(hit);
  }

  // Ground (feet) height for a combat target. The local player's logical
  // position keeps y = 0 while the body rides the terrain, whereas remote
  // player target positions already carry a terrain-anchored y. Enemy
  // projectiles must aim/test against this anchor, not absolute world heights.
  function combatTargetGroundY(target) {
    if (!target || target.local) {
      return explorationGroundWorldY(player.position.x, player.position.z);
    }
    return target.position.y;
  }

  function nearestCombatTarget(enemy) {
    // Finish the telegraphed attack on its intended target, even if a
    // second player crosses closer. A defeated or departed target is invalid.
    if (enemy.targetId && REMOTE_TELEGRAPH_STATES.has(enemy.state)) {
      const committed = combatTargetById(enemy.targetId);
      if (committed) return committed;
    }
    let best = null;
    let bestDistance = Infinity;
    for (const target of combatTargets()) {
      // Player feet and the enemy's original spawn may have different y.
      const distance = horizontalDistanceSq(enemy.position, target.position);
      if (distance < bestDistance && (distance >= 40**2 || !wallBetween(enemy.position,target.position))) {
        bestDistance = distance;
        best = target;
      }
    }
    return best || combatTargetById(online.localId);
  }

  function enemyCombatResetRadius(enemy) {
    return Math.max(
      ENEMY_COMBAT_RESET_MIN_RADIUS,
      (enemy.awareness || 0) * 1.25,
      (enemy.desiredRange || 0) + ENEMY_COMBAT_RESET_EXTRA_RADIUS
    );
  }

  function enemyHasNearbyLivingCombatTarget(enemy, radius = enemyCombatResetRadius(enemy)) {
    const radiusSq = radius * radius;
    for (const target of combatTargets()) {
      if (horizontalDistanceSq(enemy.position, target.position) <= radiusSq) {
        return true;
      }
    }
    return false;
  }

  function enemyIsCombatEngaged(enemy) {
    if (!enemy || enemy.dead || enemy.entering) {
      return false;
    }
    return enemy.health < enemy.maxHealth
      || enemy.state === "chase"
      || REMOTE_TELEGRAPH_STATES.has(enemy.state);
  }

  function resetAbandonedEnemyCombat(enemy) {
    enemy.recentHits = null;
    enemy.stepTime = enemy.evadeCooldown = 0;
    enemy.stepSide = 1;
    enemy.allyHitUntil = 0;
    enemy.chill = 0;
    enemy.combos = null;
    enemy.followUp = null;
    enemy.health = enemy.maxHealth;
    enemy.stunned = 0;
    enemy.hitGrace = 0;
    enemy.lastSwing = null;
    enemy.openTime = 0;
    enemy.sparkTime = 0;
    enemy.quarry = 0;
    enemy.burnTicksLeft = 0;
    enemy.burnTickIn = 0;
    enemy.burnTickInterval = 0;
    enemy.burnTickDamage = 0;
    enemy.burnSourceId = "";
    enemy.cooldown = Math.max(enemy.cooldown || 0, 0.4);
    enemy.attackTimer = 0;
    enemy.attackType = null;
    enemy.attackHitDone = false;
    enemy.volleyCount = 0;
    enemy.targetId = "";
    enemy.state = "patrol";
    enemy.velocity.multiplyScalar(0.25);
    if (enemy.telegraph) {
      enemy.telegraph.visible = false;
    }
    if (enemy.floatRoot) {
      enemy.floatRoot.scale.setScalar(1);
    }
    if (enemy.mouthGlow) {
      enemy.mouthGlow.visible = false;
    }
    updateEnemyHealthBillboard(enemy);
  }

  function maybeResetAbandonedEnemyCombat(enemy) {
    if (!enemyIsCombatEngaged(enemy) || enemy.hitGrace > 0 || enemyHasNearbyLivingCombatTarget(enemy)) {
      return false;
    }
    resetAbandonedEnemyCombat(enemy);
    return true;
  }

  function applyCombatTargetDamage(target, damage, guardDamage, direction, extraPush, stun) {
    if (!target) {
      return;
    }
    if (target.local) {
      applyPlayerDamage(damage, guardDamage, direction, extraPush, stun);
      return;
    }
    const remoteTarget = online.remotePlayers.get(target.id);
    if (remoteTarget && (remoteTarget.iframeExpiresAt || 0) > clock.elapsedTime) {
      // Joiner dodged on their screen; respect it instead of hitting a stale
      // position. Show a whiff so the host player gets feedback.
      spawnImpact(target.position.clone(), 0xbfe9ff, 6, "evade");
      return;
    }
    sendOnlineMessage({
      kind: "playerDamage",
      targetId: target.id,
      combatKey: combatKey(),
      damage,
      guardDamage,
      dx: direction.x,
      dz: direction.z,
      stun,
      extraPush
    });
  }

  const foeArt = createBestiary(THREE, materials);

  function createBarbarianModel(scale) {
    const materials = foeArt.palette;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const hips = makeCylinder(0.44, 0.52, 0.62, 14, materials.leather, 0, 0.68, 0);
    const chest = makeCylinder(0.55, 0.45, 0.92, 10, materials.darkLeather, 0, 1.34, 0);
    const fur = makeCylinder(0.397, 0.598, 0.309, 9, materials.fur, 0, 1.755, 0);
    // Tunic skirt flares under the belt over the hips.
    const tunicSkirt = makeCylinder(0.5, 0.66, 0.5, 14, materials.leather, 0, 0.74, 0);

    const head = makeSphere(0.28, materials.skin, 0, 2.1, 0);
    const beard = makeCylinder(0.23, 0.08, 0.42, 7, materials.fur, 0, 1.897, -0.194);
    beard.rotation.x = 0.39;
    const hair = makeCylinder(0.22, 0.29, 0.24, 12, materials.fur, 0, 2.33, 0);
    const leftEye = makeSphere(0.045, materials.emberEye, -0.09, 2.14, -0.285);
    const rightEye = makeSphere(0.045, materials.emberEye, 0.09, 2.14, -0.285);
    const nose = makeBox(0.083, 0.18, 0.08, materials.iron, 0, 2.071, -0.319);
    const helmetBand = makeCylinder(0.32, 0.32, 0.116, 10, materials.iron, 0, 2.28, 0);
    const hornLeft = makeCylinder(0.072, 0.128, 0.42, 7, materials.bone, -0.26, 2.34, -0.08);
    const hornRight = makeCylinder(0.072, 0.128, 0.42, 7, materials.bone, 0.26, 2.34, -0.08);
    hornLeft.rotation.set(-0.18, -0.34, 1.0);
    hornRight.rotation.set(-0.18, 0.34, -1.0);

    // Hip-pivot leg Group: origin at the hip so the generic melee state machine's
    // per-frame rotation.x swings the whole leg from the top, not the middle.
    function makeLeg(x) {
      const leg = new THREE.Group();
      leg.position.set(x, 0.66, 0);
      const thigh = makeCylinder(0.14, 0.16, 0.42, 10, materials.leather, 0, -0.21, 0);
      const loin = makeBox(0.26, 0.28, 0.16, materials.fur, 0, -0.06, -0.12);
      const shin = makeCylinder(0.1, 0.12, 0.28, 10, materials.darkLeather, 0, -0.44, 0.01);
      const boot = makeBox(0.32, 0.18, 0.396, materials.darkLeather, 0, -0.57, -0.04);
      leg.add(thigh, loin, shin, boot);
      return leg;
    }
    const leftLeg = makeLeg(-0.23);
    const rightLeg = makeLeg(0.23);

    // Keep shoulders fixed while the annotated links follow the existing axe
    // handle after attack animation; weapon pivots and hit paths stay intact.
    function makeArm(x) {
      const arm = new THREE.Group();
      arm.position.set(x, 1.6, 0);
      const upper = makeCylinder(0.12, 0.11, 0.4, 10, materials.skin, 0, -0.2, 0);
      const forearm = makeCylinder(0.11, 0.1, 0.38, 10, materials.skin, 0, -0.56, 0);
      const fist = makeSphere(0.13, materials.skin, 0, -0.78, 0);
      arm.add(upper, forearm, fist);
      arm.userData.gripRig = { upper, elbow: null, forearm, cuff: null, hand: fist, upperLength: 0.4, lowerLength: 0.38 };
      return arm;
    }
    const leftArm = makeArm(-0.58);
    const rightArm = makeArm(0.58);

    const belt = makeCylinder(0.5, 0.52, 0.12, 14, materials.darkLeather, 0, 0.98, 0);
    const buckle = makeBox(0.18, 0.12, 0.06, materials.gold, 0, 0.98, -0.516);
    const leftShoulder = makeCylinder(0.17, 0.24, 0.18, 12, materials.iron, -0.56, 1.68, 0);
    const rightShoulder = makeCylinder(0.17, 0.24, 0.18, 12, materials.iron, 0.56, 1.68, 0);
    leftShoulder.rotation.z = Math.PI / 2;
    rightShoulder.rotation.z = Math.PI / 2;
    const leftBracer = makeCylinder(0.129, 0.148, 0.195, 8, materials.gold, 0, -0.58, -0.01);
    const rightBracer = makeCylinder(0.129, 0.148, 0.195, 8, materials.gold, 0, -0.58, -0.01);
    leftBracer.rotation.z = Math.PI / 2;
    rightBracer.rotation.z = Math.PI / 2;
    leftArm.add(leftBracer);
    rightArm.add(rightBracer);
    leftArm.userData.gripRig.cuff = leftBracer;
    rightArm.userData.gripRig.cuff = rightBracer;

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0.63, 1.36, -0.04);
    const haft = makeCylinder(0.045, 0.045, 1.44, 8, materials.wood, 0, 0, -0.52);
    haft.rotation.x = Math.PI / 2;
    const axe = makeBox(0.56, 0.4, 0.095, materials.iron, 0, 0.18, -1.15);
    axe.rotation.z = 0.26;
    axe.add(foeArt.axe());
    const axeSpike = makeCylinder(0.025, 0.08, 0.34, 8, materials.iron, 0, 0.42, -1.12);
    const gripWrapTop = makeCylinder(0.052, 0.052, 0.12, 8, materials.darkLeather, 0, 0, -0.2);
    const gripWrapBottom = makeCylinder(0.052, 0.052, 0.12, 8, materials.darkLeather, 0, 0, -0.78);
    gripWrapTop.rotation.x = Math.PI / 2;
    gripWrapBottom.rotation.x = Math.PI / 2;
    // Leather thong dangling from the haft.
    const haftThong = makeBox(0.012, 0.16, 0.05, materials.darkLeather, 0, -0.1, -0.46);
    weaponPivot.add(haft, axe, axeSpike, gripWrapTop, gripWrapBottom, haftThong);
    weaponPivot.rotation.set(-0.12, -0.3, -0.7);

    const { healthRoot, hpFill } = foeArt.health(2.93, 0xff7049);

    const telegraph = foeArt.warning(0.8);

    group.add(
      hips, chest, fur, foeArt.raider(), tunicSkirt,
      head, beard, hair, leftEye, rightEye, nose,
      helmetBand, hornLeft, hornRight,
      leftLeg, rightLeg, leftArm, rightArm, belt, buckle, leftShoulder, rightShoulder,
      weaponPivot, healthRoot, telegraph
    );

    return { group, weaponPivot, healthRoot, hpFill, telegraph, leftLeg, rightLeg, leftArm, rightArm, chest };
  }

  function makeWing(side) {
    const materials = foeArt.palette;
    const wing = new THREE.Group();
    const root = [0, 0.04, 0];
    const edge = [
      [side * 1.29, 0.55, -1.17], [side * 2.04, 0.32, -0.85],
      [side * 3.15, 0.02, -0.06], [side * 2.05, 0.22, 0.13],
      [side * 2.18, -0.12, 0.93], [side * 1.19, 0.11, 0.61],
      [side * 1.29, -0.25, 1.57], [side * 0.19, -0.16, 0.78]
    ];
    const membrane = foeArt.membrane(side, root, edge);
    membrane.castShadow = true;
    membrane.receiveShadow = true;
    wing.add(membrane);

    // Bone finger-struts fanning out from the root along the membrane ribs.
    const rootV = new THREE.Vector3(root[0], root[1], root[2]);
    for (const finger of [edge[0], edge[2], edge[4], edge[6]]) {
      const dir = new THREE.Vector3(finger[0], finger[1], finger[2]).sub(rootV);
      const len = dir.length();
      const strut = makeCylinder(0.018, 0.073, len, 6, materials.bone, 0, 0, 0);
      strut.position.copy(rootV).addScaledVector(dir, 0.5);
      strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      wing.add(strut);
    }
    // Bias the sail upward inside the flapping shoulder. Even the longest
    // tip of a fully grown wild dragon clears the ground on a downstroke.
    wing.rotation.z = side * 0.71;
    return wing;
  }

  function createDragonModel(scale) {
    const materials = foeArt.palette;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const body = makeCylinder(0.54, 0.76, 2.05, 18, materials.dragonScale, 0, 0, 0);
    body.rotation.x = Math.PI / 2;
    const belly = makeSphere(0.606, materials.dragonBelly, 0, -0.238, -0.094);
    belly.scale.set(1.02, 0.935, 1.712);
    // Three tapered, curving neck segments so the head reaches forward to the
    // mouth point (~z -2.0) that launchFireball reads via group.localToWorld.
    const neck1 = makeCylinder(0.3, 0.36, 0.52, 14, materials.dragonScale, 0, 0.16, -0.76);
    neck1.rotation.x = -0.5;
    const neck2 = makeCylinder(0.25, 0.3, 0.48, 14, materials.dragonScale, 0, 0.42, -1.12);
    neck2.rotation.x = -0.74;
    const neck3 = makeCylinder(0.21, 0.26, 0.44, 14, materials.dragonScale, 0, 0.62, -1.42);
    neck3.rotation.x = -0.96;
    const head = makeSphere(0.42, materials.dragonScale, 0, 0.68, -1.54);
    head.scale.set(1.18, 0.88, 1.12);
    const snout = makeBox(0.54, 0.26, 0.54, materials.dragonScale, 0, 0.58, -1.96);
    const upperJaw = makeBox(0.5, 0.14, 0.58, materials.dragonScale, 0, 0.64, -2.12);
    // Rotate from the rear jaw hinge, keeping the throat attached while the
    // front teeth drop away from the upper jaw during the fire windup.
    const lowerJaw = new THREE.Group();
    lowerJaw.position.set(0, 0.45, -1.86);
    lowerJaw.add(makeBox(0.48, 0.11, 0.48, materials.dragonBelly, 0, 0, -0.24));
    // Lower-jaw teeth ride as children so they swing open with the jaw hinge.
    for (let i = -1; i <= 1; i += 1) {
      const tooth = makeCone(0.028, 0.13, 5, materials.bone, i * 0.15, 0.07, -0.42);
      lowerJaw.add(tooth);
    }
    const leftEye = makeSphere(0.072, materials.dragonEye, -0.23, 0.75, -1.98);
    const rightEye = makeSphere(0.072, materials.dragonEye, 0.23, 0.75, -1.98);
    // Brow ridges over the eyes and nostril dots on the snout for a meaner head.
    const browLeft = makeBox(0.18, 0.06, 0.16, materials.dragonScale, -0.23, 0.84, -1.98);
    browLeft.rotation.set(0.1, 0, 0.22);
    const browRight = makeBox(0.18, 0.06, 0.16, materials.dragonScale, 0.23, 0.84, -1.98);
    browRight.rotation.set(0.1, 0, -0.22);
    const nostrilLeft = makeSphere(0.027, materials.charcoal, -0.11, 0.62, -2.425);
    const nostrilRight = makeSphere(0.027, materials.charcoal, 0.11, 0.62, -2.425);
    const hornLeft = makeCylinder(0.022, 0.085, 0.56, 8, materials.bone, -0.21, 0.98, -1.46);
    const hornRight = makeCylinder(0.022, 0.085, 0.56, 8, materials.bone, 0.21, 0.98, -1.46);
    hornLeft.rotation.set(-0.82, -0.22, 0.18);
    hornRight.rotation.set(-0.82, 0.22, -0.18);

    // Segmented tail: four decreasing cylinders sweeping back to a cone tip, each
    // crowned with a bone spike so the ridge runs the full length of the dragon.
    const tailSegmentsGroup = new THREE.Group();
    const tailSegData = [
      [0.34, 0.4, 0.52, 1.18, 0.12],
      [0.26, 0.32, 0.5, 1.62, 0.24],
      [0.18, 0.24, 0.48, 2.04, 0.36],
      [0.1, 0.17, 0.44, 2.4, 0.48]
    ];
    for (const [rt, rb, h, z, droop] of tailSegData) {
      const seg = makeCylinder(rt, rb, h, 12, materials.dragonScale, 0, -0.02 - droop * 0.12, z);
      seg.rotation.x = Math.PI / 2 + droop;
      const spike = makeCylinder(0.012, 0.05, 0.16, 6, materials.bone, 0, 0.18 - droop * 0.1, z - 0.04);
      spike.rotation.x = -0.2;
      tailSegmentsGroup.add(seg, spike);
    }
    const tailTip = makeCone(0.12, 0.5, 10, materials.dragonScale, 0, -0.28, 2.78);
    tailTip.rotation.x = Math.PI / 2 + 0.6;

    const leftWing = new THREE.Group();
    leftWing.position.set(-0.48, 0.3, -0.2);
    leftWing.add(makeWing(-1));
    const rightWing = new THREE.Group();
    rightWing.position.set(0.48, 0.3, -0.2);
    rightWing.add(makeWing(1));

    const leftClaw = makeBox(0.273, 0.203, 0.83, materials.dragonScale, -0.546, -0.531, -0.633);
    const rightClaw = makeBox(0.273, 0.203, 0.83, materials.dragonScale, 0.546, -0.531, -0.633);
    leftClaw.rotation.x = -0.5;
    rightClaw.rotation.x = -0.5;
    const rearLeftLeg = makeBox(0.235, 0.674, 0.268, materials.dragonScale, -0.45, -0.46, 0.52);
    const rearRightLeg = makeBox(0.235, 0.674, 0.268, materials.dragonScale, 0.45, -0.46, 0.52);
    const rearLeftFoot = makeBox(0.28, 0.13, 0.5, materials.dragonBelly, -0.45, -0.78, 0.3);
    const rearRightFoot = makeBox(0.28, 0.13, 0.5, materials.dragonBelly, 0.45, -0.78, 0.3);
    rearLeftLeg.rotation.x = 0.18;
    rearRightLeg.rotation.x = 0.18;
    rearLeftFoot.rotation.x = -0.18;
    rearRightFoot.rotation.x = -0.18;

    const spineSpikes = new THREE.Group();
    const spikePositions = [
      [0, 0.66, -1.42, 0.14],
      [0, 0.74, -1.1, 0.18],
      [0, 0.9, -1.18, 0.22],
      [0, 0.68, -0.72, 0.26],
      [0, 0.58, -0.18, 0.3],
      [0, 0.5, 0.36, 0.26],
      [0, 0.42, 0.88, 0.22],
      [0, 0.32, 1.34, 0.18],
      [0, 0.24, 1.76, 0.14]
    ];
    for (const [x, y, z, height] of spikePositions) {
      const spike = makeCylinder(0.015, height * 0.32, height, 8, materials.bone, x, y, z);
      spike.rotation.x = z > 1 ? -0.3 : z < -0.9 ? 0.42 : 0.08;
      spineSpikes.add(spike);
    }

    const mouthGlow = makeSphere(0.13, materials.fireCore.clone(), 0, 0.52, -2.24);
    mouthGlow.material.transparent = true;
    mouthGlow.visible = false;

    const { healthRoot, hpFill } = foeArt.health(1.75, 0xff9673, true);
    const volleyLights = DRAGON_VOLLEY_TIMES.map(() => {
      const light = foeArt.volleyLight();
      light.visible = false;
      healthRoot.add(light);
      return light;
    });

    group.add(body, neck1, neck2, neck3, head, belly, snout, upperJaw, lowerJaw, leftEye, rightEye, browLeft, browRight, nostrilLeft, nostrilRight, hornLeft, hornRight, tailSegmentsGroup, tailTip, leftWing, rightWing, leftClaw, rightClaw, rearLeftLeg, rearRightLeg, rearLeftFoot, rearRightFoot, spineSpikes, foeArt.drake(), mouthGlow, healthRoot);

    return { group, body, leftWing, rightWing, lowerJaw, mouthGlow, healthRoot, hpFill, tailSegmentsGroup, tailTip, spineSpikes, volleyLights };
  }

  function createSpiderModel(scale) {
    const materials = foeArt.palette;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const abdomen = makeSphere(0.44, materials.spiderCarapace, 0, 0.54, 0.24);
    abdomen.scale.set(1.18, 0.7, 1.3);
    const thorax = makeSphere(0.32, materials.spiderCarapace, 0, 0.55, -0.32);
    thorax.scale.set(1.04, 0.66, 0.92);
    const head = makeSphere(0.22, materials.spiderCarapace, 0, 0.52, -0.69);
    head.scale.set(1.05, 0.78, 0.8);
    abdomen.add(foeArt.carapace());
    const leftEye = makeSphere(0.058, materials.emberEye, -0.09, 0.62, -0.84);
    const rightEye = makeSphere(0.058, materials.emberEye, 0.09, 0.62, -0.84);
    for (const side of [-1,1]) {
      head.add(makeSphere(0.035, materials.emberEye, 0.178 * side, 0.065, -0.133));
      head.add(makeSphere(0.029, materials.emberEye, 0.179 * side, -0.028, -0.133));
    }
    const leftFang = makeCone(0.056, 0.221, 6, materials.bone, -0.08, 0.36, -0.87);
    const rightFang = makeCone(0.056, 0.221, 6, materials.bone, 0.08, 0.36, -0.87);
    leftFang.rotation.x = Math.PI;
    rightFang.rotation.x = Math.PI;

    const legs = [];
    const legMaterial = materials.spiderCarapace;
    const jointGeometry = cachedPrimitiveGeometry("spiderJoint", [0.05, 6, 4], () => new THREE.SphereGeometry(0.05, 6, 4));
    const footGeometry = cachedPrimitiveGeometry("spiderFoot", [0.025, 6, 4], () => new THREE.SphereGeometry(0.025, 6, 4));
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 4; i += 1) {
        const z = -0.46 + i * 0.25;
        const leg = new THREE.Group();
        leg.position.set(side * 0.24, 0.52, z);
        const elbow = new THREE.Vector3(side * 0.5, 0.33, (i - 1.5) * 0.14);
        const toe = new THREE.Vector3(side * 0.82, -0.495, (i - 1.5) * 0.27);
        const up = new THREE.Vector3(0, 1, 0);
        const upperLength = elbow.length();
        const lowerDirection = elbow.clone().sub(toe);
        const lowerLength = lowerDirection.length();
        const upper = makeCylinder(0.049, 0.068, upperLength, 7, legMaterial);
        upper.position.copy(elbow).multiplyScalar(0.5);
        upper.quaternion.setFromUnitVectors(up, elbow.clone().normalize());
        const knee = new THREE.Group();
        knee.position.copy(elbow);
        const shin = makeCylinder(0.052, 0.018, lowerLength, 7, legMaterial);
        shin.position.copy(toe).sub(elbow).multiplyScalar(0.5);
        shin.quaternion.setFromUnitVectors(up, lowerDirection.normalize());
        const kneeCap = addShadow(new THREE.Mesh(jointGeometry, materials.gold));
        kneeCap.scale.set(1.4, 2.1, 1.4);
        const foot = addShadow(new THREE.Mesh(footGeometry, legMaterial));
        foot.position.copy(toe).sub(elbow);
        knee.add(shin, kneeCap, foot);
        leg.add(upper, knee);
        leg.userData.spiderRig = { upper, knee, shin, foot, elbow, toe, up, upperLength, lowerLength, side, index: i };
        // Retain the paired 16-entry limb contract; each knee now belongs to
        // its hip instead of rotating a detached lower leg in world space.
        legs.push(leg, knee);
        group.add(leg);
      }
    }

    const { healthRoot, hpFill } = foeArt.health(1.24, 0xff6754);

    const telegraph = foeArt.warning(0.73);

    group.add(abdomen, thorax, head, leftEye, rightEye, leftFang, rightFang, healthRoot, telegraph);
    return { group, body: abdomen, legs, healthRoot, hpFill, telegraph };
  }

  function createWispModel(scale) {
    const materials = foeArt.palette;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const floatRoot = new THREE.Group();
    floatRoot.position.y = 0.98;
    // Nested translucent shells produce a layered glow falloff (outer -> core).
    const outerShell = makeSphere(0.58, materials.wisp.clone(), 0, 0, 0);
    outerShell.material.opacity = 0.095;
    outerShell.scale.set(1.0, 1.14, 1.0);
    const shell = makeSphere(0.42, materials.wisp.clone(), 0, 0, 0);
    shell.material.opacity = 0.32;
    const midHalo = makeSphere(0.27, materials.wisp.clone(), 0, 0, 0);
    midHalo.material.opacity = 0.3;
    const core = makeSphere(0.16, materials.wispCore.clone(), 0, 0, 0);
    const ringA = foeArt.halo(0.511, materials.gold, 8);
    ringA.position.y = -0.169;
    ringA.rotation.x = Math.PI / 2;
    const ringB = foeArt.halo(0.36, materials.wisp, 4);
    ringB.rotation.y = Math.PI / 2;
    const ringC = foeArt.halo(0.48, materials.wispCore, 6);
    ringC.rotation.set(Math.PI / 3, 0, Math.PI / 4);
    floatRoot.add(foeArt.spirit());
    const sparks = [];
    for (let i = 0; i < 4; i += 1) {
      const spark = makeSphere(0.055, materials.wispCore.clone(), 0, 0, 0);
      sparks.push(spark);
      floatRoot.add(spark);
    }
    // Trailing wake of shrinking motes dragged behind the wisp by its velocity.
    const trail = [];
    for (let i = 0; i < 5; i += 1) {
      const mote = makeSphere(0.05, materials.wispCore.clone(), 0, 0, 0);
      mote.material.opacity = Math.max(0.06, 0.5 - i * 0.1);
      trail.push(mote);
      floatRoot.add(mote);
    }
    // Slow-drifting ember motes that flicker for extra ethereal life.
    const embers = [];
    for (let i = 0; i < 3; i += 1) {
      const ember = makeSphere(0.03, materials.wispCore.clone(), 0, 0, 0);
      embers.push(ember);
      floatRoot.add(ember);
    }
    const glow = new THREE.PointLight(0x8affd2, 1.25, 5.5, 1.9);
    floatRoot.add(outerShell, shell, midHalo, core, ringA, ringB, ringC, glow);

    const { healthRoot, hpFill } = foeArt.health(1.98, 0x6de6c6);

    const telegraph = foeArt.warning(1.04);

    group.add(floatRoot, healthRoot, telegraph);
    return { group, floatRoot, shell, core, ringA, ringB, ringC, sparks, trail, embers, healthRoot, hpFill, telegraph };
  }

  // Meadow Bandit Archer: a lean hooded road-raider that looses arrows from a
  // distance. Quality target is the horse model: jointed limbs, layered cloth,
  // and shared procedural textures.
  function createBanditArcherModel(scale) {
    const materials = foeArt.palette;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const hips = makeCylinder(0.301, 0.37, 0.391, 10, materials.banditHood, 0, 0.84, 0);
    const chest = makeCylinder(0.366, 0.3, 0.678, 10, materials.banditTunic, 0, 1.42, 0);
    const jerkin = makeCylinder(0.4, 0.32, 0.5, 12, materials.leather, 0, 1.3, 0);
    jerkin.scale.set(1.02, 1, 0.86);
    const belt = makeCylinder(0.34, 0.36, 0.12, 12, materials.darkLeather, 0, 1.02, 0);
    const buckle = makeBox(0.12, 0.1, 0.05, materials.gold, 0, 1.02, -0.34);
    const neck = makeCylinder(0.1, 0.12, 0.16, 8, materials.skin, 0, 1.86, 0);
    const head = makeSphere(0.2, materials.banditMask, 0, 2.0, -0.02);
    // Open the front quarter of the shell so the hood frames the eyes instead
    // of enclosing the entire face inside an opaque sphere.
    const hoodMaterial = materials.banditHood.clone();
    hoodMaterial.side = THREE.DoubleSide;
    const hood = addShadow(new THREE.Mesh(
      cachedPrimitiveGeometry("bandit-open-hood", [0.27, 12, 8], () =>
        new THREE.SphereGeometry(0.27, 12, 8, -Math.PI / 4, Math.PI * 1.5, 0, Math.PI * 0.88)),
      hoodMaterial
    ));
    hood.position.set(0, 2.04, 0);
    hood.scale.set(1.05, 1.1, 1.12);
    const hoodPeak = makeCone(0.16, 0.34, 7, materials.banditHood.clone(), 0, 2.12, 0.18);
    hoodPeak.rotation.x = 0.95;
    const mask = makeBox(0.28, 0.14, 0.1, materials.banditMask, 0, 1.92, -0.2);
    const leftEye = makeSphere(0.028, materials.emberEye, -0.07, 2.0, -0.22);
    const rightEye = makeSphere(0.028, materials.emberEye, 0.07, 2.0, -0.22);

    leftEye.scale.set(1.57, 1, 1);
    rightEye.scale.copy(leftEye.scale);

    const quiver = makeCylinder(0.08, 0.1, 0.5, 8, materials.darkLeather, 0.16, 1.5, 0.3);
    quiver.rotation.set(0.3, 0, -0.4);
    const arrowsInQuiver = new THREE.Group();
    for (let i = 0; i < 3; i += 1) {
      const a = makeCylinder(0.012, 0.012, 0.36, 5, materials.bowWood, 0.13 + i * 0.045, 1.78, 0.34);
      a.rotation.set(0.3, 0, -0.4);
      const f = makeBox(0.01, 0.07, 0.07, materials.banditTunic, 0.13 + i * 0.045, 1.92, 0.4);
      arrowsInQuiver.add(a, f);
    }

    function makeLeg(x) {
      const leg = new THREE.Group();
      leg.position.set(x, 0.84, 0);
      const thigh = makeCylinder(0.1, 0.12, 0.46, 8, materials.banditTunic, 0, -0.22, 0);
      const shin = makeCylinder(0.07, 0.09, 0.42, 8, materials.darkLeather, 0, -0.6, 0.015);
      const boot = makeBox(0.18, 0.14, 0.3, materials.darkLeather, 0, -0.77, -0.05);
      leg.add(thigh, shin, boot);
      return leg;
    }
    const leftLeg = makeLeg(-0.16);
    const rightLeg = makeLeg(0.16);

    const bowArmL = new THREE.Group();
    bowArmL.position.set(-0.4, 1.62, 0);
    bowArmL.add(
      makeCylinder(0.07, 0.08, 0.4, 8, materials.banditTunic, 0, -0.18, 0),
      makeCylinder(0.055, 0.065, 0.4, 8, materials.skin, 0, -0.5, 0),
      makeSphere(0.07, materials.skin, 0, -0.66, 0)
    );
    // Attack pitch is negative. Turn the shoulder frame so the hands reach forward.
    bowArmL.rotation.set(-0.9, Math.PI - 0.224, 0, "YXZ");

    const bowArmR = new THREE.Group();
    bowArmR.position.set(0.4, 1.62, 0);
    bowArmR.add(
      makeCylinder(0.07, 0.08, 0.4, 8, materials.banditTunic, 0, -0.18, 0),
      makeCylinder(0.055, 0.065, 0.4, 8, materials.skin, 0, -0.5, 0),
      makeSphere(0.07, materials.skin, 0, -0.7, 0)
    );
    bowArmR.rotation.set(-0.55, Math.PI + 0.865, 0, "YXZ");

    const bowPivot = new THREE.Group();
    bowPivot.position.set(0, -0.66, 0);
    const grip = makeCylinder(0.035, 0.035, 0.22, 7, materials.darkLeather, 0, 0, 0);
    const upperLimb = makeCylinder(0.021, 0.043, 0.58, 6, materials.bowWood, 0, 0.36, -0.104);
    upperLimb.rotation.x = -0.4;
    const lowerLimb = makeCylinder(0.043, 0.021, 0.58, 6, materials.bowWood, 0, -0.36, -0.104);
    lowerLimb.rotation.x = 0.4;
    const string = makeCylinder(0.008, 0.008, 1.25, 4, materials.bone, 0, 0, -0.214);
    bowPivot.rotation.set(1.43, 0, -0.226);
    const arrow = new THREE.Group();
    arrow.add(makeCylinder(.016,.016,.856,5,materials.bone,0,.428,0),
      makeCone(.047,.16,4,materials.gold,0,.898,0));
    arrow.visible = false;
    const bow = { hand: bowArmR.children[2], bowPivot, string, arrow };
    bowPivot.add(grip, upperLimb, lowerLimb, string, arrow);
    bowArmL.add(bowPivot);
    // Rest offsets live in the limbs' local coordinates. The authored X
    // rotations can lift the string hand while the grip stays out in front.
    for (const [arm, pitch] of [[bowArmL,-0.53],[bowArmR,-0.46]]) {
      const lift = new THREE.Matrix4().makeRotationX(pitch);
      for (const link of arm.children) link.applyMatrix4(lift);
      arm.scale.setScalar(1.214);
    }

    const bars = foeArt.health(2.57, 0xed9166);
    const telegraph = foeArt.warning(0.74);

    group.add(
      hips, chest, jerkin, belt, buckle, foeArt.archer(), neck, head, hood, hoodPeak, mask, leftEye, rightEye,
      quiver, arrowsInQuiver, leftLeg, rightLeg, bowArmL, bowArmR, bars.healthRoot, telegraph
    );
    return { group, leftLeg, rightLeg, chest, bow, bowArmL, bowArmR, weaponPivot: bowArmR, healthRoot: bars.healthRoot, hpFill: bars.hpFill, telegraph };
  }

  // Desert Sand Viper: a low serpentine creature that rears up and spits a
  // venom orb from range. The body slithers via segment undulation.
  function createSandViperModel(scale) {
    const materials = foeArt.palette;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const segments = [];
    const segData = [
      [1.5, 0.13],
      [1.12, 0.16],
      [0.74, 0.19],
      [0.36, 0.2],
      [-0.02, 0.2],
      [-0.32, 0.18]
    ];
    for (const [z, r] of segData) {
      const seg = makeSphere(r, materials.viperScale, 0, r * 0.78, z);
      // Consecutive beads need overlap even at the widest slither offset.
      // The tapered rear bead needs extra length to join its larger neighbor.
      seg.scale.set(1.04, 0.78, segments.length === 0 ? 2.08 : 1.6);
      const belly = makeBox(r * 1.1, 0.04, r * 1.6, materials.viperBelly, 0, -r * 0.7, 0);
      const stripe = makeCylinder(0.024, r * 0.912, 0.108, 4, segments.length % 2 ? materials.viperHood : materials.gold, 0, r * 0.967 - 0.007, 0);
      seg.add(belly, stripe);
      segments.push(seg);
      group.add(seg);
    }
    // Follow the rear body bead without inheriting its squash/stretch. This
    // keeps the original tail size and rest position while it moves sideways.
    const rear = segments[0];
    const tailRoot = new THREE.Group();
    tailRoot.position.set(0, (0.1 - rear.position.y) / rear.scale.y, (1.9 - rear.position.z) / rear.scale.z);
    tailRoot.scale.set(1 / rear.scale.x, 1 / rear.scale.y, 1 / rear.scale.z);
    const tailTip = makeCone(0.08, 0.5, 7, materials.viperScale, 0, 0, 0);
    tailTip.rotation.x = Math.PI / 2;
    tailRoot.add(tailTip);
    rear.add(tailRoot);

    const neckPivot = new THREE.Group();
    // Connect the planted neck to the moving coils at either slither extreme.
    const collar = makeSphere(0.19, materials.viperScale, 0, 0.149, -0.475);
    collar.scale.set(1.66, 0.771, 1.62);
    neckPivot.position.set(0, 0.16, -0.5);
    const neck = makeCylinder(0.12, 0.16, 0.6, 10, materials.viperScale, 0, 0.26, -0.04);
    neck.rotation.x = -0.5;
    const head = makeSphere(0.18, materials.viperScale, 0, 0.62, -0.3);
    head.scale.set(1.1, 0.8, 1.3);
    const snout = makeBox(0.16, 0.1, 0.2, materials.viperScale, 0, 0.58, -0.46);
    const leftEye = makeSphere(0.035, materials.emberEye, -0.13, 0.68, -0.455);
    const rightEye = makeSphere(0.035, materials.emberEye, 0.13, 0.68, -0.455);
    const leftFang = makeCone(0.02, 0.1, 5, materials.bone, -0.05, 0.5, -0.5);
    const rightFang = makeCone(0.02, 0.1, 5, materials.bone, 0.05, 0.5, -0.5);
    leftFang.rotation.x = Math.PI;
    rightFang.rotation.x = Math.PI;
    const tongue = makeBox(0.02, 0.02, 0.18, materials.cloth, 0, 0.55, -0.6);
    tongue.visible = false;
    const mouthGlow = makeSphere(0.08, materials.venomGlow.clone(), 0, 0.55, -0.48);
    mouthGlow.visible = false;
    neckPivot.add(neck, foeArt.cobra(), head, snout, leftEye, rightEye, leftFang, rightFang, tongue, mouthGlow);
    neckPivot.rotation.x = -0.2;
    // Keep the lowest point of the hood and fangs clear of the ground when
    // the spit animation bends the neck forward.
    const neckBase = new THREE.Group();
    neckBase.position.copy(neckPivot.position);
    neckBase.rotation.x = 0.42;
    neckPivot.position.set(0, 0, 0);
    neckBase.add(neckPivot);

    const bars = foeArt.health(1.38, 0xf3864e);
    bars.healthRoot.position.z = -0.3;
    const telegraph = foeArt.warning(0.7);

    group.add(neckBase, collar, bars.healthRoot, telegraph);
    return { group, segments, neckPivot, mouthGlow, tongue, healthRoot: bars.healthRoot, hpFill: bars.hpFill, telegraph };
  }

  // Mountain Bonewarden: a reanimated bone soldier with a notched falchion. It
  // reuses the humanoid melee state machine (weaponPivot + leg swing).
  function createBonewardenModel(scale) {
    const materials = foeArt.palette;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const pelvis = makeBox(0.34, 0.18, 0.22, materials.bone, 0, 0.92, 0);
    const spine = makeCylinder(0.05, 0.05, 0.52, 6, materials.bone, 0, 1.28, -0.02);
    const neck = makeCylinder(0.055, 0.06, 0.25, 7, materials.bone, 0, 1.655, -0.02);
    const ribCage = makeCylinder(0.26, 0.2, 0.5, 10, materials.boneArmor, 0, 1.34, 0);
    ribCage.scale.set(1.0, 1, 0.72);
    const breastplate = makeBox(0.267, 0.46, 0.145, materials.darkStone, 0, 1.34, -0.16);
    breastplate.scale.set(1, 1, 0.7);
    const plateRune = makeBox(0.126, 0.126, 0.037, materials.necroticGlow, 0, 1.36, -0.263);
    plateRune.rotation.z = Math.PI / 4;

    // Oversized skull with shadowed sockets so the undead head reads at
    // gameplay distance; the glow eyes sit inside dark recesses.
    const skull = makeSphere(0.2, materials.bone, 0, 1.93, -0.02);
    skull.scale.set(1, 1.12, 1.05);
    const jaw = makeBox(0.21, 0.11, 0.18, materials.bone, 0, 1.79, -0.07);
    const helm = makeCylinder(0.22, 0.23, 0.17, 10, materials.iron, 0, 2.08, 0);
    const nasal = makeBox(0.05, 0.2, 0.05, materials.iron, 0, 1.94, -0.2);
    const socketL = makeSphere(0.06, materials.darkStone, -0.08, 1.95, -0.17);
    const socketR = makeSphere(0.06, materials.darkStone, 0.08, 1.95, -0.17);
    const leftEye = makeSphere(0.042, materials.necroticGlow, -0.08, 1.95, -0.2);
    const rightEye = makeSphere(0.042, materials.necroticGlow, 0.08, 1.95, -0.2);

    const leftShoulder = makeCylinder(0.14, 0.2, 0.18, 10, materials.darkStone, -0.4, 1.66, 0);
    const rightShoulder = makeCylinder(0.14, 0.2, 0.18, 10, materials.darkStone, 0.4, 1.66, 0);
    leftShoulder.rotation.z = Math.PI / 2;
    rightShoulder.rotation.z = Math.PI / 2;

    const leftArm = makeCylinder(0.054, 0.063, 0.65, 7, materials.bone, -0.44, 1.32, 0);
    leftArm.rotation.set(0.37, 0, -0.184);
    leftArm.add(makeCylinder(0.076, 0.087, 0.145, 8, materials.iron, 0, -0.226, 0),
      makeBox(0.125, 0.123, 0.133, materials.bone, 0, -0.365, -0.021));

    // The sword keeps its attack pivot; a fixed shoulder owns the bones that
    // reach its leather grip instead of carrying a loose bone with the blade.
    const rightArm = new THREE.Group();
    rightArm.position.set(0.4, 1.66, 0);
    const armBone = makeCylinder(0.05, 0.06, 0.5, 7, materials.bone, 0, -0.25, 0);
    const forearmBone = makeCylinder(0.045, 0.05, 0.38, 7, materials.bone, 0, -0.69, 0);
    const knuckles = makeBox(0.12, 0.11, 0.12, materials.bone, 0, -0.88, 0);
    rightArm.add(armBone, forearmBone, knuckles);
    rightArm.userData.gripRig = { upper: armBone, elbow: null, forearm: forearmBone, cuff: null,
      hand: knuckles, upperLength: 0.5, lowerLength: 0.38 };

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0.46, 1.5, -0.02);
    const grip = makeCylinder(0.04, 0.04, 0.5, 7, materials.darkLeather, 0, 0, -0.4);
    grip.rotation.x = Math.PI / 2;
    const guard = makeBox(0.34, 0.06, 0.1, materials.iron, 0, 0.02, -0.62);
    const blade = makeBox(0.12, 0.05, 1.0, materials.steel, 0, 0.04, -1.16);
    const bladeTip = makeCone(0.085, 0.26, 4, materials.steel, 0, 0.04, -1.78);
    bladeTip.rotation.set(-Math.PI / 2, Math.PI / 4, 0);
    const notch = makeBox(0.06, 0.06, 0.18, materials.iron, 0.05, 0.04, -1.4);
    weaponPivot.add(grip, guard, blade, bladeTip, notch);
    weaponPivot.rotation.set(-0.12, -0.3, -0.7);

    function makeLeg(x) {
      const leg = new THREE.Group();
      leg.position.set(x, 0.9, 0);
      const femur = makeCylinder(0.06, 0.07, 0.46, 7, materials.bone, 0, -0.24, 0);
      const tibia = makeCylinder(0.045, 0.055, 0.44, 7, materials.bone, 0, -0.62, 0.01);
      const foot = makeBox(0.16, 0.1, 0.3, materials.darkStone, 0, -0.85, -0.05);
      leg.add(femur, tibia, foot);
      return leg;
    }
    const leftLeg = makeLeg(-0.16);
    const rightLeg = makeLeg(0.16);

    const bars = foeArt.health(2.63, 0xff7362);
    const telegraph = foeArt.warning(0.8);

    group.add(
      pelvis, spine, neck, ribCage, foeArt.warden(), breastplate, plateRune, skull, jaw, helm, nasal, socketL, socketR, leftEye, rightEye,
      leftShoulder, rightShoulder, leftArm, rightArm, weaponPivot, leftLeg, rightLeg, bars.healthRoot, telegraph
    );
    return { group, weaponPivot, leftLeg, rightLeg, leftArm, rightArm, chest: ribCage, healthRoot: bars.healthRoot, hpFill: bars.hpFill, telegraph };
  }

  // Swamp Bog Lurker: a hunched swamp troll whose silhouette is built around a
  // massive shoulder hump, a low jutting head under a heavy brow, and long
  // dangling arms with oversized bone claws. Reeds fan out around the mossy hump. Reuses the humanoid melee state machine: hip-pivot legs,
  // rotatable chest for the stun lean, and a clawed weaponPivot arm whose rest
  // rotation matches what updateEnemyAttack restores after a swing.
  function createBogLurkerModel(scale) {
    const materials = foeArt.palette;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    // Short stubby legs under the bulk (hip pivots; rotation.x = walk swing).
    function makeLeg(x) {
      const leg = new THREE.Group();
      leg.position.set(x, 0.66, 0.14);
      const thigh = makeCylinder(0.15, 0.18, 0.36, 8, materials.bogHide, 0, -0.16, 0);
      const shin = makeCylinder(0.11, 0.14, 0.32, 8, materials.bogHide, 0, -0.44, -0.05);
      const foot = makeBox(0.34, 0.12, 0.44, materials.bogMuck, 0, -0.6, -0.13);
      leg.add(thigh, shin, foot);
      return leg;
    }
    const leftLeg = makeLeg(-0.3);
    const rightLeg = makeLeg(0.3);

    // Hunched mass: belly low, chest leaning forward, hump towering at the rear.
    const belly = makeSphere(0.5, materials.bogMuck, 0, 0.82, -0.08);
    belly.scale.set(1.15, 0.85, 1.0);
    const chest = makeSphere(0.5, materials.bogHide, 0, 1.08, -0.28);
    chest.scale.set(1.25, 0.9, 1.05);
    const hump = makeSphere(0.58, materials.bogHide, 0, 1.46, 0.2);
    hump.scale.set(1.3, 0.95, 1.3);
    // Bone spine nubs breaking through the hump moss.
    const spineNubs = new THREE.Group();
    for (let i = 0; i < 3; i += 1) {
      const nub = makeCone(0.07, 0.2, 6, materials.bone, 0, 1.96 - i * 0.13, 0.02 + i * 0.3);
      nub.rotation.x = 0.3 + i * 0.28;
      spineNubs.add(nub);
    }

    const mossMantle = makeSphere(0.52, materials.bogMoss, 0, 1.62, 0.2);
    mossMantle.scale.set(1.32, 0.55, 1.32);
    const mossPatch = makeSphere(0.3, materials.bogMoss, 0.22, 1.58, -0.22);
    mossPatch.scale.set(1.2, 0.5, 1.1);
    mossPatch.rotation.z = -0.2;
    // Low head jutting forward from under the hump: heavy brow, ember eyes in
    // its shadow, wide underbite jaw with upward tusks.
    const neck = makeCylinder(0.18, 0.24, 0.4, 8, materials.bogHide, 0, 1.06, -0.62);
    neck.rotation.x = 1.12;
    const head = makeSphere(0.3, materials.bogHide, 0, 1.02, -0.86);
    head.scale.set(1.2, 0.85, 1.15);
    const brow = makeBox(0.6, 0.16, 0.34, materials.bogMuck, 0, 1.18, -1.06);
    brow.rotation.x = -0.18;
    // Eyes sit on the scaled head surface, beneath the projecting brow.
    const leftEye = makeSphere(0.06, materials.emberEye, -0.16, 1.06, -1.19);
    const rightEye = makeSphere(0.06, materials.emberEye, 0.16, 1.06, -1.19);
    const jaw = makeBox(0.5, 0.15, 0.42, materials.bogMuck, 0, 0.84, -0.92);
    const tuskL = makeCone(0.05, 0.24, 6, materials.bone, -0.18, 0.96, -1.08);
    tuskL.rotation.set(-0.35, 0, 0.18);
    const tuskR = makeCone(0.05, 0.24, 6, materials.bone, 0.18, 0.96, -1.08);
    tuskR.rotation.set(-0.35, 0, -0.18);

    // Long grasping arms: shoulders high on the hump, oversized muck-ball
    // hands with bone claws reaching to knee height. Both arms share dims.
    function buildArmMeshes(target, clawTiltX) {
      target.add(
        makeCylinder(0.214, 0.19, 0.54, 8, materials.bogHide, 0, -0.25, -0.02),
        makeCylinder(0.156, 0.191, 0.52, 8, materials.bogHide, 0, -0.7, -0.06),
        makeSphere(0.23, materials.bogMuck, 0, -1.0, -0.1)
      );
      for (const cx of [-0.11, 0, 0.11]) {
        const claw = makeCone(0.04, 0.3, 6, materials.bone, cx, -1.08, -0.24);
        claw.rotation.x = clawTiltX;
        target.add(claw);
      }
    }
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.68, 1.34, -0.06);
    buildArmMeshes(leftArm, -2.6);
    leftArm.rotation.set(0.16, 0, -0.284);

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0.68, 1.34, -0.06);
    buildArmMeshes(weaponPivot, -2.2);
    // Keep the outward sweep of the hanging arm in the common melee pose.
    const elbowOffset = new THREE.Matrix4().makeRotationZ(0.95);
    for (const link of weaponPivot.children) link.applyMatrix4(elbowOffset);
    weaponPivot.rotation.set(-0.12, -0.3, -0.7);

    const bars = foeArt.health(2.63, 0x7ddaab);
    const telegraph = foeArt.warning(0.92);

    group.add(
      leftLeg, rightLeg, belly, chest, hump, spineNubs, mossMantle, mossPatch, foeArt.bog(),
      neck, head, brow, leftEye, rightEye, jaw, tuskL, tuskR,
      leftArm, weaponPivot, bars.healthRoot, telegraph
    );
    return { group, weaponPivot, leftLeg, rightLeg, leftArm, chest, healthRoot: bars.healthRoot, hpFill: bars.hpFill, telegraph };
  }

  function createBanditArcher(x, z, wave) {
    const scale = modelScale.banditBase + Math.random() * 0.1 + Math.min(wave * 0.008, 0.07);
    const model = createBanditArcherModel(scale);
    const enemy = {
      ...model,
      type: "banditArcher",
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      scale,
      desiredRange: 9.5 + Math.random() * 1.8,
      health: 50 + wave * 8,
      maxHealth: 50 + wave * 8,
      speed: (2.55 + Math.random() * 0.35 + Math.min(wave * 0.04, 0.4)) * ENEMY_SPEED_MULTIPLIER,
      damageMul: 1 + Math.min(wave * 0.04, 0.55),
      radius: 0.55 * scale,
      cooldown: 1.0 + Math.random() * 1.4,
      state: "patrol",
      attackType: null,
      attackTimer: 0,
      attackDuration: 0,
      attackHitDone: false,
      stunned: 0,
      dead: false,
      walkTime: Math.random() * 10
    };
    assignEnemyId(enemy);
    enemy.group.position.copy(enemy.position);
    scene.add(enemy.group);
    return enemy;
  }

  function createSandViper(x, z, wave) {
    const scale = modelScale.viperBase + Math.random() * 0.12;
    const model = createSandViperModel(scale);
    const enemy = {
      ...model,
      type: "sandViper",
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      scale,
      desiredRange: 8.0 + Math.random() * 1.6,
      health: 44 + wave * 7,
      maxHealth: 44 + wave * 7,
      speed: (2.95 + Math.random() * 0.4) * ENEMY_SPEED_MULTIPLIER,
      damageMul: 1 + Math.min(wave * 0.04, 0.5),
      radius: 0.6 * scale,
      cooldown: 0.9 + Math.random() * 1.2,
      state: "patrol",
      attackType: null,
      attackTimer: 0,
      attackDuration: 0,
      attackHitDone: false,
      stunned: 0,
      dead: false,
      walkTime: Math.random() * 10
    };
    assignEnemyId(enemy);
    enemy.group.position.copy(enemy.position);
    scene.add(enemy.group);
    return enemy;
  }

  function createBonewarden(x, z, wave) {
    const scale = modelScale.bonewardenBase + Math.random() * 0.12 + Math.min(wave * 0.008, 0.08);
    const model = createBonewardenModel(scale);
    const enemy = {
      ...model,
      type: "bonewarden",
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      scale,
      health: 72 + wave * 12,
      maxHealth: 72 + wave * 12,
      speed: (2.5 + Math.random() * 0.32 + Math.min(wave * 0.04, 0.4)) * ENEMY_SPEED_MULTIPLIER,
      damageMul: 1.05 + Math.min(wave * 0.045, 0.6),
      radius: 0.62 * scale,
      cooldown: 0.7 + Math.random() * 1.1,
      state: "patrol",
      attackType: null,
      attackTimer: 0,
      attackDuration: 0,
      attackHitDone: false,
      stunned: 0,
      dead: false,
      walkTime: Math.random() * 10
    };
    assignEnemyId(enemy);
    enemy.group.position.copy(enemy.position);
    scene.add(enemy.group);
    return enemy;
  }

  function createBogLurker(x, z, wave) {
    const scale = modelScale.bogLurkerBase + Math.random() * 0.12 + Math.min(wave * 0.008, 0.08);
    const model = createBogLurkerModel(scale);
    const enemy = {
      ...model,
      type: "bogLurker",
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      scale,
      health: 78 + wave * 12,
      maxHealth: 78 + wave * 12,
      speed: (1.95 + Math.random() * 0.3 + Math.min(wave * 0.035, 0.36)) * ENEMY_SPEED_MULTIPLIER,
      damageMul: 1.1 + Math.min(wave * 0.045, 0.6),
      radius: 0.78 * scale,
      cooldown: 0.8 + Math.random() * 1.1,
      state: "patrol",
      attackType: null,
      attackTimer: 0,
      attackDuration: 0,
      attackHitDone: false,
      stunned: 0,
      dead: false,
      walkTime: Math.random() * 10
    };
    assignEnemyId(enemy);
    enemy.group.position.copy(enemy.position);
    scene.add(enemy.group);
    return enemy;
  }

  function createBarbarian(x, z, wave) {
    const scale = modelScale.barbarianBase + Math.random() * 0.14 + Math.min(wave * 0.01, 0.1);
    const model = createBarbarianModel(scale);
    const enemy = {
      ...model,
      type: "barbarian",
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      scale,
      health: 70 + wave * 16,
      maxHealth: 70 + wave * 16,
      speed: (2.05 + Math.random() * 0.42 + Math.min(wave * 0.05, 0.55)) * ENEMY_SPEED_MULTIPLIER,
      damageMul: 1 + Math.min(wave * 0.045, 0.65),
      radius: 0.65 * scale,
      cooldown: 0.6 + Math.random() * 1.2,
      state: "chase",
      attackType: null,
      attackTimer: 0,
      attackDuration: 0,
      attackHitDone: false,
      stunned: 0,
      dead: false,
      walkTime: Math.random() * 10
    };
    assignEnemyId(enemy);
    enemy.group.position.copy(enemy.position);
    scene.add(enemy.group);
    return enemy;
  }

  function createBriarBeastModel(scale) {
    const materials = foeArt.palette;
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const body = makeSphere(0.54, materials.rootwood, 0, 0.72, 0.1);
    body.scale.set(1.18, 0.58, 1.52);
    const chest = makeSphere(0.42, materials.rootwood, 0, 0.78, -0.58);
    chest.scale.set(1.04, 0.68, 1.06);
    const haunch = makeSphere(0.42, materials.rootwood, 0, 0.64, 0.82);
    haunch.scale.set(0.98, 0.62, 1.04);
    // Rounded moss grows into the back instead of reading as a carried plank.
    const mossBack = makeSphere(0.5, materials.briarLeaf, 0, 0.9, 0.08);
    mossBack.scale.set(0.86, 0.44, 1.56);
    const tail = makeCylinder(0.035, 0.11, 0.86, 7, materials.rootwood, 0, 0.68, 1.34);
    tail.rotation.x = Math.PI / 2 - 0.26;

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.92, -1.0);
    const skull = makeSphere(0.34, materials.rootwood, 0, 0.0, -0.12);
    skull.scale.set(1.02, 0.72, 1.02);
    const snout = makeBox(0.367, 0.174, 0.429, materials.rootwood, 0, -0.03, -0.45);
    const lowerJaw = makeBox(0.348, 0.09, 0.355, materials.darkLeather, 0, -0.18, -0.48);
    const leftEye = makeSphere(0.053, materials.emberEye, -0.14, 0.11, -0.465);
    const rightEye = makeSphere(0.053, materials.emberEye, 0.14, 0.11, -0.465);
    const leftFang = makeCone(0.045, 0.246, 7, materials.bone, -0.078, -0.213, -0.611);
    const rightFang = makeCone(0.045, 0.246, 7, materials.bone, 0.078, -0.213, -0.611);
    leftFang.rotation.x = Math.PI;
    rightFang.rotation.x = Math.PI;
    const leftHorn = makeCone(0.065, 0.36, 7, materials.briarThorn, -0.21, 0.24, -0.12);
    const rightHorn = makeCone(0.065, 0.36, 7, materials.briarThorn, 0.21, 0.24, -0.12);
    leftHorn.rotation.set(-0.72, -0.24, 0.32);
    rightHorn.rotation.set(-0.72, 0.24, -0.32);
    headPivot.add(foeArt.briar(), skull, snout, lowerJaw, leftEye, rightEye, leftFang, rightFang, leftHorn, rightHorn);

    const legs = [];
    function makeBriarLeg(x, z, front) {
      const leg = new THREE.Group();
      leg.position.set(x, 0.58, z);
      const upper = makeCylinder(0.08, 0.12, front ? 0.5 : 0.56, 7, materials.rootwood, 0, -0.22, 0);
      upper.rotation.x = front ? -0.08 : 0.1;
      const hoof = makeBox(0.2, 0.12, 0.24, materials.darkLeather, 0, -0.52, front ? -0.04 : 0.04);
      const thornKnee = makeCone(0.045, 0.18, 6, materials.briarThorn, x > 0 ? 0.11 : -0.11, -0.22, 0.01);
      thornKnee.rotation.z = x > 0 ? -Math.PI / 2 : Math.PI / 2;
      leg.add(upper, hoof, thornKnee);
      legs.push(leg);
      return leg;
    }
    const frontLeft = makeBriarLeg(-0.34, -0.54, true);
    const frontRight = makeBriarLeg(0.34, -0.54, true);
    const rearLeft = makeBriarLeg(-0.34, 0.58, false);
    const rearRight = makeBriarLeg(0.34, 0.58, false);

    const spine = new THREE.Group();
    for (let i = 0; i < 7; i += 1) {
      const z = -0.72 + i * 0.28;
      const height = 0.22 + Math.sin(i * 0.8) * 0.04;
      const tilt = z < -0.2 ? -0.18 : 0.16;
      const baseZ = z - Math.sin(tilt) * height / 2;
      // Root each thorn in the rounded mantle or the shoulder/haunch beneath
      // it. A small overlap covers the shared low-poly spheres' flat facets.
      let surfaceY = 0;
      for (const part of [body, chest, haunch, mossBack]) {
        const radius = part.geometry.parameters.radius;
        const normalizedZ = (baseZ - part.position.z) / (radius * part.scale.z);
        if (Math.abs(normalizedZ) <= 1) {
          surfaceY = Math.max(surfaceY, part.position.y + radius * part.scale.y * Math.sqrt(1 - normalizedZ * normalizedZ));
        }
      }
      const spineY = Math.min(1.22, surfaceY - 0.014 + Math.cos(tilt) * height / 2);
      const spike = makeCone(0.06, height, 7, materials.briarThorn, 0, spineY, z);
      spike.rotation.x = tilt;
      spine.add(spike);
    }

    const { healthRoot, hpFill } = foeArt.health(1.96, 0xff9964);

    const telegraph = foeArt.warning(0.88);

    group.add(body, chest, haunch, mossBack, tail, headPivot, frontLeft, frontRight, rearLeft, rearRight, spine, healthRoot, telegraph);
    return {
      group,
      weaponPivot: headPivot,
      headPivot, tail, jaw: lowerJaw,
      body,
      chest,
      healthRoot,
      hpFill,
      telegraph,
      leftLeg: frontLeft,
      rightLeg: frontRight,
      quadrupedLegs: legs
    };
  }

  function createBriarBeast(x, z, wave) {
    const scale = modelScale.briarBeastBase + Math.random() * 0.12 + Math.min(wave * 0.008, 0.08);
    const model = createBriarBeastModel(scale);
    const enemy = {
      ...model,
      type: "briarBeast",
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      scale,
      health: 66 + wave * 10,
      maxHealth: 66 + wave * 10,
      speed: (2.32 + Math.random() * 0.34 + Math.min(wave * 0.03, 0.32)) * ENEMY_SPEED_MULTIPLIER,
      radius: 0.82 * scale,
      cooldown: 0.75 + Math.random() * 1.1,
      state: "chase",
      attackType: null,
      attackTimer: 0,
      attackDuration: 0,
      attackHitDone: false,
      stunned: 0,
      dead: false,
      walkTime: Math.random() * 10
    };
    assignEnemyId(enemy);
    enemy.group.position.copy(enemy.position);
    scene.add(enemy.group);
    return enemy;
  }

  function createDragon(x, z, wave) {
    const scale = modelScale.dragonBase + Math.random() * 0.07 + Math.min(wave * 0.008, 0.05);
    const model = createDragonModel(scale);
    const enemy = {
      ...model,
      type: "dragon",
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      scale,
      hoverHeight: 2.68 + Math.random() * 0.36,
      desiredRange: 8.8 + Math.random() * 2.2,
      // Dragons are a multi-player-tier encounter: ~2.4x the old 92 + wave*19
      // durability so a solo at-level player struggles and duos/trios shine.
      // Tier scaling (applyEnemyTier) and arena wave scaling compose on top.
      health: 225 + wave * 32,
      maxHealth: 225 + wave * 32,
      speed: (2.8 + Math.min(wave * 0.05, 0.6)) * ENEMY_SPEED_MULTIPLIER,
      damageMul: 1 + Math.min(wave * 0.04, 0.6),
      radius: 1.38 * scale,
      cooldown: 1.0 + Math.random() * 1.4,
      state: "chase",
      attackTimer: 0,
      attackDuration: 1.26,
      attackHitDone: false,
      stunned: 0,
      dead: false,
      wingTime: Math.random() * 10,
      bobSeed: Math.random() * 10
    };
    assignEnemyId(enemy);
    enemy.group.position.set(enemy.position.x, enemy.hoverHeight, enemy.position.z);
    scene.add(enemy.group);
    return enemy;
  }

  function createSpider(x, z, wave) {
    const scale = modelScale.spiderBase + Math.random() * 0.12;
    const model = createSpiderModel(scale);
    const enemy = {
      ...model,
      type: "spider",
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      scale,
      health: 48 + wave * 7,
      maxHealth: 48 + wave * 7,
      speed: (2.9 + Math.random() * 0.45) * ENEMY_SPEED_MULTIPLIER,
      radius: 0.82 * scale,
      cooldown: 0.45 + Math.random() * 1.0,
      state: "patrol",
      attackTimer: 0,
      attackDuration: 0,
      attackHitDone: false,
      stunned: 0,
      dead: false,
      walkTime: Math.random() * 10
    };
    assignEnemyId(enemy);
    enemy.group.position.copy(enemy.position);
    scene.add(enemy.group);
    return enemy;
  }

  function createWisp(x, z, wave) {
    const scale = 0.9 + Math.random() * 0.18;
    const model = createWispModel(scale);
    const enemy = {
      ...model,
      type: "wisp",
      position: new THREE.Vector3(x, 0, z),
      velocity: new THREE.Vector3(),
      yaw: 0,
      scale,
      health: 40 + wave * 6,
      maxHealth: 40 + wave * 6,
      speed: (2.5 + Math.random() * 0.34) * ENEMY_SPEED_MULTIPLIER,
      radius: 0.62 * scale,
      cooldown: 0.8 + Math.random() * 1.2,
      state: "patrol",
      attackTimer: 0,
      attackDuration: 0,
      attackHitDone: false,
      stunned: 0,
      dead: false,
      bobSeed: Math.random() * 10
    };
    assignEnemyId(enemy);
    enemy.group.position.copy(enemy.position);
    scene.add(enemy.group);
    return enemy;
  }

  function getGateEntrance(index, type) {
    if (!game.gates.length) {
      const angle = (index / 4) * TAU;
      return {
        startX: Math.cos(angle) * (arenaRadius - 1.5),
        startZ: Math.sin(angle) * (arenaRadius - 1.5),
        targetX: Math.cos(angle) * (arenaRadius - 7.5),
        targetZ: Math.sin(angle) * (arenaRadius - 7.5)
      };
    }

    const gate = game.gates[index % game.gates.length];
    const lane = Math.floor(index / game.gates.length);
    const laneOffset = type === "dragon" ? 0 : ((lane % 4) - 1.5) * 0.62;
    const tangent = tmpVec.set(Math.cos(gate.angle + Math.PI / 2), 0, Math.sin(gate.angle + Math.PI / 2));
    const startRadius = gate.startRadius;
    const targetRadius = gate.targetRadius - (type === "dragon" ? 0.8 : 0) - Math.floor(lane / 4) * 0.55;
    return {
      startX: Math.cos(gate.angle) * startRadius + tangent.x * laneOffset,
      startZ: Math.sin(gate.angle) * startRadius + tangent.z * laneOffset,
      targetX: Math.cos(gate.angle) * targetRadius + tangent.x * laneOffset,
      targetZ: Math.sin(gate.angle) * targetRadius + tangent.z * laneOffset
    };
  }

  function setEnemyEntrance(enemy, entrance, delay) {
    enemy.entering = true;
    enemy.entryDelay = delay;
    if (enemy.type === "dragon" && enemy.activityType === "arena") {
      enemy.group.position.y = enemy.hoverHeight + gateFlight(Math.hypot(enemy.position.x, enemy.position.z));
    }
    enemy.entryTarget = new THREE.Vector3(entrance.targetX, 0, entrance.targetZ);
    enemy.state = "entering";
    enemy.cooldown = Math.max(enemy.cooldown, delay + 0.8);
    const entryDirection = tmpVec.copy(enemy.entryTarget).sub(enemy.position);
    if (entryDirection.lengthSq() > 0.0001) {
      enemy.yaw = yawFromDirection(entryDirection.normalize());
      enemy.group.rotation.y = enemy.yaw;
    }
  }

  function spawnWave() {
    game.wave += 1;
    game.nextWaveIn = 0;
    const count = Math.min(5 + Math.floor(game.wave * 1.6), 18);
    const dragonCount = Math.min(Math.max(1, Math.floor(game.wave / 2)), Math.floor(count * 0.38));
    for (let i = 0; i < count; i += 1) {
      const entrance = getGateEntrance(i, i < dragonCount ? "dragon" : "barbarian");
      const delay = (i % 4) * 0.18 + Math.floor(i / 4) * 0.32;
      if (i < dragonCount) {
        const dragon = createDragon(entrance.startX, entrance.startZ, game.wave);
        tagArenaActor(dragon);
        setEnemyEntrance(dragon, entrance, delay);
        game.enemies.push(dragon);
      } else {
        const offset = i - dragonCount;
        const barbarian = createBarbarian(entrance.startX, entrance.startZ, game.wave);
        tagArenaActor(barbarian);
        setEnemyEntrance(barbarian, entrance, delay + offset * 0.05);
        game.enemies.push(barbarian);
      }
    }
    showBanner("Wave " + game.wave + " entering");
  }

  function updateEnemyEntrance(enemy, dt) {
    enemy.entryDelay = Math.max(0, enemy.entryDelay - dt);

    enemy.group.visible = enemy.entryDelay <= 0;
    if (enemy.entryDelay > 0 || enemy.stunned > 0) {
      enemy.velocity.multiplyScalar(Math.pow(0.05, dt));
      return;
    }

    const toTarget = tmpVec2.copy(enemy.entryTarget).sub(enemy.position);
    const distance = toTarget.length();
    if (distance < 0.45) {
      enemy.entering = false;
      enemy.state = "chase";
      enemy.entryTarget = null;
      enemy.cooldown = Math.max(enemy.cooldown, 0.7 + Math.random() * 0.45);
      enemy.velocity.multiplyScalar(0.35);
      return;
    }

    const direction = toTarget.multiplyScalar(1 / Math.max(distance, 0.001));
    const speed = enemy.speed * (enemy.type === "dragon" ? 1.15 : 1.32);
    enemy.yaw = yawFromDirection(direction);
    enemy.velocity.x = lerp(enemy.velocity.x, direction.x * speed, 1 - Math.pow(0.01, dt));
    enemy.velocity.z = lerp(enemy.velocity.z, direction.z * speed, 1 - Math.pow(0.01, dt));
  }

  function resetGame() {
    player.jump = null;
    resetPvpLife();
    finishPassage();
    if (!isJoinedClient()) {
      dayClock.reset();
      daySyncedAt = -Infinity;
    }
    dayTickAt = performance.now();
    for (const enemy of game.enemies) {
      scene.remove(enemy.group);
    }
    for (const fireball of game.fireballs) {
      removeProjectile(fireball);
    }
    for (const projectile of game.playerProjectiles) {
      removeProjectile(projectile);
    }
    for (const potion of game.potions) {
      scene.remove(potion.group);
    }
    brush.clear();
    kitEffects.clear();
    game.enemies.length = 0;
    game.fireballs.length = 0;
    game.playerProjectiles.length = 0;
    game.potions.length = 0;
    game.nextEnemyId = 1;
    game.nextFireballId = 1;
    game.nextPotionId = 1;
    game.nextProjectileId = 1;
    online.worldSendTimer = 0;
    game.wave = 0;
    game.kills = 0;
    game.nextWaveIn = 0;
    game.state = "playing";
    game.cameraYaw = 0;
    game.cameraPitch = CAMERA_PITCH_DEFAULT;
    game.saveTimer = 0;
    game.startedOnce = true;
    hideActivityResult(true);
    if (game.mode === "exploration") {
      setArenaVisible(false);
      applyOutdoorAtmosphere();
      setupExplorationWorld();
      // Place a newly arriving guest once, never on a reconnect or world update.
      const arrival = partyArrival(online, game.exploration, clearFooting, clock.elapsedTime);
      player.position.copy(arrival || savedExplorationWorldPosition() || game.exploration.spawn);
      const atHome = horizontalDistanceSq(player.position, game.exploration.spawn) < 4;
      game.cameraYaw = arrival?.yaw ?? (atHome ? Math.PI + 0.36 : Math.PI);
      game.cameraPitch = atHome ? HOME_PITCH : VALLEY_PITCH;
    } else {
      setArenaVisible(true);
      applyOutdoorAtmosphere(0.008);
      clearExplorationWorld();
      player.position.set(0, 0, 0);
    }
    player.velocity.set(0, 0, 0);
    player.yaw = 0;
    setPlayerCharacter(game.selectedCharacter, true);
    if (game.mode === "exploration") {
      restoreSavedResources();
      constrainExplorationPlayer();
      if (ownedMountIds().length) {
        spawnHorseNearPlayer(false);
      }
    }
    player.hurtTimer = player.stunTime = player.stunGrace = 0;
    player.invulnTimer = player.parryWindow = player.parryRecovery = player.combatRegenDelay = 0;
    player.recovering = false;
    player.yaw = game.cameraYaw;
    player.group.position.copy(player.position);
    player.group.rotation.y = player.yaw;
    updateCamera(1);
    camera.updateMatrixWorld();
    overlay.classList.add("hidden");
    roomRoster.hidden = true;
    startButton.hidden = true;
    restartButton.hidden = true;
    if (game.mode === "exploration") {
      restoreTracking();
      updateQuestMarkers();
      updateQuestLog();
      if (!progression.exploration.guidanceSeen && game.menuPhase !== "trialSetup" && !isJoinedClient()) {
        startPassage("arrival", "Crownford Valley", "The Homestead", { guidance: explorationGuidanceText() });
        updateCamera(1);
      } else {
        showBanner(explorationGuidanceText(), 3.2);
      }
      progression.exploration.guidanceSeen = true;
      saveProgress();
    } else {
      if (canSimulateSharedWorld()) {
        spawnWave();
      } else {
        showBanner("Syncing room", 2.2);
      }
    }
    if (online.role === "host" && online.combatRules[0] === "pvp" && online.pvpLedger?.startRound()) {
      online.pvpLedger.track(online.localId, player.name);
      publishPvpBoard();
    }
    sendOnlineMessage({ kind: "state", state: serializePlayerState() });
    sendWorldSnapshot(true);
    updateHud();
  }

  function showBanner(text, duration = 1.8) {
    setPromptText(banner, text);
    banner.classList.add("visible");
    game.bannerTime = duration;
  }

  // True once every authored quest has been turned in (state "done"). "ready"
  // (objectives met but unclaimed) does not count.
  function allQuestsComplete() {
    return game.quests.length > 0 && game.quests.every(quest => quest.state === "done");
  }

  // Informational, dismissible "you finished everything" screen. It dims the
  // view but never pauses or ends the game — the player can close it and keep
  // exploring. Shown once per save via the persisted allQuestsCelebrated flag.
  function showCompletionScreen() {
    if (!completionScreen) {
      return;
    }
    const name = (player.name || "wanderer").trim() || "wanderer";
    const total = game.quests.length;
    if (completionTitle) {
      completionTitle.textContent = "All Quests Complete";
    }
    if (completionFlavor) {
      completionFlavor.textContent = `Every hearth mapped, every road quieted, every relic recovered. `
        + `Ironhold's people owe their dawn to you, ${name}. The wilds remain open — wander on.`;
    }
    if (completionRows) {
      completionRows.textContent = "";
      const tally = document.createElement("div");
      tally.textContent = `${total} of ${total} quests fulfilled`;
      const hint = document.createElement("div");
      hint.className = "result-row-muted";
      hint.textContent = "Your world stays open to explore.";
      completionRows.append(tally, hint);
    }
    completionScreen.hidden = false;
    void completionScreen.offsetWidth;
    completionScreen.classList.add("visible");
    playSfx("arenaMilestone", 1);
  }

  function dismissCompletionScreen() {
    if (!completionScreen || completionScreen.hidden) {
      return;
    }
    completionScreen.classList.remove("visible");
    completionScreen.hidden = true;
  }

  // Fire the celebration the first time the full quest set is finished. Hooked
  // from the quest claim path (the only place a quest becomes "done").
  function maybeCelebrateAllQuestsComplete() {
    if (game.mode !== "exploration" || game.exploration.allQuestsCelebrated) {
      return;
    }
    if (!allQuestsComplete()) {
      return;
    }
    game.exploration.allQuestsCelebrated = true;
    saveProgress();
    closeQuestDialog(false);
    showCompletionScreen();
  }

  // Activity outcome overlay: a non-interactive centered panel that holds the
  // arena result (victory/defeat/withdrawal) on screen long enough to
  // read. pointer-events stays none, so it can never trap input or block
  // Escape/pause; the world transition already happened behind it.
  function showActivityResult(presentation) {
    if (!presentation || !activityResult) {
      return;
    }
    activityResult.classList.remove("victory", "defeat", "withdraw", "visible");
    activityResult.classList.add(presentation.tone || "withdraw");
    activityResultKicker.textContent = presentation.kicker || "";
    activityResultTitle.textContent = presentation.title || "";
    activityResultFlavor.textContent = presentation.flavor || "";
    activityResultRows.textContent = "";
    for (const row of presentation.rows || []) {
      if (!row || !row.text) {
        continue;
      }
      const line = document.createElement("div");
      line.textContent = row.text;
      if (row.muted) {
        line.classList.add("result-row-muted");
      }
      activityResultRows.appendChild(line);
    }
    activityResult.hidden = false;
    // Force a style flush so the opacity transition runs even when the panel
    // was hidden this same frame.
    void activityResult.offsetWidth;
    activityResult.classList.add("visible");
    game.activityResultTime = presentation.duration || 3.4;
    game.activityResultFade = 0;
  }

  function hideActivityResult(immediate = false) {
    game.activityResultTime = 0;
    game.activityResultFade = 0;
    activityResult.classList.remove("visible");
    if (immediate) {
      activityResult.hidden = true;
    }
  }

  function updateActivityResult(dt) {
    if (game.activityResultTime > 0) {
      game.activityResultTime -= dt;
      if (game.activityResultTime <= 0) {
        activityResult.classList.remove("visible");
        game.activityResultFade = 0.32;
      }
      return;
    }
    if (game.activityResultFade > 0) {
      game.activityResultFade -= dt;
      if (game.activityResultFade <= 0) {
        activityResult.hidden = true;
      }
    }
  }

  function spawnImpact(position, color, count, kind = "spark") {
    // Simulation positions may be at y=0 even on a hillside. Explicit
    // contacts (including replicated hits) already have a world elevation.
    if (kind === "hit" || kind === "kill") {
      brush.burst(position, color, count, kind);
      return;
    }
    const p = new THREE.Vector3().copy(position);
    const ground = game.mode === "exploration" ? explorationGroundWorldY(p.x, p.z) : 0;
    if (!p.y || p.y <= ground + .15) p.y = ground + (kind === "boon" ? .28 : .92);
    brush.burst(p, color, count, kind);
  }

  function createHealthPotion(x, z, options) {
    const fullHeal = options.kind === "full";
    const wizardPotion = options.kind === "wizard";
    const scale = fullHeal ? 1.55 : wizardPotion ? 0.9 : 0.82;
    const healAmount = fullHeal ? player.maxHealth : options.healAmount;
    const groundY = explorationGroundWorldY(x, z);
    const group = new THREE.Group();
    group.position.set(x, groundY, z);
    group.scale.setScalar(scale);
    const bottle = new THREE.Group();
    fieldGoods.flask(bottle, options.kind);
    group.add(bottle);
    const potionColor = fullHeal ? 0xffd56a : wizardPotion ? 0x7ae8ff : 0xff5d78;
    const glow = new THREE.PointLight(potionColor, fullHeal ? 1.7 : 0.95, fullHeal ? 6.5 : 3.6, 1.8);
    glow.position.set(0, 0.34, 0);

    const marker = fieldGoods.marker(group, potionColor, fullHeal ? .441 : .388);
    fieldGoods.layMarker(marker, group, group.position, explorationGroundWorldY);
    group.add(glow);
    scene.add(group);

    return assignPotionId({
      group,
      bottle,
      glow,
      marker,
      position: new THREE.Vector3(x, groundY, z),
      kind: options.kind,
      healAmount,
      fullHeal,
      activityType: options.activityType || "",
      activityId: options.activityId || "",
      pickupRadius: numberOrZero(options.pickupRadius) > 0 ? options.pickupRadius : (fullHeal ? 1.25 : 0.9),
      droppedAt: clock.elapsedTime,
      bobSeed: Math.random() * 10
    }, options.netId);
  }

  function dropWaveHealthPotion() {
    const forward = forwardFromYaw(player.yaw, tmpVec);
    const dropPosition = tmpVec2.copy(player.position).addScaledVector(forward, 2.4);
    const activity = activeCombatActivity();
    const radius = activity ? activity.radius || arenaRadius : arenaRadius;
    const dist = Math.hypot(dropPosition.x, dropPosition.z);
    if (dist > radius - 2.8) {
      dropPosition.multiplyScalar((radius - 2.8) / dist);
    }
    game.potions.push(createHealthPotion(dropPosition.x, dropPosition.z, {
      kind: "full",
      activityType: activity ? "arena" : "",
      activityId: activity ? activity.activityId : ""
    }));
    trimPotionDrops();
    playSfx("bottle", 1);
  }

  function dropDragonHealthPotion(enemy) {
    // Dragons are now group-tier fights: every kill pays out a potion so the
    // post-fight sustain matches the much higher durability/threat.
    const dropPosition = enemy.position.clone();
    const activity = activeCombatActivity();
    if (game.mode !== "exploration" || localPlayerInSharedActivity()) {
      const radius = activity ? activity.radius || arenaRadius : arenaRadius;
      const dist = Math.hypot(dropPosition.x, dropPosition.z);
      if (dist > radius - 2.2) {
        dropPosition.multiplyScalar((radius - 2.2) / dist);
      }
    }
    game.potions.push(createHealthPotion(dropPosition.x, dropPosition.z, {
      kind: "small",
      healAmount: 14,
      activityType: activity ? "arena" : "",
      activityId: activity ? activity.activityId : ""
    }));
    trimPotionDrops();
    playPositionalSfx("bottle", dropPosition, .8, 36);
  }

  function dropWizardHealthPotion() {
    if (!abilityReadyForUse() || player.character !== "wizard" || player.potionCooldown > 0) {
      return false;
    }
    if (!hasAbility("potion")) {
      showAbilityLocked("potion");
      return false;
    }
    const tier = wizardPotionTier();
    if (game.exploration?.sky?.air?.foot) {
      // There is no shared pickup layer on the islands. Drink the brew here.
      if (player.health>=player.maxHealth) return false;
      player.health=Math.min(player.maxHealth,player.health+tier.heal+tier.splash);
      player.potionCooldown=player.potionCooldownMax;
      spawnImpact(player.group.position,0x7ae8ff,12);
      playSfx("bottle",.85);
      showBanner("Healing Draught used");
      return true;
    }
    const behind = forwardFromYaw(player.yaw, tmpVec).multiplyScalar(-0.9);
    const dropPosition = tmpVec2.copy(player.position).add(behind);
    const activity = activeCombatActivity();
    if (game.mode !== "exploration" || localPlayerInSharedActivity()) {
      const radius = activity ? activity.radius || arenaRadius : arenaRadius;
      const dist = Math.hypot(dropPosition.x, dropPosition.z);
      if (dist > radius - 2.2) {
        dropPosition.multiplyScalar((radius - 2.2) / dist);
      }
    }
    // Tier III: instant top-up on the (squishy) wizard. Local authority over
    // own HP; the new value rides serializePlayerState() to the host.
    if (tier.splash > 0 && player.health < player.maxHealth) {
      player.health = Math.min(player.maxHealth, player.health + tier.splash);
    }
    if (isJoinedClient()) {
      const activityType = localPlayerInArenaActivity() ? "arena" : "";
      sendOnlineMessage({
        kind: "dropPotion",
        x: dropPosition.x,
        z: dropPosition.z,
        healAmount: tier.heal,
        pickupRadius: tier.radius,
        activityType,
        activityId: activity ? activity.activityId : "",
        state: serializePlayerState()
      });
      player.potionCooldown = player.potionCooldownMax;
      spawnImpact(dropPosition, 0x7ae8ff, 12);
      showBanner("Healing Draught dropped");
      playSfx("bottle", .85);
      return true;
    }
    game.potions.push(createHealthPotion(dropPosition.x, dropPosition.z, {
      kind: "wizard",
      healAmount: tier.heal,
      pickupRadius: tier.radius,
      activityType: activity ? "arena" : "",
      activityId: activity ? activity.activityId : ""
    }));
    trimPotionDrops();
    player.potionCooldown = player.potionCooldownMax;
    spawnImpact(dropPosition, 0x7ae8ff, 12);
    broadcastOnlineEffect({ type: "impact", x: dropPosition.x, y: 0, z: dropPosition.z, color: 0x7ae8ff, count: 12, sfx: "bottle", sfxIntensity: 0.85, sfxDistance: 36 });
    showBanner("Healing Draught dropped");
    playSfx("bottle", .85);
    return true;
  }

  function trimPotionDrops() {
    while (game.potions.length > 8) {
      const oldPotion = game.potions.shift();
      scene.remove(oldPotion.group);
    }
  }

  function forwardFromYaw(yaw, out) {
    out.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    return out.normalize();
  }

  function rightFromYaw(yaw, out) {
    out.set(Math.cos(yaw), 0, -Math.sin(yaw));
    return out.normalize();
  }

  // Fallback aim elevation (used only if a ranged launch fires without a
  // captured reticle aim), relative to the default camera pitch so the resting
  // camera keeps flat shots. Positive aims up.
  function playerAimPitch() {
    return clamp(game.cameraPitch - CAMERA_PITCH_DEFAULT, AIM_PITCH_MIN, AIM_PITCH_MAX);
  }

  function aimDirectionFromYawPitch(yaw, pitch, out) {
    const cos = Math.cos(pitch);
    out.set(-Math.sin(yaw) * cos, Math.sin(pitch), -Math.cos(yaw) * cos);
    return out;
  }

  // Resolve the world point under the screen-center reticle: an analytic ray
  // march from the camera against enemy aim spheres and the terrain sampler
  // (flat y=0 floors in arena activities). No THREE.Raycaster / scene
  // traversal - this runs once per ranged attack start, not per frame.
  function resolveReticleTarget(origin, dir, out) {
    const deck=game.exploration?.sky?.combat;
    const maxRange = 60;
    // Ignore hits between the camera and the character: the camera orbits
    // behind the player, so anything closer than the player along the ray is
    // behind the character's back and would produce backward launches.
    const minT = Math.max(2, origin.distanceTo(player.group.position) - 1);
    let bestT = Infinity;
    let candidate = null;
    for (const enemy of deck?.targets ?? game.enemies) {
      if (enemy.dead || !enemyMatchesActiveCombat(enemy)) {
        continue;
      }
      getEnemyAimPosition(enemy, aimRayTmp).sub(origin);
      const t = aimRayTmp.dot(dir);
      if (t < minT || t > maxRange || t >= bestT || (!deck && wallBetween(player.position,enemy.position))) {
        continue;
      }
      const slack = enemy.radius + (handheldMode ? .8 : .55);
      if (aimRayTmp.lengthSq() - t * t <= slack * slack) {
        bestT = t;
        candidate = enemy;
      }
    }
    const groundLimit = Math.min(bestT, maxRange);
    const sampleTerrain = !deck && game.mode === "exploration" && !localPlayerInSharedActivity();
    if (sampleTerrain) {
      // Coarse march, then a short bisection refine on the crossing step.
      let prev = minT;
      for (let s = minT; s <= groundLimit; s += 1.5) {
        const y = origin.y + dir.y * s;
        const ground = explorationGroundWorldY(origin.x + dir.x * s, origin.z + dir.z * s);
        if (y <= ground + 0.05) {
          let lo = prev;
          let hi = s;
          for (let k = 0; k < 4; k += 1) {
            const mid = (lo + hi) * 0.5;
            const my = origin.y + dir.y * mid;
            const mg = explorationGroundWorldY(origin.x + dir.x * mid, origin.z + dir.z * mid);
            if (my <= mg + 0.05) hi = mid; else lo = mid;
          }
          bestT = Math.min(bestT, hi);
          break;
        }
        prev = s;
      }
    } else if (dir.y < -0.001) {
      const t = ((deck?.floor ?? 0)-origin.y) / dir.y;
      if (t > minT && t < groundLimit) {
        bestT = Math.min(bestT, t);
      }
    }
    // Converge on the body if the reticle caught it and terrain did not
    // intervene. Previously only depth changed, leaving the arrow off-axis.
    if (candidate && bestT === groundLimit) return getEnemyAimPosition(candidate, out);
    const t = Number.isFinite(bestT) ? bestT : maxRange;
    return out.copy(dir).multiplyScalar(t).add(origin);
  }

  // Freeze the view and aim at windup so switching cameras before release
  // leaves the local shot and its replicated action on the same trajectory.
  function captureRangedAim() {
    // A shot can interrupt the visual step down. Converge on the same
    // reticle from the actual firing position, clear of the saddle.
    const horse = game.exploration.horse;
    if (horse?.vault && !horse.mounted) {
      horse.vault = null;
      player.group.position.copy(player.position);
      player.group.position.y = explorationGroundWorldY(player.position.x, player.position.z);
    }
    player.attackFirstPerson = firstPersonActive();
    if (player.attackFirstPerson) {
      // The eye and muzzle share a ray, even for targets inside two metres.
      player.yaw = player.attackAimYaw = game.cameraYaw;
      player.attackAimPitch = firstPersonPitch();
      return;
    }
    aimRayOrigin.copy(camera.position);
    // Ray through the reticle's actual screen position (slightly above
    // center), not the camera axis.
    aimRayDir.set(0, RETICLE_NDC_Y, 0.5).unproject(camera).sub(aimRayOrigin).normalize();
    resolveReticleTarget(aimRayOrigin, aimRayDir, aimTargetVec);
    // Converge the shoulder view from chest height toward the reticle.
    const bob = horse?.mounted ? horse.motion?.bob || 0 : 0;
    aimTargetVec.sub(aimRayTmp.copy(player.group.position).setY(player.group.position.y + 1.5 - bob));
    const horizontal = Math.hypot(aimTargetVec.x, aimTargetVec.z);
    const camHorizontal = Math.hypot(aimRayDir.x, aimRayDir.z);
    const forwardAlignment = horizontal > 0.001 && camHorizontal > 0.001
      ? (aimTargetVec.x * aimRayDir.x + aimTargetVec.z * aimRayDir.z) / (horizontal * camHorizontal)
      : -1;
    if (aimTargetVec.lengthSq() < 4 || forwardAlignment < 0.1) {
      // Degenerate aim point (behind/inside the character): fall back to
      // muzzle-forward along the camera view direction.
      aimTargetVec.copy(aimRayDir);
    }
    player.yaw = Math.atan2(-aimTargetVec.x, -aimTargetVec.z);
    player.attackAimYaw = player.yaw;
    player.attackAimPitch = clamp(
      Math.atan2(aimTargetVec.y, Math.hypot(aimTargetVec.x, aimTargetVec.z)),
      AIM_PITCH_MIN, AIM_PITCH_MAX);
  }

  function yawFromDirection(direction) {
    return Math.atan2(-direction.x, -direction.z);
  }

  function horizontalDistanceSq(a, b) {
    const dx = a.x - b.x;
    const dz = a.z - b.z;
    return dx * dx + dz * dz;
  }

  function patrolTargetReached(enemy, radius) {
    return !enemy.patrolTarget || horizontalDistanceSq(enemy.position, enemy.patrolTarget) < radius * radius;
  }

  function actorYawEase(dt, settle = 0.0002) {
    return 1 - Math.pow(settle, dt);
  }

  function applyActorVisualYaw(group, targetYaw, dt, { snap = false, settle = 0.0002 } = {}) {
    if (!group) {
      return;
    }
    group.rotation.y = snap ? targetYaw : lerpAngle(group.rotation.y || 0, targetYaw || 0, actorYawEase(dt, settle));
  }

  function enemyVisualYawShouldSnap(enemy) {
    return enemy.entering
      || enemy.state === "attack"
      || enemy.state === "lunge"
      || enemy.state === "pulse"
      || enemy.state === "fire"
      || enemy.state === "draw"
      || enemy.state === "spit"
      || enemy.state === "hex";
  }

  function updateEnemyPose(enemy, dt) {
    applyActorVisualYaw(enemy.group, enemy.yaw || 0, dt, { snap: enemyVisualYawShouldSnap(enemy) });
    foeArt.pose(enemy, dt, enemy.exploration ? explorationGroundWorldY : null);
    const raised = crestRaised(enemy);
    if (raised || enemy.crest) {
      if (!enemy.crest) {
        enemy.crest = foeArt.crestGuard();
        enemy.group.add(enemy.crest);
      }
      const crest = enemy.crest;
      const scale = lerp(crest.scale.x, raised ? 1 : .001, 1 - Math.exp(-dt * 30));
      crest.scale.set(scale, .5 + scale * .5, 1);
      crest.visible = scale > .04;
    }
    updateEnemyGrips(enemy);
  }

  function updateEnemyHealthBillboard(enemy, covered = false) {
    if (enemy.healthRoot) {
      enemy.healthRoot.lookAt(camera.position);
      const followTime = enemy.followUp && enemy.followUp.id !== online.localId ? enemy.followUp.time : 0;
      foeArt.updateInlays(enemy, (enemy.allyHitUntil || 0) - clock.elapsedTime, followTime, covered);
    }
    if (enemy.hpFill) {
      enemy.hpFill.scale.x = clamp(enemy.health / enemy.maxHealth, 0, 1);
      enemy.hpFill.position.x = (enemy.type === "dragon" ? -0.505 : -0.41) * (1 - enemy.hpFill.scale.x);
    }
  }

  function updateEnemyHealthBillboards() {
    let contact = Infinity, stunRisk = false;
    const activityId = localPlayerInSharedActivity() ? activeCombatActivity()?.activityId : "";
    for (const enemy of game.enemies) {
      const distanceSq = horizontalDistanceSq(enemy.position, player.position);
      // This controls only the local view. The host still simulates enemies
      // near other players and replicates their complete combat state.
      const sameWorld = activityId ? enemy.activityId === activityId : !enemy.activityId;
      enemy.group.visible = !(game.exploration.sky?.air?.y>=cloudLine) && !enemy.dead && !(enemy.entryDelay > 0) && sameWorld
        && distanceSq < EXPLORATION_NPC_VISIBLE_DISTANCE_SQ;
      if (enemy.healthRoot) {
        enemy.healthRoot.visible = enemy.group.visible
          && distanceSq < EXPLORATION_ENEMY_DETAIL_DISTANCE_SQ && !wallBetween(enemy.position,player.position);
      }
      if (!enemy.dead && enemy.group.visible && enemy.healthRoot?.visible) {
        // At sword range the hero can hide the physical shield. Only show
        // the badge to players whose frontal strikes would be guarded.
        const covered = crestCovers(enemy, enemy.position.x - player.position.x,
          enemy.position.z - player.position.z, Math.sqrt(distanceSq));
        updateEnemyHealthBillboard(enemy, covered);
        // A close swing can be hidden behind the hero. Echo the earliest
        // real threat at the reticle, even if the attacker is off camera.
        const move = enemyMove(enemy);
        if (!move || move.ranged || enemy.stunned || enemy.attackHitDone) continue;
        if (move.arc !== Math.PI && enemy.targetId !== online.localId) continue;
        const remaining = enemy.attackDuration * STRIKE_AT[move.kind] - enemy.attackTimer;
        if (remaining > 0 && inStrikeZone(enemy, move, player.position)) {
          contact = Math.min(contact, remaining);
          if (move.stun && player.stunGrace < remaining) stunRisk = true;
        }
      }
    }
    dangerCue.hidden = !Number.isFinite(contact) || atBell();
    if (!dangerCue.hidden) {
      dangerCue.classList.toggle("stunning", stunRisk);
      dangerCue.classList.toggle("imminent", contact <= PARRY_WINDOW);
      dangerCue.style.setProperty("--gap", (Math.min(.85, contact) * 41).toFixed(1) + "px");
    }
  }

  const wallNormal = { x: 0, z: 0 };

  function resolveExplorationPosition(position, velocity, radius, wallsOnly = false, rise = 0) {
    if (!game.exploration.colliders.length) {
      return;
    }
    for (let pass = 0; pass < 2; pass += 1) {
      for (const collider of explorationCollidersNear(position.x, position.z, radius + 7.0)) {
        if (wallsOnly && collider.kind !== "delve") continue;
        if (collider.clearance && rise >= collider.clearance) continue;
        const minDistance = collider.radius + radius;
        const dx = position.x - collider.x;
        const dz = position.z - collider.z;
        const distanceSq = dx * dx + dz * dz;
        if (distanceSq >= minDistance * minDistance) {
          continue;
        }
        let nx, nz;
        if (collider.box) {
          const gap = wallDistance(collider, position.x, position.z, wallNormal);
          if (gap >= radius) continue;
          nx = wallNormal.x;
          nz = wallNormal.z;
          position.x += nx * (radius - gap);
          position.z += nz * (radius - gap);
        } else {
          const distance = Math.sqrt(distanceSq);
          nx = distance > 0.001 ? dx / distance : 1;
          nz = distance > 0.001 ? dz / distance : 0;
          position.x = collider.x + nx * minDistance;
          position.z = collider.z + nz * minDistance;
        }
        const inwardSpeed = velocity.x * nx + velocity.z * nz;
        if (inwardSpeed < 0) {
          velocity.x -= nx * inwardSpeed;
          velocity.z -= nz * inwardSpeed;
        }
      }
    }
  }

  function resolveExplorationColliders() {
    resolveExplorationPosition(player.position, player.velocity, isPlayerMounted() ? mountedCollisionRadius() : 0.62, false, player.jump?.rise);
  }

  function constrainExplorationPlayer() {
    const cave=currentCave();
    if (cave) return constrainCave(cave,player.position,.85);
    if (!game.exploration.sky?.air) {
      for (const lake of game.exploration.lakes) {
        const dx = player.position.x - lake.x;
        const dz = player.position.z - lake.z;
        const rx = lake.rx + 0.85;
        const rz = lake.rz + 0.85;
        const normalized = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (normalized < 1) {
          const angle = Math.atan2(dz / rz, dx / rx);
          player.position.x = lake.x + Math.cos(angle) * rx;
          player.position.z = lake.z + Math.sin(angle) * rz;
          player.velocity.multiplyScalar(0.35);
        }
      }
      resolveExplorationColliders();
    }
    // A buttress at the rim can push a rider outwards. Apply the travel
    // limit last so neither hero nor camera can slip behind the rock face.
    const local = explorationLocalPosition(player.position, tmpVec);
    const distance = Math.hypot(local.x, local.z);
    const maxRadius = game.exploration.radius;
    if (distance > maxRadius) {
      local.multiplyScalar(maxRadius / Math.max(0.001, distance));
      player.position.x = game.exploration.origin.x + local.x;
      player.position.z = game.exploration.origin.z + local.z;
    }
  }

  function constrainArenaPlayer() {
    const activity = activeCombatActivity() || game.exploration.arenaActivity;
    const centerX = activity.center?.x || 0;
    const centerZ = activity.center?.z || 0;
    const radius = Math.max(8, (activity.radius || arenaRadius) - 1.6);
    const dx = player.position.x - centerX;
    const dz = player.position.z - centerZ;
    const distance = Math.hypot(dx, dz);
    if (distance > radius) {
      const scale = radius / Math.max(0.001, distance);
      player.position.x = centerX + dx * scale;
      player.position.z = centerZ + dz * scale;
      player.velocity.multiplyScalar(0.35);
    }
  }

  function updatePlayer(dt) {
    const mounted = isPlayerMounted();
    if (player.jump && advanceJump(player,dt)) {
      const ground = player.group.position;
      playSfx(mounted ? "horse" : walkingSurface(ground), mounted ? 1.25 : .95);
      if (!quietMotion.checked) brush.burst(ground,0xe5c681,mounted ? 10 : 6,"step");
    }
    player.stunTime = Math.max(0, (player.stunTime || 0) - dt);
    player.stunGrace = Math.max(0, (player.stunGrace || 0) - dt);
    const canMove = game.state === "playing" && !player.stunTime;
    const inputX = canMove ? movementInputX() : 0;
    const inputZ = canMove ? movementInputZ() : 0;
    advanceTechnique(player, dt);
    player.attackCooldown = Math.max(0, player.attackCooldown - dt);
    const gale = hasSigil("wind");
    player.secondaryCooldown = Math.max(0, player.secondaryCooldown - dt * (gale ? 2 : 1));
    player.utilityCooldown = Math.max(0, player.utilityCooldown - dt);
    player.payoffCooldown = Math.max(0, player.payoffCooldown - dt);
    player.resolveTimer = Math.max(0, player.resolveTimer - dt);
    player.resolveFlourishTimer = Math.max(0, (player.resolveFlourishTimer || 0) - dt);
    player.partingPoseTimer = Math.max(0, (player.partingPoseTimer || 0) - dt);
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
    player.parryWindow = Math.max(0, player.parryWindow - dt);
    player.parryRecovery = Math.max(0, player.parryRecovery - dt * (gale ? 2 : 1));
    player.rollTimer = Math.max(0, player.rollTimer - dt);
    player.invulnTimer = Math.max(0, (player.invulnTimer || 0) - dt);
    if (player.character === "wizard" || player.character === "ranger" || player.character === "sentinel") {
      recoverResource(player, dt);
      player.potionCooldown = Math.max(0, player.potionCooldown - dt);
      player.blocking = false;
    } else {
      const guardHeld = player.blockHeld || keys.has("MouseSecondary") || keys.has("KeyK") ||
        keys.has("ShiftLeft") || keys.has("ShiftRight") || handheldInput?.state.secondaryHeld || padInput?.held("secondary");
      const wantsBlock = !mounted && !game.exploration?.horse?.vault && !player.stunTime && guardHeld;
      player.blocking = wantsBlock && player.guard > 2 && !player.attacking;
      if (player.blocking) player.yaw = game.cameraYaw;
      else player.parryWindow = 0;
      if (player.blocking && player.resolveTimer <= 0) {
        player.guard = Math.max(0, player.guard - dt * 8);
      } else if (player.resolveTimer > 0 || !(player.attacking && player.attackKind === "bash")) {
        // Warden's Resolve keeps guard regenerating even while blocking.
        player.guard = Math.min(player.maxGuard, player.guard + dt * player.guardRegen);
      }
    }
    updatePlayerHealthRegen(dt);

    tmpVec.set(0, 0, 0);
    if (inputX || inputZ) {
      const f = forwardFromYaw(game.cameraYaw, tmpVec2);
      const r = rightFromYaw(game.cameraYaw, movementRight);
      tmpVec.addScaledVector(f, -inputZ);
      tmpVec.addScaledVector(r, inputX);
      tmpVec.normalize();
      const baseSpeed = mounted
        ? mountedMoveSpeed() * (player.draw ? .86 : 1) * (barding[game.exploration.horse.armorId]?.speed || 1)
        : player.character === "wizard"
        ? (player.attacking ? 3.1 : 6.65)
        : player.character === "ranger"
        ? (player.attacking || player.draw ? 3.6 : 6.9)
        : player.character === "sentinel"
        ? (player.attacking ? 4.3 : 6.25)
        : (player.blocking ? 3.1 : player.attacking ? 3.8 : 5.8);
      const waterSpeed = game.mode === "exploration" && !game.exploration.sky?.air && !localPlayerInSharedActivity()
        ? crossingSpeed(player.position.x-game.exploration.origin.x,player.position.z-game.exploration.origin.z,
          mounted && game.exploration.horse.locomotion==="hover") : 1;
      const world=game.exploration;
      const bonus=!mounted && game.mode==="exploration" && !world.sky?.air && !localPlayerInSharedActivity() && world.roadBonus;
      const roadSpeed=bonus && overlapsRoad(player.position.x-world.origin.x,player.position.z-world.origin.z,.4)
        ? 1+bonus/100 : 1;
      const tailwind = world.windRun?.boost>0 ? (mounted ? 1.28 : 1.72) : 1;
      const speed = waterSpeed * roadSpeed * tailwind * (fieldBoon("hearth") ? 1.18 : 1) * (gale ? 1.25 : 1) * (mounted ? baseSpeed : baseSpeed * (player.kitMoveSpeedMul || 1)) * Math.min(1, Math.hypot(inputX, inputZ));
      player.velocity.x = lerp(player.velocity.x, tmpVec.x * speed, 1 - Math.pow(0.001, dt));
      player.velocity.z = lerp(player.velocity.z, tmpVec.z * speed, 1 - Math.pow(0.001, dt));
      // Strafing changes travel direction without turning a committed
      // strike, ranged cast or raised shield away from the target.
      if (!player.attacking && !player.draw && !player.blocking) player.yaw = yawFromDirection(tmpVec);
      player.walkTime += dt * speed * (mounted ? 0.4 : 1);
    } else {
      player.velocity.x = lerp(player.velocity.x, 0, 1 - Math.pow(0.0001, dt));
      player.velocity.z = lerp(player.velocity.z, 0, 1 - Math.pow(0.0001, dt));
    }

    if (!mounted && player.attacking && !player.stunTime) {
      const forward = forwardFromYaw(player.yaw, tmpVec2);
      player.velocity.addScaledVector(forward, dt * (player.character === "wizard" ? 2.0 : player.character === "ranger" ? 0.6 : player.character === "sentinel" ? 3.0 : 4.8));
    }

    const beforeX = player.position.x, beforeZ = player.position.z;
    player.position.addScaledVector(player.velocity, dt);
    if (localPlayerInSharedActivity()) {
      constrainArenaPlayer();
    } else if (game.mode === "exploration") {
      constrainExplorationPlayer();
      const {sky,horse,windRun}=game.exploration;
      if (sky && !currentCave()) {
        const control=canMove && !windRun && canUseHandheldControls();
        const rise=keys.has("Space") || handheldInput?.held("rise") || padInput.held("rise");
        const dive=!sky.air?.foot && (keys.has("ShiftLeft") || keys.has("ShiftRight") || handheldInput?.held("dive") || (sky.air && padInput.held("utility")));
        const fire=!sky.air?.foot && (keys.has("MousePrimary") || keys.has("KeyI") || keys.has("KeyJ") || handheldInput?.held("fire") || padInput.held("attack"));
        const flying = !!sky.air;
        const free = flying || !(player.attacking || player.draw || player.blocking || player.rollTimer > 0);
        sky.move(dt,horse,control && free ? Number(!!rise)-Number(!!dive) : 0,flying && control && fire,game.cameraYaw);
        if (!flying && sky.air) {
          releaseGuard();
          // The flight instruments replace ground and takeoff instructions.
          banner.classList.remove("visible");
          game.bannerTime = 0;
        }
        if (sky.air?.target && !sky.air.foot && (fire || sky.air.cooldown>.16)) {
          const {target,x,z}=sky.air;
          player.yaw=lerpAngle(player.yaw,Math.atan2(x-target.x,z-target.z),1-Math.exp(-20*dt));
        }
      }
    } else {
      const dist = Math.hypot(player.position.x, player.position.z);
      if (dist > arenaRadius - 1.6) {
        player.position.multiplyScalar((arenaRadius - 1.6) / dist);
      }
    }

    if (mounted) {
      const {horse, sky} = game.exploration;
      const ready = horse.run?.fill === 1;
      trackRun(horse,player.position,player.velocity,!sky?.air && !horse.vault && !player.stunTime);
      // Unlock touch controls on the same frame as the ready cue.
      if (ready !== (horse.run?.fill === 1)) hudUpdateIn = 0;
      if (!ready && horse.run?.fill === 1 && !combatCue.hidden) {
        playSfx("equip",.46);
        if (!quietMotion.checked && !nearView) brush.burst(player.group.position,charges[horse.mountId].color,8,"spark");
      }
    }
    if (player.draw) {
      if (!canUseHandheldControls() || !abilityReadyForUse(player.draw.kind === "arrow")) player.draw = null;
      else {
        player.yaw = game.cameraYaw;
        player.attackAimPitch = playerAimPitch();
        if (advanceDraw(player, dt, holdingBow(player.draw.kind), !!(inputX || inputZ))) releaseBow();
      }
    }
    if (player.attacking) {
      player.attackTimer += dt;
      const t = player.attackTimer / player.attackDuration;
      const swing = Math.sin(clamp(t, 0, 1) * Math.PI);

      if (player.character === "wizard") {
        updateWizardCastLight(player, player.attackKind, t, swing);
      }
      const hitFrame = t > contactBeat[player.attackKind] && (player.attackKind !== "slash" || t < .68);
      if (!player.attackHitDone && hitFrame) {
        player.attackHitDone = true;
        releaseAttack(localAttack(player.attackKind), player.position, player.yaw);
      }

      if (player.attackTimer >= player.attackDuration) {
        player.attacking = false;
        if (player.burstRing) {
          player.burstRing.visible = false;
        }
        if (player.castGlow) {
          player.castGlow.visible = false;
        }
      }
    } else if (player.character === "wizard") {
      player.castGlow.visible = false;
      player.burstRing.visible = false;
    }

    if (player.character === "knight") {
      if (player.resolveAura) {
        const resolveActive = player.resolveTimer > 0;
        player.resolveAura.visible = resolveActive;
        if (resolveActive) {
          const pulse = 1 + Math.sin(clock.elapsedTime * 5.2) * 0.07;
          player.resolveAura.scale.set(pulse, pulse, 1);
          player.resolveAura.material.opacity = (0.46 + Math.sin(clock.elapsedTime * 5.2) * 0.12)
            * Math.min(1, player.resolveTimer / 0.6);
        }
      }
    }

    const playerGroundY = (game.mode === "exploration" && !localPlayerInSharedActivity()
      ? game.exploration.sky?.air?.y ?? explorationGroundWorldY(player.position.x, player.position.z)
      : 0) + (player.jump?.rise || 0);
    if (mounted) {
      const horse = game.exploration.horse;
      // Aim from the waist while the saddle follows the travel heading.
      // Backing away keeps the mount facing the enemy.
      const speed = Math.hypot(player.velocity.x,player.velocity.z);
      let bearing = player.yaw;
      if (speed > 1 && !game.exploration.sky?.air) {
        bearing = yawFromDirection(player.velocity);
        if (Math.cos(bearing-player.yaw) < -.55) bearing += Math.PI;
      }
      horse.yaw = lerpAngle(horse.yaw,bearing,1-Math.exp(-16*dt));
      const seat = horse.seatHeight + (horse.hoverLift || 0) + (horse.motion?.bob || 0);
      player.group.position.set(player.position.x, playerGroundY + seat, player.position.z);
    } else {
      player.group.position.set(player.position.x, playerGroundY, player.position.z);
    }
    player.group.rotation.y = mounted ? game.exploration.horse.yaw : player.yaw;
    if (!mounted) poseRiderLegs(player, false, 0, 1 - Math.pow(.0001, dt));
    poseHero(player, dt, clock.elapsedTime, player.position.x - beforeX, player.position.z - beforeZ, mounted);
    if (mounted) updateMountedPlayerPose(dt);
    updateCharacterGrips(player);
    settleRoll(player);
    const hurt = Math.min(1, player.hurtTimer * 5);
    player.body.material.emissive = player.body.material.emissive || new THREE.Color(0x000000);
    player.body.material.emissive.setRGB(0.4 * hurt, 0.02 * hurt, 0.02 * hurt);

    player.hitFlash.visible = player.hurtTimer > 0;
    player.hitFlash.scale.setScalar(1.53 - .62 * hurt);
    player.hitFlash.material.opacity = .48 * hurt;
  }

  function updateWizardCastLight(actor, kind, t, swing) {
    const crown = kind === "stormcrown", frost = kind === "frostbind";
    const beat = contactBeat[kind] || .3;
    const charge = smoothstep(0, beat, t);
    const fade = 1 - smoothstep(beat + .09, 1, t);
    const glow = actor.castGlow;
    if (glow) {
      glow.visible = true;
      glow.material.color.setHex(frost ? 0xbfe9ff : 0xf4fdff);
      glow.rotation.set(t * 2.4, t * Math.PI, t * 1.8);
      // The off-hand light follows the solved palm in brush.hero. The
      // storm crown rises above the hat as both arms come up.
      if (crown) glow.position.set(0, 1.32 + charge * 1.78, -.14);
      glow.scale.setScalar(.36 + fade * charge * (crown ? 2.29 : frost ? 1.41 : 1.25) + .2 * swing);
      glow.material.opacity = (.24 + charge * .71) * fade;
    }
    const seal = actor.burstRing;
    if (!seal) return;
    seal.visible = crown || kind === "burst";
    if (!seal.visible) return;
    // The long rays reach the damage radius on the exact contact beat.
    const radius = crown ? combatTuningFor("wizard").stormcrownRadius : burstRadius;
    const extent = .54 + (radius - .54) * smoothstep(.055, beat, t);
    seal.scale.setScalar(extent / (.82 * 1.24));
    seal.rotation.z = .39 * (1 - charge);
    seal.material.opacity = (.36 + .45 * charge) * fade;
  }

  function updateMountedPlayerPose(dt, actor = player) {
    const mount = actor === player ? game.exploration.horse : actor.horse;
    poseRiderLegs(actor, true, 0, 1 - Math.exp(-14 * dt));
    const aim = actor === player ? player.yaw : actor.targetYaw;
    const angle = aim - actor.group.rotation.y;
    ridePosture(actor, mount, dt, Math.atan2(Math.sin(angle),Math.cos(angle)));
  }

  function jumpOrClimb() {
    const {horse,sky} = game.exploration;
    if (!canUseHandheldControls() || sky?.air || horse?.vault || (horse?.mounted && mounts[horse.mountId].airSpeed)) return;
    if (startJump(player, isPlayerMounted())) playSfx(horse?.mounted ? "horse" : walkingSurface(player.group.position), .58);
  }

  const bowButton = { arrow: "attack", pierce: "special", heartseeker: "payoff" };
  function holdingBow(kind) {
    if (handheldInput?.held(bowButton[kind]) || padInput.held(bowButton[kind])) return true;
    if (kind === "pierce") return keys.has("KeyQ") || keys.has("KeyJ") || keys.has("MouseMiddle");
    if (kind === "heartseeker") return keys.has("KeyC");
    return keys.has("MousePrimary") || keys.has("KeyI");
  }

  function releaseBow() {
    const { kind, power, time } = player.draw;
    player.draw = null;
    if (!abilityReadyForUse(kind === "arrow")) return;
    const tuning = combatTuningFor();
    player.shotPower = power;
    player.technique = kind === "arrow" ? commitPrimary(player, tuning) : "";
    if (kind !== "arrow") {
      const cost = kind === "pierce" ? tuning.pierceFocusCost : tuning.heartseekerFocusCost;
      if (player.mana < cost) { showBanner("Not enough focus"); return; }
      player.mana -= cost;
      if (kind === "heartseeker") player.payoffCooldown = tuning.heartseekerCooldown;
    }
    captureRangedAim();
    player.attacking = true;
    player.attackKind = kind;
    player.attackDuration = remoteDuration[kind];
    // The held pose has already played the windup. Snap on the contact beat.
    player.attackTimer = contactBeat[kind] * player.attackDuration;
    player.attackHitDone = false;
    player.attackCooldown = Math.max(.24, (kind === "arrow" ? .6 : kind === "pierce" ? 1.1 : .85) - time);
    playSfx(kind, .83 + .19 * power);
    commitAttack(kind);
  }

  function clearAttackInput() {
    player.secondaryBuffer = 0;
    player.queuedSkill = null;
    player.draw = null;
    keys.clear();
  }

  function startAttack() {
    const air=game.exploration?.sky?.air;
    if (air && !air.foot) return game.exploration.sky.trigger();
    if (player.stunTime > 0 || player.rollTimer > 0 || player.secondaryBuffer > 0 || player.queuedSkill) return;
    if (!abilityReadyForUse(true) || player.attacking || player.attackCooldown > 0 || player.blocking) {
      return;
    }
    if (player.character === "wizard") {
      if (!hasAbility("lightning")) {
        showAbilityLocked("lightning");
        return;
      }
      player.attackKind = "lightning";
      player.attackDuration = 0.46;
      player.attackCooldown = 0.7;
      playSfx("lightning", 0.95);
    } else if (player.character === "ranger") {
      if (!hasAbility("arrow")) {
        showAbilityLocked("arrow");
        return;
      }
      if (!beginDraw(player, "arrow")) return false;
      playSfx("bowDraw", .74);
      return true;
    } else if (player.character === "sentinel") {
      if (!hasAbility("thrust")) {
        showAbilityLocked("thrust");
        return;
      }
      // Thrust costs no vigor: the sentinel's bread-and-butter poke.
      player.yaw = game.cameraYaw;
      player.attackKind = "thrust";
      player.attackDuration = 0.44;
      player.attackCooldown = 0.6;
      playSfx("thrust", 0.95);
    } else {
      player.yaw = game.cameraYaw;
      player.attackKind = "slash";
      player.attackDuration = 0.42;
      player.attackCooldown = 0.54;
      playSfx("slash", 0.9);
    }
    player.attacking = true;
    player.attackTimer = 0;
    player.attackHitDone = false;
    if (player.attackKind === "lightning" || player.attackKind === "arrow") {
      captureRangedAim();
    }
    player.technique = commitPrimary(player, combatTuningFor());
    commitAttack(player.attackKind);
  }

  function startSecondaryAbility() {
    if (!abilityReadyForUse()) return;
    player.queuedSkill = null;
    // Buffer a defensive input during the short windup, then let it
    // cut the recovery of a basic attack. It never erases a contact.
    if (player.attacking && ["slash", "arrow", "lightning", "thrust"].includes(player.attackKind)) {
      if (!player.attackHitDone) {
        player.secondaryBuffer = .22;
        return;
      }
      // Failed dodges and casts must not cancel the movement and recovery cost.
      if (player.character === "knight" || player.character === "sentinel") player.attacking = false;
    }
    if (player.character === "knight") {
      if (!player.blockHeld && !player.blocking && !player.attacking && player.guard > 2) {
        player.yaw = game.cameraYaw;
        player.blocking = true;
        if (player.parryRecovery <= 0) {
          player.parryWindow = PARRY_WINDOW;
          player.parryRecovery = PARRY_RECOVERY;
        }
      }
      player.blockHeld = true;
      return;
    }
    if (player.character === "ranger") {
      if (!player.attacking || player.attackKind === "arrow") startRangerRoll();
      return;
    }
    if (player.character === "sentinel") {
      startSentinelShove();
      return;
    }
    if (player.secondaryCooldown > 0 || (player.attacking && player.attackKind !== "lightning")) return;
    if (!hasAbility("burst")) {
      showAbilityLocked("burst");
      return;
    }
    const cost = combatTuningFor().burstManaCost;
    if (player.mana < cost) {
      showBanner("Not enough magica");
      return;
    }
    player.mana -= cost;
    player.attacking = true;
    player.attackKind = "burst";
    player.attackTimer = 0;
    player.attackDuration = 0.58;
    player.attackHitDone = false;
    player.attackCooldown = Math.max(player.attackCooldown, 0.25);
    player.secondaryCooldown = 1.15;
    playSfx("burst", 1.05);
    commitAttack("burst");
  }

  function startKnightBash() {
    if (!abilityReadyForUse() || player.character !== "knight" || player.attacking || player.attackCooldown > 0) {
      return false;
    }
    if (!hasAbility("bash")) {
      showAbilityLocked("bash");
      return false;
    }
    const cost = combatTuningFor().bashGuardCost;
    if (player.guard < cost) {
      showBanner("Not enough guard");
      return false;
    }
    player.guard -= cost;
    player.blockHeld = false;
    player.blocking = false;
    player.attacking = true;
    player.yaw = game.cameraYaw;
    player.attackKind = "bash";
    player.attackTimer = 0;
    player.attackDuration = 0.5;
    player.attackCooldown = 0.72;
    player.attackHitDone = false;
    playSfx("bash", 1.05);
    commitAttack("bash");
    return true;
  }

  function releaseGuard() {
    player.blockHeld = false;
    if (player.character === "knight") {
      player.secondaryBuffer = 0;
      player.blocking = false;
      player.parryWindow = 0;
    }
  }

  function startRangerRoll() {
    if (player.jump?.rise || game.state !== "playing" || player.character !== "ranger" || player.secondaryCooldown > 0 || player.rollTimer > 0) {
      return false;
    }
    if (!hasAbility("roll")) {
      showAbilityLocked("roll");
      return false;
    }
    const cost = combatTuningFor().rollFocusCost;
    if (player.mana < cost) {
      showBanner("Not enough focus");
      return false;
    }
    player.mana -= cost;
    player.attacking = false;
    player.rollTimer = 0.38;
    player.draw = null;
    player.invulnTimer = DODGE_IFRAME_SECONDS;
    player.secondaryCooldown = 0.95;
    // Roll toward current input direction, falling back to facing.
    const inputX = movementInputX();
    const inputZ = movementInputZ();
    tmpVec.set(0, 0, 0);
    if (inputX || inputZ) {
      const f = forwardFromYaw(game.cameraYaw, tmpVec2);
      const r = rightFromYaw(game.cameraYaw, movementRight);
      tmpVec.addScaledVector(f, -inputZ);
      tmpVec.addScaledVector(r, inputX);
      tmpVec.normalize();
    } else {
      forwardFromYaw(player.yaw, tmpVec);
    }
    player.velocity.addScaledVector(tmpVec, 16.5);
    player.yaw = yawFromDirection(tmpVec);
    playSfx("roll", 1);
    sendOnlineAction("roll");
    return true;
  }

  function startRangerPierce() {
    if (!abilityReadyForUse() || player.character !== "ranger" || player.attacking || player.attackCooldown > 0) {
      return false;
    }
    if (!hasAbility("pierce")) {
      showAbilityLocked("pierce");
      return false;
    }
    const cost = combatTuningFor().pierceFocusCost;
    if (player.mana < cost) {
      showBanner("Not enough focus");
      return false;
    }
    if (!beginDraw(player, "pierce")) return false;
    playSfx("bowDraw", .74);
    return true;
  }

  function startSentinelShove() {
    if (!abilityReadyForUse() || player.character !== "sentinel" || player.attacking || player.secondaryCooldown > 0) {
      return false;
    }
    if (!hasAbility("shove")) {
      showAbilityLocked("shove");
      return false;
    }
    const tuning = combatTuningFor();
    if (player.mana < tuning.shoveVigorCost) {
      showBanner("Not enough vigor");
      return false;
    }
    player.mana -= tuning.shoveVigorCost;
    player.attacking = true;
    player.yaw = game.cameraYaw;
    player.attackKind = "shove";
    player.attackTimer = 0;
    player.attackDuration = 0.4;
    player.attackCooldown = 0.55;
    player.secondaryCooldown = 0.9;
    player.attackHitDone = false;
    playSfx("shove", 1.05);
    commitAttack("shove");
    return true;
  }

  function startSentinelMoulinet() {
    if (!abilityReadyForUse() || player.character !== "sentinel" || player.attacking || player.attackCooldown > 0) {
      return false;
    }
    if (!hasAbility("moulinet")) {
      showAbilityLocked("moulinet");
      return false;
    }
    const tuning = combatTuningFor();
    if (player.mana < tuning.moulinetVigorCost) {
      showBanner("Not enough vigor");
      return false;
    }
    player.mana -= tuning.moulinetVigorCost;
    player.attacking = true;
    player.yaw = game.cameraYaw;
    player.attackKind = "moulinet";
    player.attackTimer = 0;
    player.attackDuration = 0.62;
    player.attackCooldown = tuning.moulinetCooldown;
    player.attackHitDone = false;
    playSfx("moulinet", 1.05);
    commitAttack("moulinet");
    return true;
  }

  function abilityReadyForUse(primary = false) {
    const horse = game.exploration?.horse;
    if (horse?.mounted && (!primary || horse.vault || horse.run?.fill !== 1)) return false;
    const air=game.exploration?.sky?.air;
    return game.state === "playing" && questDialog.hidden && (!air || air.foot) && !(player.stunTime > 0);
  }

  // Utility slot (F): Warden's Resolve / Frostbind Bolt / Parting Shot.
  function startUtilityAbility() {
    if (!abilityReadyForUse() || player.utilityCooldown > 0) {
      return false;
    }
    const tuning = combatTuningFor();
    if (player.character === "knight") {
      if (!hasAbility("resolve")) {
        showAbilityLocked("resolve");
        return false;
      }
      player.resolveTimer = tuning.resolveDuration;
      player.resolveFlourishTimer = 0.45;
      player.utilityCooldown = tuning.resolveCooldown;
      spawnImpact(player.group.position, 0xffd889, 18, "boon");
      showBanner("Warden's Resolve", 1.6);
      playSfx("resolve", 1.15);
      sendOnlineAction("resolve");
      return true;
    }
    if (player.character === "wizard") {
      if (player.attacking) {
        return false;
      }
      if (!hasAbility("frostbind")) {
        showAbilityLocked("frostbind");
        return false;
      }
      if (player.mana < tuning.frostbindManaCost) {
        showBanner("Not enough magica");
        return false;
      }
      player.mana -= tuning.frostbindManaCost;
      player.utilityCooldown = tuning.frostbindCooldown;
      player.attacking = true;
      player.attackKind = "frostbind";
      player.attackTimer = 0;
      player.attackDuration = 0.5;
      player.attackCooldown = 0.6;
      player.attackHitDone = false;
      captureRangedAim();
      playSfx("frostbind", 0.8);
      commitAttack("frostbind");
      return true;
    }
    if (player.character === "ranger") {
      if (!hasAbility("parting")) {
        showAbilityLocked("parting");
        return false;
      }
      if (player.mana < tuning.partingFocusCost) {
        showBanner("Not enough focus");
        return false;
      }
      player.mana -= tuning.partingFocusCost;
      player.utilityCooldown = tuning.partingCooldown;
      player.yaw = game.cameraYaw;
      performPartingShot(tuning);
      return true;
    }
    if (player.character === "sentinel") {
      // Billhook Pull: the resolution (performSentinelHook), animation timing,
      // HUD slot, and remote "hook" action were already wired; this branch
      // supplies the missing local cast so F actually fires it.
      if (player.attacking) {
        return false;
      }
      if (!hasAbility("hook")) {
        showAbilityLocked("hook");
        return false;
      }
      if (player.mana < tuning.hookVigorCost) {
        showBanner("Not enough vigor");
        return false;
      }
      player.mana -= tuning.hookVigorCost;
      player.utilityCooldown = tuning.hookCooldown;
      player.attacking = true;
      player.yaw = game.cameraYaw;
      player.attackKind = "hook";
      player.attackTimer = 0;
      player.attackDuration = 0.55;
      player.attackCooldown = 0.7;
      player.attackHitDone = false;
      playSfx("hook", 1.05);
      commitAttack("hook");
      return true;
    }
    return false;
  }

  // Payoff slot (C): Sweeping Cut / Crown of Storms / Heartseeker.
  function startPayoffAbility() {
    if (!abilityReadyForUse() || player.payoffCooldown > 0 || player.attacking || player.attackCooldown > 0) {
      return false;
    }
    const tuning = combatTuningFor();
    if (player.character === "knight") {
      if (!hasAbility("sweep")) {
        showAbilityLocked("sweep");
        return false;
      }
      if (player.guard < tuning.sweepGuardCost) {
        showBanner("Not enough guard");
        return false;
      }
      player.guard -= tuning.sweepGuardCost;
      player.payoffCooldown = tuning.sweepCooldown;
      player.blockHeld = false;
      player.blocking = false;
      player.attacking = true;
      player.yaw = game.cameraYaw;
      player.attackKind = "sweep";
      player.attackTimer = 0;
      player.attackDuration = 0.62;
      player.attackCooldown = 0.7;
      player.attackHitDone = false;
      playSfx("sweep", 1.15);
      commitAttack("sweep");
      return true;
    }
    if (player.character === "wizard") {
      if (!hasAbility("stormcrown")) {
        showAbilityLocked("stormcrown");
        return false;
      }
      if (player.mana < tuning.stormcrownManaCost) {
        showBanner("Not enough magica");
        return false;
      }
      player.mana -= tuning.stormcrownManaCost;
      player.payoffCooldown = tuning.stormcrownCooldown;
      player.attacking = true;
      player.attackKind = "stormcrown";
      player.attackTimer = 0;
      player.attackDuration = 0.62;
      player.attackCooldown = 0.7;
      player.attackHitDone = false;
      playSfx("stormcrown", 1.2);
      commitAttack("stormcrown");
      return true;
    }
    if (player.character === "ranger") {
      if (!hasAbility("heartseeker")) {
        showAbilityLocked("heartseeker");
        return false;
      }
      if (player.mana < tuning.heartseekerFocusCost) {
        showBanner("Not enough focus");
        return false;
      }
      if (!beginDraw(player, "heartseeker")) return false;
      playSfx("bowDraw", .74);
      return true;
    }
    if (player.character === "sentinel") {
      if (!hasAbility("skewer")) {
        showAbilityLocked("skewer");
        return false;
      }
      if (player.mana < tuning.skewerVigorCost) {
        showBanner("Not enough vigor");
        return false;
      }
      player.mana -= tuning.skewerVigorCost;
      player.payoffCooldown = tuning.skewerCooldown;
      player.attacking = true;
      player.yaw = game.cameraYaw;
      player.attackKind = "skewer";
      player.attackTimer = 0;
      player.attackDuration = 0.66;
      player.attackCooldown = 0.85;
      player.attackHitDone = false;
      // Charge: a short burst of forward momentum carries the lunge.
      const forward = forwardFromYaw(player.yaw, tmpVec);
      player.velocity.addScaledVector(forward, 11.5);
      playSfx("skewer", 1.1);
      commitAttack("skewer");
      return true;
    }
    return false;
  }

  function localAttack(action, tuning = combatTuningFor()) {
    return {
      action, tuning, technique: techniqueFor(action, player.technique, player.shotPower),
      ride: action === "parting" ? null : player.ride,
      shotPower: shotPower(action, player),
      sourceId: online.localId, yaw: player.attackAimYaw ?? player.yaw,
      pitch: player.attackAimPitch ?? playerAimPitch(),
      firstPerson: player.attackFirstPerson
    };
  }

  function performPartingShot(tuning) {
    const forward = forwardFromYaw(player.yaw, new THREE.Vector3());
    releaseAttack(localAttack("parting", tuning), player.position, player.yaw);
    spawnImpact(player.group.position, 0xd6c08a, 8, "evade");
    player.velocity.addScaledVector(forward, -10);
    player.rollTimer = Math.max(player.rollTimer, 0.3);
    player.invulnTimer = Math.max(player.invulnTimer || 0, DODGE_IFRAME_SECONDS);
    player.partingPoseTimer = 0.3;
    player.queuedSkill = null;
    player.draw = null;
    playSfx("parting", 1.05);
    sendOnlineAction("parting");
  }

  // Local and guest attacks reach the same resolver on the contact beat.
  // Direct hits use horizontal range. Projectiles keep their aim and owner.
  function releaseAttack(attack, origin, yaw) {
    const { action, tuning, technique, sourceId } = attack;
    const deck=sourceId===online.localId && game.exploration?.sky?.combat;
    const base = sweepProfile(action, tuning, technique);
    const profile = attack.ride ? mountedSweep(base, action) : base;
    if (!profile) {
      launchShot(attack, origin);
      return;
    }
    const forward = forwardFromYaw(yaw, new THREE.Vector3());
    const targets = [];
    const authoritative = canSimulateSharedWorld();
    if (authoritative || sourceId === online.localId) {
      for (const enemy of deck?.targets ?? game.enemies) {
        if (enemy.dead || !enemyMatchesActiveCombat(enemy)) continue;
        const dx = enemy.position.x - origin.x, dz = enemy.position.z - origin.z;
        let distance = Math.hypot(dx, dz);
        const passing = !!attack.ride;
        if (distance > profile.reach + enemy.radius + (passing ? 4.5 : 0) || (!deck && wallBetween(origin,enemy.position))) continue;
        const direction = new THREE.Vector3(dx, 0, dz);
        if (distance < .001) direction.copy(forward);
        else direction.multiplyScalar(1 / distance);
        if (!inSweep(profile, distance, forward.dot(direction), enemy.radius)) {
          if (!passing) continue;
          const catchPoint = passContact(attack.ride, origin, enemy.position, forward, profile, enemy.radius);
          if (!catchPoint || wallBetween(catchPoint,enemy.position)) continue;
          distance = catchPoint.distance;
          direction.set(enemy.position.x-catchPoint.x,0,enemy.position.z-catchPoint.z).normalize();
        }
        if (profile.nearest && targets.length) {
          if (targets[0].distance <= distance) continue;
          targets.pop();
        }
        targets.push({ enemy, direction, distance });
      }
      if (!deck && online.role === "host" && online.combatRules[0] !== "coop") {
        const height = explorationGroundWorldY(origin.x, origin.z);
        for (const hero of roomCombatTargets(sourceId)) {
          if (Math.abs(combatTargetGroundY(hero) - height) > 1.5 || wallBetween(origin, hero.position)) continue;
          const direction = hero.position.clone().sub(origin);
          direction.y = 0;
          const distance = direction.length();
          if (distance < .001) direction.copy(forward);
          else direction.multiplyScalar(1 / distance);
          if (!inSweep(profile, distance, forward.dot(direction), .55)) continue;
          if (profile.nearest && targets.length) {
            if (targets[0].distance <= distance) continue;
            targets.pop();
          }
          targets.push({ hero, direction, distance });
        }
      }
      for (const { enemy, hero, direction, distance } of targets) {
        if (hero) {
          applyRoomCombatContact(hero, attack, rollDamage(action, tuning), direction, profile.push, profile.stun || 0);
          continue;
        }
        if (deck) {
          deck.strike(enemy,attack,distance,rollDamage(action,tuning),direction,profile.push,profile.stun);
          continue;
        }
        if (!authoritative) {
          // A small glint at local contact. HP, hit markers and refunds
          // still wait for the host's verdict.
          brush.burst(enemy.group.position.clone().addScaledVector(up, .85), 0xffdd9a, 4, "spark");
          continue;
        }
        damageEnemy(enemy, rollDamage(action, tuning), direction, profile.stun || 0,
          sourceId, attack, distance, profile.push);
        if (profile.nearest && !attack.ride) spawnImpact(enemy.group.position, 0xd8b06a, 14);
      }
    }
    if (action === "burst" || action === "stormcrown") {
      const centre = origin.clone();
      centre.y = deck ? deck.floor : activeCombatActivity() ? 0 : explorationGroundWorldY(centre.x, centre.z);
      spawnImpact(centre, targets.length ? 0x7ae8ff : 0xbff8ff, targets.length ? 26 : 16);
      if (action === "stormcrown") {
        centre.y += 3.1;
        spawnImpact(centre, 0xbfe2ff, 12);
      }
    }
  }

  function createLightningProjectile(source, velocity, options = {}) {
    const group = new THREE.Group();
    group.position.copy(source);
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(.225), materials.lightning.clone());
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(.14), materials.lightningCore.clone());
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(.29, .021, 4, 8), materials.lightning.clone());
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(.25, .019, 4, 4), materials.lightningCore.clone());
    ringA.rotation.x = Math.PI / 2;
    ringB.rotation.y = Math.PI / 2;
    const glow = new THREE.PointLight(0x7ae8ff, 2.4, 10, 1.7);
    group.add(shell, core, ringA, ringB, glow);
    scene.add(group);
    return {
      netId: options.netId || nextNetworkId("projectile"),
      type: "lightning",
      group,
      ownedGeometries: [shell.geometry, core.geometry, ringA.geometry, ringB.geometry],
      ownedMaterials: [shell.material, core.material, ringA.material, ringB.material],
      shell,
      core,
      ringA,
      ringB,
      velocity,
      speed: 12.8,
      turnRate: options.turnRate ?? 0.85,
      life: options.life || 2.45,
      damage: options.damage ?? (31 + Math.floor(Math.random() * 6)),
      stun: options.stun ?? 0.36,
      radius: 0.56,
      visualOnly: !!options.visualOnly
    };
  }

  function createArrowProjectile(source, velocity, options = {}) {
    const group = new THREE.Group();
    group.position.copy(source);
    const flaming = !!options.flaming;
    const shaft = makeCylinder(0.022, 0.022, 0.78, 6, materials.wood, 0, 0, 0);
    shaft.rotation.x = Math.PI / 2;
    // Apex toward -Z (direction of travel): cylinder +Y maps to -Z with Rx(-90deg).
    const head = makeCylinder(0.0, 0.045, 0.14, 6, materials.steel.clone(), 0, 0, -0.45);
    const ownedMaterials = [head.material];
    head.rotation.x = -Math.PI / 2;
    const fletch = makeBox(0.012, 0.09, 0.14, materials.cloth, 0, 0, 0.34);
    group.add(shaft, head, fletch);
    const flameParts = [];
    if (flaming) {
      const flameMaterial = materials.fire.clone();
      flameMaterial.transparent = true;
      flameMaterial.opacity = 0.82;
      flameMaterial.depthWrite = false;
      const coreMaterial = materials.fireCore.clone();
      coreMaterial.transparent = true;
      coreMaterial.opacity = 0.92;
      coreMaterial.depthWrite = false;
      const flame = makeCylinder(0.0, 0.075, 0.28, 8, flameMaterial, 0, 0, -0.55);
      flame.rotation.x = -Math.PI / 2;
      const core = makeCylinder(0.0, 0.032, 0.18, 8, coreMaterial, 0, 0, -0.59);
      core.rotation.x = -Math.PI / 2;
      const ember = makeSphere(0.035, coreMaterial.clone(), 0, 0, -0.22);
      ownedMaterials.push(flameMaterial, coreMaterial, ember.material);
      group.add(flame, core, ember);
      flameParts.push(flame, core, ember);
    }
    // Yaw then local pitch so the shaft tilts along an elevated trajectory.
    group.rotation.order = "YXZ";
    group.rotation.y = Math.atan2(-velocity.x, -velocity.z);
    group.rotation.x = Math.atan2(velocity.y, Math.hypot(velocity.x, velocity.z));
    scene.add(group);
    return {
      netId: options.netId || nextNetworkId("projectile"),
      type: "arrow",
      group,
      ownedGeometries: [],
      ownedMaterials,
      shell: null,
      core: null,
      ringA: null,
      ringB: null,
      velocity,
      speed: velocity.length(),
      turnRate: 0,
      life: options.life || 1.5,
      damage: options.damage ?? 28,
      stun: options.stun ?? 0.22,
      radius: 0.42,
      pierce: !!options.pierce,
      hitIds: options.pierce ? new Set() : null,
      flaming,
      flameParts,
      impactColor: options.impactColor || (flaming ? 0xff7b2e : null),
      impactCount: options.impactCount ?? (flaming ? 14 : 16),
      expireImpactCount: options.expireImpactCount ?? (flaming ? 6 : null),
      impactSfx: options.impactSfx || (flaming ? "flamingArrowImpact" : ""),
      visualOnly: !!options.visualOnly
    };
  }

  function launchShot(attack, origin) {
    const { action, tuning, yaw, pitch, technique } = attack;
    const deck=attack.sourceId===online.localId && game.exploration?.sky?.combat;
    const frost = action === "frostbind";
    const spell = frost || action === "lightning";
    const pierce = action === "pierce";
    const heavy = action === "heartseeker";
    const direction = aimDirectionFromYawPitch(yaw, pitch, new THREE.Vector3());
    const source = new THREE.Vector3();
    if (attack.ride) {
      // Both views launch along the sight line from a stable seat. A side
      // offset at this height would miss close targets on steep downshots.
      source.copy(direction).multiplyScalar(spell ? .72 : .62);
      source.y += attack.ride.height + (attack.firstPerson ? EYE_HEIGHT : 1.5);
    } else if (attack.firstPerson) {
      source.copy(direction).multiplyScalar(spell ? .72 : .62);
      source.y += EYE_HEIGHT;
    } else {
      if (spell) source.set(.55, 1.55, -.72);
      else source.set(.32, 1.5, -.62);
      source.applyAxisAngle(up, yaw);
    }
    const shooter = attack.sourceId === online.localId ? player : online.remotePlayers.get(attack.sourceId);
    source.y += shooter?.jump?.rise || 0;
    source.x += origin.x;
    source.z += origin.z;
    if (!deck && wallBetween(origin,source)) return;
    if (deck) source.y+=deck.floor;
    else if (!activeCombatActivity()) source.y += explorationGroundWorldY(origin.x, origin.z);
    const speed = frost ? 22 : spell ? 12.8 : tuning.arrowSpeed * (heavy ? 1.23 : pierce ? 1.15 : 1)
      * (.85 + .15 * (attack.shotPower ?? 1));
    const velocity = direction.multiplyScalar(speed);
    const options = {
      // Use the midpoint so a shorter draw cannot out-roll a longer one.
      damage: rollDamage(action, tuning, attack.shotPower === undefined ? Math.random : () => .5),
      stun: frost ? tuning.frostbindStun : heavy ? .8 : 0,
      visualOnly: !deck && !canSimulateSharedWorld()
    };
    let shot;
    if (spell) {
      shot = createLightningProjectile(source, velocity, {
        ...options, life: frost ? 1.6 : tuning.lightningLife, turnRate: frost || technique === "spent" ? 0 : tuning.lightningTurnRate
      });
      if (frost) {
        shot.pierce = true;
        shot.hitIds = new Set();
        shot.shell.material.copy(materials.wisp);
        shot.core.material.copy(materials.wispCore);
      }
    } else {
      shot = createArrowProjectile(source, velocity, {
        ...options, pierce, flaming: pierce, life: heavy ? 1.9 : pierce ? 1.7 : tuning.arrowLife
      });
      if (technique === "draw") {
        shot.ownedMaterials[0].emissive.setHex(0xffb834);
        shot.impactColor = 0xffcc55;
      }
    }
    if (attack.ride?.charged) {
      shot.impactColor = charges[attack.ride.id].color;
      if (spell) shot.ringA.material.color.setHex(shot.impactColor);
      else shot.ownedMaterials[0].emissive.setHex(shot.impactColor);
    } else if (technique === "spent") shot.group.scale.setScalar(.72);
    else if (tuning.kit && !frost && !pierce) {
      const hue = kitColors[tuning.kit.affix];
      shot.impactColor = hue;
      if (spell) {
        shot.shell.material.color.setHex(hue);
        shot.ringA.material.color.setHex(hue);
      } else shot.ownedMaterials[0].emissive.setHex(hue);
    }
    shot.attack = { ...attack, launch: { x: origin.x, z: origin.z } };
    if (deck) shot.deck=deck;
    shot.roomCombat = !deck && online.role === "host" && online.combatRules[0] !== "coop"
      && !!roomCombatant(attack.sourceId);
    shot.pvpRound = online.pvpBoard?.round;
    game.playerProjectiles.push(tagActiveCombatActor(shot));
  }

  function getEnemyAimPosition(enemy, out) {
    if (enemy.type === "dragon") {
      return out.copy(enemy.group.position);
    }
    // Anchor aim height to the rendered base (terrain in exploration, 0 in the
    // arena) so elevated enemies are targeted at their actual body, not at a
    // fixed world height tuned for flat ground.
    const baseY = enemy.group.position.y;
    if (enemy.beast) return out.set(enemy.position.x,baseY+enemy.height*.54,enemy.position.z);
    if (enemy.type === "wisp") {
      return out.set(enemy.position.x, baseY + 1.05, enemy.position.z);
    }
    if (enemy.type === "sandViper" || enemy.type === "sunScorpion") {
      return out.set(enemy.position.x, baseY + 0.65, enemy.position.z);
    }
    return out.set(enemy.position.x, baseY + 1.08, enemy.position.z);
  }

  function enemyBodyHeight(enemy) {
    if (enemy.beast) return enemy.height;
    const scale = enemy.scale || 1;
    if (enemy.type === "sandViper") {
      return 1.1 * scale;
    }
    if (enemy.type === "spider" || enemy.type === "sunScorpion") {
      return 1.3 * scale;
    }
    if (enemy.type === "wisp") {
      return 1.75 * scale;
    }
    return 2.2 * scale;
  }

  // Swept hit test: the projectile's travel segment this frame is tested against
  // the enemy's actual body volume (a terrain-anchored vertical cylinder, or a
  // sphere around the dragon's hovering body). This makes elevated shots connect
  // and prevents fast arrows from tunneling past a target between frames.
  function projectileSegmentHitsEnemy(projectile, enemy, fromX, fromY, fromZ) {
    const to = projectile.group.position;
    const hitRadius = enemy.radius + projectile.radius;
    if (enemy.type === "dragon") {
      const center = enemy.group.position;
      const dx = to.x - fromX;
      const dy = to.y - fromY;
      const dz = to.z - fromZ;
      const lengthSq = dx * dx + dy * dy + dz * dz;
      const t = lengthSq < 0.000001
        ? 0
        : clamp(((center.x - fromX) * dx + (center.y - fromY) * dy + (center.z - fromZ) * dz) / lengthSq, 0, 1);
      const cx = fromX + dx * t - center.x;
      const cy = fromY + dy * t - center.y;
      const cz = fromZ + dz * t - center.z;
      return cx * cx + cy * cy + cz * cz <= hitRadius * hitRadius;
    }
    const baseY = enemy.group.position.y;
    return cylinderContact(fromX, fromY, fromZ, to, enemy.position.x, enemy.position.z, hitRadius,
      baseY - projectile.radius, baseY + enemyBodyHeight(enemy) + projectile.radius) !== null;
  }

  function hitRoomCombatWithShot(shot, fromX, fromY, fromZ) {
    const hits = [];
    const { attack, radius, hitIds } = shot;
    for (const hero of roomCombatTargets(attack.sourceId)) {
      if (hitIds?.has(hero.id)) continue;
      const y = combatTargetGroundY(hero) + hero.rise;
      const time = cylinderContact(fromX, fromY, fromZ, shot.group.position, hero.position.x, hero.position.z,
        radius + .55, y - radius, y + 1.85 + radius);
      if (time !== null) hits.push({ hero, time });
    }
    hits.sort((a, b) => a.time - b.time);
    for (const { hero } of hits) {
      const direction = shot.velocity.clone().setY(0).normalize();
      applyRoomCombatContact(hero, attack, shot.damage, direction, 1, shot.stun || 0);
      if (!shot.pierce) return true;
      hitIds.add(hero.id);
    }
    return false;
  }

  function findLightningTarget(projectile) {
    let best = null;
    let bestScore = Infinity;
    const currentDirection = projectile.velocity.clone().normalize();
    for (const enemy of projectile.deck?.targets ?? game.enemies) {
      if (enemy.dead || !enemyMatchesActiveCombat(enemy)) {
        continue;
      }
      const targetPosition = getEnemyAimPosition(enemy, new THREE.Vector3());
      const toTarget = targetPosition.clone().sub(projectile.group.position);
      const distance = toTarget.length();
      if (distance > 8.5 || distance < 0.001 || (!projectile.deck && wallBetween(projectile.group.position,enemy.position))) {
        continue;
      }
      const aim = currentDirection.dot(toTarget.clone().normalize());
      if (aim < 0.78) {
        continue;
      }
      const score = distance - aim * 3.0;
      if (score < bestScore) {
        bestScore = score;
        best = targetPosition;
      }
    }
    return best;
  }

  function updatePlayerProjectiles(dt) {
    for (let i = game.playerProjectiles.length - 1; i >= 0; i -= 1) {
      const projectile = game.playerProjectiles[i];
      const deck=projectile.deck;
      if (deck && deck!==game.exploration.sky?.combat) {
        // Remounting ends this landing. No arrows carry over to a new one.
        removeProjectile(projectile);
        game.playerProjectiles.splice(i,1);
        continue;
      }
      projectile.life -= dt;

      const target = projectile.turnRate <= 0 ? null : findLightningTarget(projectile);
      if (target) {
        const desired = target.sub(projectile.group.position);
        if (desired.lengthSq() > 0.0001) {
          desired.normalize();
          const current = projectile.velocity.clone().normalize();
          current.lerp(desired, clamp(projectile.turnRate * dt, 0, 0.035)).normalize();
          projectile.velocity.copy(current).multiplyScalar(projectile.speed);
        }
      }

      const fromX = projectile.group.position.x;
      const fromY = projectile.group.position.y;
      const fromZ = projectile.group.position.z;
      projectile.group.position.addScaledVector(projectile.velocity, dt);
      if (!deck && wallBetween({x:fromX,z:fromZ},projectile.group.position)) {
        brush.burst(projectile.group.position,0xffe4af,4,"spark");
        removeProjectile(projectile);
        game.playerProjectiles.splice(i,1);
        continue;
      }
      if (projectile.shell) {
        projectile.shell.rotation.y += dt * 9.0;
        projectile.shell.rotation.x += dt * 7.4;
        projectile.ringA.rotation.z += dt * 8.5;
        projectile.ringB.rotation.x -= dt * 7.2;
        const pulse = 1 + Math.sin(clock.elapsedTime * 16 + i) * .12;
        projectile.ringA.scale.setScalar(pulse);
        projectile.ringB.scale.setScalar(2 - pulse);
        projectile.core.scale.setScalar(1.08 + Math.sin(clock.elapsedTime * 28 + i) * 0.18);
        projectile.shell.scale.setScalar(pulse);
      }
      if (projectile.flaming && projectile.flameParts) {
        const flicker = 1 + Math.sin(clock.elapsedTime * 34 + i * 1.7) * 0.18;
        projectile.flameParts.forEach((part, index) => {
          const base = index === 1 ? 0.82 : index === 2 ? 0.68 : 1.0;
          part.scale.setScalar(base * flicker);
          if (part.material && part.material.opacity != null) {
            part.material.opacity = index === 2 ? 0.55 + (flicker - 1) * 0.8 : 0.78 + (flicker - 1) * 0.7;
          }
        });
      }
      const impactColor = projectile.impactColor || (projectile.type === "arrow" ? 0xd6c08a : 0x7ae8ff);

      let consumed = false;
      // Even cosmetic shots stop at the visible body instead of
      // passing through until the host's impact message catches up.
      if (deck || projectile.visualOnly || canSimulateSharedWorld()) {
        for (const enemy of deck?.targets ?? game.enemies) {
          if (enemy.dead || !enemyMatchesActiveCombat(enemy)) {
            continue;
          }
          if (projectile.hitIds && projectile.hitIds.has(enemy)) {
            continue;
          }
          if (!projectileSegmentHitsEnemy(projectile, enemy, fromX, fromY, fromZ)) {
            continue;
          }
          if (projectile.visualOnly) {
            brush.burst(projectile.group.position, impactColor, 5, "spark");
          } else {
            const hitDirection = projectile.velocity.clone();
            hitDirection.y = 0;
            if (hitDirection.lengthSq() > 0.0001) {
              hitDirection.normalize();
            } else {
              hitDirection.copy(forwardFromYaw(player.yaw, hitDirection));
            }
            const attack = projectile.attack;
            const distance = Math.sqrt(horizontalDistanceSq(attack.launch, enemy.position));
            if (deck) {
              deck.strike(enemy,attack,distance,projectile.damage,hitDirection,projectile.stun ? 3 : .6,projectile.stun);
            } else {
              damageEnemy(enemy, projectile.damage, hitDirection, projectile.stun, attack.sourceId, attack, distance, projectile.stun ? 3 : .6);
              if (projectile.flaming && !enemy.dead) igniteEnemyBurn(enemy, attack.tuning, attack.sourceId);
            }
            spawnImpact(projectile.group.position, impactColor, projectile.impactCount ?? 16, "hit");
            if (projectile.impactSfx) {
              playPositionalSfx(projectile.impactSfx, projectile.group.position, 0.62, 34);
            }
          }
          if (projectile.pierce) {
            projectile.hitIds.add(enemy);
            continue;
          }
          removeProjectile(projectile);
          game.playerProjectiles.splice(i, 1);
          consumed = true;
          break;
        }
      }

      if (consumed) continue;
      if (projectile.roomCombat && projectile.pvpRound === online.pvpBoard?.round
          && hitRoomCombatWithShot(projectile, fromX, fromY, fromZ)) {
        removeProjectile(projectile);
        game.playerProjectiles.splice(i, 1);
        continue;
      }

      // Even level shots can meet a rising cave floor. Keep the cheaper
      // downward-only terrain check elsewhere.
      let groundHit = false;
      const cave=game.mode==="exploration" && caveAt(game.exploration,projectile.group.position);
      if (deck) groundHit=projectile.group.position.y<=deck.floor+.06;
      else if (cave || projectile.velocity.y < -0.01) {
        const groundY = game.mode === "exploration" && !localPlayerInSharedActivity()
          ? explorationGroundWorldY(projectile.group.position.x, projectile.group.position.z)
          : 0;
        groundHit = projectile.group.position.y <= groundY + 0.06;
      }

      const dist = game.mode === "exploration"
        ? projectile.group.position.distanceTo(game.exploration.origin)
        : Math.hypot(projectile.group.position.x, projectile.group.position.z);
      const maxProjectileDistance = game.mode === "exploration" ? game.exploration.radius + 28 : arenaRadius + 14;
      if (groundHit || projectile.life <= 0 || (dist > maxProjectileDistance && !cave)) {
        spawnImpact(projectile.group.position, impactColor, projectile.expireImpactCount ?? (projectile.type === "arrow" ? 6 : 10), "hit");
        if (groundHit && projectile.type === "arrow") {
          playPositionalSfx(projectile.impactSfx || "arrowImpact", projectile.group.position, .53, 30);
        }
        removeProjectile(projectile);
        game.playerProjectiles.splice(i, 1);
      }
    }
  }

  // Flaming Arrow ember burn. Set on the host/solo sim only (projectile hits
  // and the remote "pierce" action both resolve there), ticked from the enemy
  // update loops, applied through damageEnemy so death/rewards/replication
  // stay on the existing authoritative path. Burns refresh, never stack.
  const burnTickDirection = new THREE.Vector3();
  function igniteEnemyBurn(enemy, tuning, sourceId = online.localId) {
    enemy.burnTicksLeft = tuning.pierceBurnTicks;
    enemy.burnTickDamage = tuning.pierceBurnTickDamage;
    enemy.burnTickInterval = tuning.pierceBurnTickInterval;
    enemy.burnTickIn = tuning.pierceBurnTickInterval;
    enemy.burnSourceId = sourceId;
  }

  function updateEnemyBurn(enemy, dt) {
    if (!enemy.burnTicksLeft || enemy.dead) {
      return;
    }
    enemy.burnTickIn -= dt;
    if (enemy.burnTickIn > 0) {
      return;
    }
    enemy.burnTicksLeft -= 1;
    enemy.burnTickIn = enemy.burnTickInterval || 0.8;
    spawnImpact(enemy.position, 0xff7b2e, 5);
    damageEnemy(enemy, enemy.burnTickDamage || 0, burnTickDirection.set(0, 0, 0), 0, enemy.burnSourceId || online.localId);
  }

  // Only a host can open or claim a follow-up. Keep the live actor on the
  // host so reconnecting with the same peer ID cannot collect an old bonus.
  function resolveFollowUp(enemy, attack, reward, sourceId, interrupted) {
    if (online.role !== "host" || !online.connected || !online.remotePlayers.size
        || !reward.damage || reward.guarded || attack.technique === "spent" || attack.followed) return;
    if (!enemy.followUp && !reward.precise && !interrupted) return;
    const nearby = combatTargets().filter(t => horizontalDistanceSq(t.position, enemy.position) <= 80 * 80);
    if (nearby.length < 2 || !nearby.some(t => t.id === sourceId)) return;
    const actor = id => id === online.localId ? player : online.remotePlayers.get(id);
    const setup = enemy.followUp;
    if (setup) {
      if (setup.id === sourceId) return; // The opener cannot spend or extend the window.
      enemy.followUp = null;
      if (actor(setup.id) === setup.actor && nearby.some(t => t.id === setup.id)) {
        reward.partner = setup.id;
        attack.followed = true; // One refund per swing, including a cleave or piercing shot.
        return;
      }
    }
    if (enemy.health > 0 && (reward.precise || interrupted)) {
      enemy.followUp = { id: sourceId, actor: actor(sourceId), time: FOLLOW_TIME };
    }
  }

  function rewardStrike(kill, reward, sourceId) {
    const ownHit = sourceId === online.localId;
    if (ownHit) {
      confirmHit(kill);
      if (!reward) return;
      if (reward.mana) player.mana = Math.min(player.maxMana, player.mana + reward.mana);
      if (reward.guard) player.guard = Math.min(player.maxGuard, player.guard + reward.guard);
      if (reward.heal && player.health > 0) {
        const amount = Math.min(player.maxHealth - player.health, reward.heal);
        player.health += amount;
        if (amount > 0) reward.label = "Dawn +" + Math.ceil(amount) + " HP";
      }
    }
    // The same host impact reaches both participants. A snapshot only
    // restores the visual opportunity and can never grant a resource.
    if (reward?.partner && (ownHit || reward.partner === online.localId) && player.health > 0) {
      const name = { knight: "Guard", ranger: "Focus", sentinel: "Vigor", wizard: "Magica" }[player.character];
      const key = player.character === "knight" ? "guard" : "mana";
      const max = key === "guard" ? player.maxGuard : player.maxMana;
      player[key] = Math.min(max, player[key] + FOLLOW_GAIN);
      showDefense("Teamwork · " + (player[key] === max ? name + " full" : "+" + FOLLOW_GAIN + " " + name));
    } else if (ownHit && reward?.label) {
      showDefense(reward.label + "  ·  " + reward.damage);
    }
  }

  function showStrikeCue(impactPosition, reward) {
    if (reward?.charge && Object.hasOwn(charges,reward.charge)) {
      brush.burst(impactPosition, charges[reward.charge].color, 18, "parry");
      if (!reward.affix && !reward.partner) return;
    }
    if (reward?.affix) {
      const link = reward.link;
      kitEffects.strike(reward.affix, impactPosition, link ? new THREE.Vector3(link.x,link.y,link.z) : null, quietMotion.checked);
      if (!reward.partner) return;
    }
    if (reward?.partner) {
      brush.burst(impactPosition, 0x85ffc0, 16, "parry");
    } else if (reward?.label === "Guarded") {
      brush.burst(impactPosition, 0x7fcaff, 8, "block");
    } else if (reward?.label && !["Distant", "Already marked", "Weak shot", "Weak bolt"].includes(reward.label)) {
      brush.burst(impactPosition, reward.label === "Overload" ? 0x67ffff : 0xffdc77, 14, "parry");
    }
  }

  function showAssist(sourceId,id,point) {
    const hero = sourceId === online.localId ? player : online.remotePlayers.get(sourceId);
    const pet = hero?.follower;
    if (!pet || pet.id !== id || !pet.group.visible) return;
    pet.pulse = quietMotion.checked ? 0 : 1;
    const from = pet.group.position.clone();
    if (id === "amber") from.y += .64;
    kitEffects.strike(id==="amber" ? "cinder" : id==="undertow" ? "storm" : "rime",point,from,quietMotion.checked);
  }

  function assistHit(enemy,sourceId,direction) {
    const local = sourceId === online.localId;
    const actor = local ? player : online.remotePlayers.get(sourceId);
    if (!actor || actor.bondCooldown > 0) return;
    const id = local ? selectedFamiliar(progression.exploration) : actor.familiarId;
    if (!id || !familiars[id].damage) return;
    const owner = combatTargetById(sourceId);
    if (!owner) return;
    const target = assistTarget(id,owner.position,enemy,game.enemies,enemyMatchesActiveCombat,wallBetween);
    if (!target) return;
    const pet = familiars[id];
    actor.bondCooldown = pet.cooldown;
    if (pet.chill) target.chill = Math.max(target.chill || 0,pet.chill);
    damageEnemy(target,pet.damage,direction,0,sourceId,null,0,0,id);
  }

  function damageEnemy(enemy, damage, direction, stun, sourceId, attack = null, distance = 0, push = 0, assist = undefined) {
    if (enemy.dead || !canSimulateSharedWorld() || !enemyMatchesActiveCombat(enemy)) return;
    // An ember tick can finish a foe, but never advances Thunder, spends a
    // punish, jolts a target or refunds the same attack a second time.
    const ring = attack && arenaActivityActive() ? game.exploration.arenaActivity : null;
    const origin = sourceId === online.localId ? player.position : online.remotePlayers.get(sourceId)?.targetPosition;
    if (ring && (!origin || ring.phase !== "wave")) return;
    const covered = attack && crestCovers(enemy, direction.x, direction.z);
    const reward = attack && resolveStrike(enemy, attack, distance, damage, covered);
    if (attack?.ride?.charged) {
      resolveCharge(enemy, attack, reward, covered, igniteEnemyBurn);
      if (reward.charge === "horse") push += 7;
    }
    if (reward) stun = Math.max(stun, reward.stun);
    if (ring) {
      // A free fallback shot cannot farm Thunder while the resource bar is empty.
      const hits = attack.technique === "spent" ? 0 : (ring.strikes.get(sourceId) || 0) + 1;
      if (hits) ring.strikes.set(sourceId, hits);
      const rangeSq = attack.launch ? distance * distance : horizontalDistanceSq(origin, enemy.position);
      const strike = sigilStrike(ring.sigils, reward.damage, rangeSq, hits, !enemy.struck);
      enemy.struck = true;
      reward.damage = strike.damage;
      stun = Math.max(stun, strike.stun);
      if (strike.effect) {
        spawnImpact(enemy.group.position, 0x83ddff, 12);
        if (!reward.label) reward.label = strike.effect;
      }
    }
    if (covered) resolveCrest(enemy, stun, reward);
    let arcTarget;
    if (attack?.tuning.kit && !attack.ride) {
      arcTarget = resolveKitStrike(enemy, attack, reward, distance, sourceId, {
        enemies:game.enemies, active:enemyMatchesActiveCombat, wallBetween, ignite:igniteEnemyBurn
      });
      if (reward.affix === "gale") push += 9;
      if (reward.affix === "void") push = 0;
    }
    if (reward && enemy.delveRoom?.run && !covered && !reward.guarded && attack.technique!=="spent") {
      stun=Math.max(stun,raidStrike(enemy,attack.action,reward));
    }
    const appliedDamage = reward ? reward.damage : damage;
    if (!assist && enemy.exploration && appliedDamage > 0 && enemy.health === enemy.maxHealth && !(enemy.hitGrace > 0)) {
      alertPatrol(enemy, game.enemies, wallBetween);
    }
    enemy.health -= appliedDamage;
    if (appliedDamage > 0 && sourceId && sourceId !== online.localId) enemy.allyHitUntil = clock.elapsedTime + 3;
    if (appliedDamage > 0 && enemy.health > 0 && enemy.exploration && online.role === "host" && online.connected) {
      // Key by the live actor so leaving or switching characters drops the claim.
      const actor = sourceId === online.localId ? player : online.remotePlayers.get(sourceId);
      if (actor) (enemy.recentHits ??= new WeakMap()).set(actor, clock.elapsedTime);
    }
    enemy.hitGrace = 5;
    if (enemy.state === "patrol") enemy.state = "chase";
    const interrupted = !!reward && enemy.health > 0 && interrupt(enemy, stun, attack.action);
    if (reward) {
      if (interrupted && !reward.label) reward.label = "Interrupt";
      resolveFollowUp(enemy, attack, reward, sourceId, interrupted);
      // A basic attack does not move a committed telegraph.
      if (stun || (enemy.state === "chase" && !crestRaised(enemy))) enemy.velocity.addScaledVector(direction, push);
    }
    const impactPosition = enemy.group.position.clone();
    if (enemy.type !== "dragon") impactPosition.y += enemy.type === "sandViper" ? 0.5 : 0.9;
    rewardStrike(enemy.health <= 0, reward, sourceId);
    const impactColor = enemy.type === "dragon" ? 0xffb15d : enemy.type === "spider" ? 0xd9a648 : enemy.type === "wisp" ? 0x8affd2 : enemy.type === "briarBeast" ? 0xb9d678 : enemy.type === "banditArcher" ? 0xd9c08a : enemy.type === "sandViper" ? 0xc9b06a : enemy.type === "bonewarden" ? 0xe6e0c8 : enemy.type === "bogLurker" ? 0x86b06a : 0xffd19b;
    if (assist) showAssist(sourceId,assist,impactPosition);
    showStrikeCue(impactPosition, reward);
    spawnImpact(impactPosition, impactColor, enemy.type === "dragon" ? 14 : 10, enemy.health <= 0 ? "kill" : "hit");
    const sfx = enemy.health <= 0 ? "fall" : reward?.guarded ? "block"
      : reward?.label === "Guard break" ? "guardBreak"
      : enemy.type === "bonewarden" || enemy.type === "bellDiver" ? "boneHit"
      : enemy.type === "spider" || enemy.type === "sunScorpion" ? "shellHit"
      : enemy.type === "wisp" ? "hexImpact" : "enemyHit";
    playPositionalSfx(sfx, impactPosition, enemy.type === "dragon" ? 1.2 : .9);
    broadcastOnlineEffect({
      type: "impact",
      x: impactPosition.x,
      y: impactPosition.y || 0,
      z: impactPosition.z,
      color: impactColor,
      hitBy: sourceId, reward, sfx, assist, combatKey: combatKey(),
      enemyId: enemy.netId, health: Math.max(0, Math.round(enemy.health)),
      openTime: enemy.openTime, sparkTime: enemy.sparkTime, stunned: enemy.stunned, interrupted,
      followUp: enemy.followUp ? { id: enemy.followUp.id, time: netRound(enemy.followUp.time) } : undefined,
      kill: enemy.health <= 0,
      count: enemy.type === "dragon" ? 14 : 10
    });
    if (enemy.health <= 0) {
      enemy.dead = true;
      if (enemy.type === "dragon") {
        dropDragonHealthPotion(enemy);
      } else if (game.mode === "exploration" && !arenaActivityActive() && Math.random() < (enemy.type === "spider" ? 0.13 : enemy.type === "wisp" ? 0.16 : 0.2)) {
        game.potions.push(createHealthPotion(enemy.position.x, enemy.position.z, { kind: "small", healAmount: 14 }));
        trimPotionDrops();
      }
      brush.scatter(enemy);
      scene.remove(enemy.group);
      game.kills += 1;
      if (game.mode === "exploration" && enemy.exploration) {
        applyExplorationEnemyReward(enemy, sourceId);
        scheduleWildsRespawn(enemy);
      }
    }
    // Like burn, a secondary arc grants kill credit but cannot proc another
    // kit, spend an opening, interrupt a telegraph or trigger a ring sigil.
    if (arcTarget) damageEnemy(arcTarget, 10, direction, 0, sourceId);
    if (attack && appliedDamage > 0 && !covered && !reward?.guarded && attack.technique !== "spent") {
      assistHit(enemy,sourceId,direction);
    }
  }

  // The host owns one fixed deadline per outdoor home. A neighbouring
  // kill, a tier change or a player joining cannot move that deadline.
  function scheduleWildsRespawn(enemy) {
    const record = game.exploration.wilds.seedPoints[enemy.wildsSeedId];
    if (record && !record.respawnAt) record.respawnAt = clock.elapsedTime + WILDS_RESPAWN_DELAY;
  }

  function spawnWildsEnemy(record) {
    const enemy = createEnemyOfType(record.type, record.x, record.z, 1 + Math.floor(Math.random() * 3));
    // Restore the recorded pre-tier stats so the respawn matches the original
    // seed (factory wave rolls and per-seed health mods included); the
    // seedExplorationEnemy call below re-applies the distance tier on top.
    enemy.health = record.baseHealth;
    enemy.maxHealth = record.baseHealth;
    enemy.speed = record.baseSpeed;
    enemy.damageMul = record.baseDamageMul;
    if (record.hoverHeight > 0) {
      enemy.hoverHeight = record.hoverHeight;
    }
    if (record.desiredRange > 0) {
      enemy.desiredRange = record.desiredRange;
    }
    enemy.wildsSeedId = record.id;
    seedExplorationEnemy(enemy, new THREE.Vector3(record.x, 0, record.z), Math.random, record.awareness, record.homeRadius);
    record.respawnAt = 0;
    return enemy;
  }

  function updateWildsDirector(dt) {
    const { wilds, origin } = game.exploration;
    const total = wilds.seedPoints.length;
    if (!total) return;
    wilds.timer -= dt;
    if (wilds.timer > 0) return;
    wilds.timer = WILDS_DIRECTOR_INTERVAL;
    const now = clock.elapsedTime;
    const live = new Set();
    for (const enemy of game.enemies) {
      if (!enemy.dead && Number.isInteger(enemy.wildsSeedId)) live.add(enemy.wildsSeedId);
    }
    if (live.size === total) return;

    const targets = combatTargets();
    let spawns = 0;
    // Scan every home each tick so a larger population doesn't delay the
    // last refill. Keep the cursor when several groups come due together.
    for (let i = 0; i < total && spawns < WILDS_SPAWNS_PER_TICK; i++) {
      const record = wilds.seedPoints[wilds.cursor];
      wilds.cursor = (wilds.cursor + 1) % total;
      if (live.has(record.id)) continue;
      // Shared actors can also be cleared without a death event.
      if (!record.respawnAt) record.respawnAt = now + WILDS_RESPAWN_DELAY;
      if (now < record.respawnAt) continue;

      // Retry occupied or crowded sites without restarting the minute.
      if (targets.some(target => horizontalDistanceSq(target.position, record) < WILDS_MIN_PLAYER_DISTANCE ** 2)) continue;
      let nearby = 0;
      for (const enemy of game.enemies) {
        if (enemy.dead || !Number.isInteger(enemy.wildsSeedId)) continue;
        if (horizontalDistanceSq(enemy.position, record) < WILDS_AREA_RADIUS ** 2 && ++nearby >= WILDS_AREA_CAP) break;
      }
      const x = record.x - origin.x, z = record.z - origin.z;
      if (nearby >= WILDS_AREA_CAP || !wildsPatrolClear(x, z, record.homeRadius) || isExplorationBlocked(x, z)) continue;
      spawnWildsEnemy(record);
      spawns++;
    }
  }

  function chooseExplorationPatrolTarget(enemy) {
    if (groundWalker(enemy)) {
      pickWalk(enemy.position,enemy.home,enemy.patrolTarget,enemy.homeRadius || 9.5,huntingGrade);
      return;
    }
    const angle = Math.random() * TAU;
    const radius = enemy.delveId ? 1.7 : 2.5 + Math.random() * (enemy.homeRadius || 9.5);
    const targetX = enemy.home.x + Math.cos(angle) * radius;
    const targetZ = enemy.home.z + Math.sin(angle) * radius;
    enemy.patrolTarget.set(
      targetX,
      explorationGroundWorldY(targetX, targetZ),
      targetZ
    );
    if (enemy.delveRoom?.plan.sections) return constrainCave(enemy.delveRoom,enemy.patrolTarget,enemy.radius+.15);
    const local = explorationLocalPosition(enemy.patrolTarget, tmpVec);
    const maxRadius = game.exploration.radius - 4;
    const distance = Math.hypot(local.x, local.z);
    if (distance > maxRadius) {
      local.multiplyScalar(maxRadius / Math.max(0.001, distance));
      enemy.patrolTarget.x = game.exploration.origin.x + local.x;
      enemy.patrolTarget.z = game.exploration.origin.z + local.z;
    }
    enemy.patrolTarget.y = explorationGroundWorldY(enemy.patrolTarget.x, enemy.patrolTarget.z);
  }

  function constrainExplorationEnemy(enemy) {
    if (enemy.delveRoom?.plan.sections) return constrainCave(enemy.delveRoom,enemy.position,enemy.radius+.15);
    const origin = game.exploration.origin;
    if (enemy.delveRoom) {
      // Hold the threshold. A rider cannot drag the last guardian across
      // the valley and leave the altar locked for the rest of the party.
      const bounds = enemy.delveRoom.bounds;
      const limit = bounds.z-bounds.d/2+enemy.radius+1;
      if (enemy.position.z < limit) {
        enemy.position.z = limit;
        enemy.velocity.z = Math.max(0,enemy.velocity.z);
      }
    }
    if (reservedForDelve(enemy.position.x-origin.x,enemy.position.z-origin.z)) {
      resolveExplorationPosition(enemy.position,enemy.velocity,enemy.radius,true);
    }
    const local = explorationLocalPosition(enemy.position, tmpVec);
    const maxRadius = game.exploration.radius - 2.5;
    const distance = Math.hypot(local.x, local.z);
    if (distance > maxRadius) {
      local.multiplyScalar(maxRadius / Math.max(0.001, distance));
      enemy.position.x = game.exploration.origin.x + local.x;
      enemy.position.z = game.exploration.origin.z + local.z;
      enemy.velocity.multiplyScalar(0.25);
    }
  }

  // One movement and commitment rule for the wilds, the ring and the vaults.
  // Only roaming enemies can drop back to patrol.
  function approachEnemyTarget(enemy, dt, direction, distance, tactic) {
    const dragon = enemy.type === "dragon";
    const wisp = enemy.type === "wisp";
    const preferred = wisp ? 4.8 : enemy.desiredRange;
    const desired = tmpVec2.copy(direction);
    if (tactic?.steer) {
      desired.set(tactic.vx, 0, tactic.vz);
    } else if (!preferred) {
      desired.multiplyScalar(distance < enemy.radius + .8 ? 0 : pursuitSpeed(enemy, distance));
    } else if (distance > preferred + 1.3) {
      desired.multiplyScalar(pursuitSpeed(enemy, distance - preferred));
    } else {
      // Step off the line when crowded. Backpedalling straight into a wall
      // used to leave archers powerless until the player backed away.
      const close = distance < preferred - 1.5;
      const side = (enemy.bobSeed ?? enemy.walkTime ?? 0) % 2 < 1 ? 1 : -1;
      desired.set(-direction.z, 0, direction.x).multiplyScalar(side * (close ? .84 : dragon ? .34 : .44));
      if (close) desired.addScaledVector(direction, -1.12);
      desired.multiplyScalar(enemy.speed);
    }
    if (enemy.chill > 0) desired.multiplyScalar(.55);
    const ease = 1 - Math.pow(.015, dt);
    enemy.velocity.x = lerp(enemy.velocity.x, desired.x, ease);
    enemy.velocity.z = lerp(enemy.velocity.z, desired.z, ease);
  }

  function explorationPatrolStep(enemy, dt) {
    const dragon = enemy.type === "dragon";
    if (patrolTargetReached(enemy, dragon ? 1.2 : .7)) chooseExplorationPatrolTarget(enemy);
    if (enemy.delveId && wallBetween(enemy.position,enemy.patrolTarget)) {
      enemy.velocity.multiplyScalar(Math.pow(.025,dt));
      return;
    }
    const desired = tmpVec2.copy(enemy.patrolTarget).sub(enemy.position);
    desired.y = 0;
    desired.normalize();
    enemy.yaw = yawFromDirection(desired);
    desired.multiplyScalar(enemy.speed * (dragon ? .5 : enemy.type === "wisp" ? .32 : .4));
    enemy.velocity.lerp(desired, 1 - Math.pow(.02, dt));
  }

  function prepareEnemyShot(enemy, target, move, distance) {
    // A player rushing under the muzzle should cross the line safely.
    // Never turn a bolt backwards out of the attacker's chest.
    enemy.aimDistance = Math.max(distance, -move.muzzle[2] * enemy.group.scale.x + 1.1);
    enemy.aimHeight = combatTargetGroundY(target) + move.aimHeight;
  }

  function updateEnemyIntent(enemy, target, dt, groups) {
    if (!target || enemy.stunned > 0) {
      enemy.velocity.multiplyScalar(Math.pow(.06, dt));
      return;
    }

    const direction = tmpVec.copy(target.position).sub(enemy.position);
    // Wild actors retain their spawn elevation in the simulation. All
    // pursuit, reach and turning decisions are made on the horizontal plane.
    direction.y = 0;
    const distance = Math.max(.001, direction.length());
    direction.multiplyScalar(1 / distance);

    if (enemy.stepTime > 0) return;
    const attack = enemyMove(enemy);
    if (attack) {
      groups?.join(enemy, target, distance);
      if (canTrackShot(attack, enemy.attackTimer + dt)) {
        const delta = yawFromDirection(direction) - enemy.yaw;
        enemy.yaw += clamp(Math.atan2(Math.sin(delta), Math.cos(delta)), -dt * 2.6, dt * 2.6);
        prepareEnemyShot(enemy, target, attack, distance);
      }
      updateEnemyAttack(enemy, dt, attack, target);
      return;
    }

    if (enemy.openTime > .4) {
      enemy.velocity.multiplyScalar(Math.pow(.002, dt));
      return;
    }
    // Breaking sight ends pursuit. A guardian cut off from its patrol
    // holds the corner until another player comes into view.
    if (enemy.exploration && distance < 40 && wallBetween(enemy.position,target.position)) {
      if (enemy.state === "chase" && enemy.delveId) {
        enemy.state = "patrol";
        enemy.patrolTarget.copy(enemy.position);
      }
      explorationPatrolStep(enemy,dt);
      return;
    }
    if (enemy.exploration && !(enemy.hitGrace > 0) && distance > enemy.awareness * (enemy.state === "chase" ? 2 : 1)) {
      enemy.state = "patrol";
      explorationPatrolStep(enemy, dt);
      return;
    }
    enemy.state = "chase";
    enemy.yaw = yawFromDirection(direction);
    if (tryEvade(enemy, target, distance, direction, game.playerProjectiles, wallBetween, enemyBodyHeight)) {
      playPositionalSfx("evade", enemy.position, .86, 27);
      spawnImpact(enemy.group.position, 0xbfe9ff, 6, "evade");
      return;
    }
    const next = nextEnemyMove(enemy, distance);
    const tactic = groups?.plan(enemy, target, distance, next);
    if (next && !tactic?.hold) {
      beginEnemyAttack(enemy, next, distance);
      if (next.ranged) prepareEnemyShot(enemy, target, next, distance);
    } else {
      approachEnemyTarget(enemy, dt, direction, distance, tactic);
    }
  }

  function pickWalk(from, home, target, radius, limit) {
    const terrain=game.exploration.hillside;
    const phase=Math.random()*TAU;
    for (let i=0;i<10;i++) {
      const angle=phase+i*2.4;
      const range=radius*Math.sqrt(Math.random());
      const x=home.x+Math.cos(angle)*range, z=home.z+Math.sin(angle)*range;
      if (horizontalDistanceSq(game.exploration.origin,{x,z})>(game.exploration.radius-4)**2) continue;
      if (!terrain.footing(x,z,limit) || !terrain.path(from,x,z,limit)) continue;
      target.set(x,explorationGroundWorldY(x,z),z);
      return;
    }
    // A chase may end around a bend from home. Steer back along the
    // contour instead of picking a new unreachable destination every tick.
    target.copy(home);
  }

  function walkFriendlyNpc(npc, dt) {
    npc.retarget -= dt;
    const targetDx = npc.group.position.x - npc.target.x;
    const targetDz = npc.group.position.z - npc.target.z;
    const arrived = targetDx * targetDx + targetDz * targetDz < .45 ** 2;
    if (npc.rounds) {
      if (arrived && npc.retarget > 0) {
        if (npc.stopYaw != null) applyActorVisualYaw(npc.group,npc.stopYaw,dt);
        return false;
      }
      if (npc.retarget <= 0) {
        const index = npc.stopIndex || 0;
        const {x,z,yaw} = npc.rounds[index];
        npc.stopIndex = (index+1)%npc.rounds.length;
        npc.stopYaw = yaw;
        npc.target.set(x,explorationGroundWorldY(x,z),z);
        npc.retarget = 3 + Math.hypot(npc.target.x-npc.group.position.x,npc.target.z-npc.group.position.z)/1.05;
      }
    } else if (npc.retarget <= 0 || arrived) {
      pickWalk(npc.group.position,npc.home,npc.target,npc.homeRadius,walkingGrade);
      npc.retarget = 2 + Math.random() * 3.5;
    }
    const toTarget = tmpVec.copy(npc.target).sub(npc.group.position);
    const distance = Math.hypot(toTarget.x, toTarget.z);
    if (distance > 0.08) {
      toTarget.multiplyScalar(1 / Math.max(0.001, distance));
      const x = npc.group.position.x + toTarget.x * dt * 1.05;
      const z = npc.group.position.z + toTarget.z * dt * 1.05;
      const crowded = game.npcs.some(other => other !== npc &&
        (x - other.group.position.x) ** 2 + (z - other.group.position.z) ** 2 < 1.21);
      if (crowded || !clearFooting(x, z, .67) || game.exploration.hillside.grade(x,z)>walkingGrade) {
        npc.retarget = 0;
        return false;
      }
      npc.group.position.set(x, explorationGroundWorldY(x, z), z);
      applyActorVisualYaw(npc.group, yawFromDirection(toTarget), dt, { settle: 0.0003 });
      return true;
    }
    return false;
  }

  function updateExplorationNpcs(dt) {
    // Hold the person named in the talk prompt still long enough to answer.
    // This never locks the player or adds a collider to the road.
    const speaker = game.dialogNpc || (!isPlayerMounted() && nearestNpc());
    for (const npc of game.npcs) {
      const dx = player.position.x - npc.group.position.x;
      const dz = player.position.z - npc.group.position.z;
      const playerDistanceSq = dx * dx + dz * dz;
      npc.group.visible = playerDistanceSq < EXPLORATION_NPC_VISIBLE_DISTANCE_SQ;
      const nearby = playerDistanceSq <= EXPLORATION_NPC_UPDATE_DISTANCE_SQ;
      let walking = false;
      if (npc === speaker) {
        if (playerDistanceSq > .04) applyActorVisualYaw(npc.group, Math.atan2(-dx, -dz), dt);
        npc.greeting = Math.min(1.32, npc.greeting + dt);
      } else {
        npc.greeting = 0;
        // A tracked contact waits when the player is a few steps away.
        if (nearby && !(playerDistanceSq < 64 && awaitsPlayer(npc))) walking = walkFriendlyNpc(npc, dt);
      }
      if (npc.group.visible && npc.questMarker?.visible) {
        const tracked = tracksNpc(npc);
        const quest = npc.questId && getQuest(npc.questId);
        const state = quest && quest.state !== "done" && questPrerequisiteMet(quest) ? quest.state : "service";
        valleyFolk.updateSign(npc, state, tracked, camera, sceneryTime, playerDistanceSq);
      }
      npc.healCooldown = Math.max(0, npc.healCooldown - dt);
      if (npc !== game.dialogNpc && playerDistanceSq < 3 * 3
          && npc.healCooldown <= 0 && player.health < player.maxHealth) {
        player.health = Math.min(player.maxHealth, player.health + 10);
        npc.healCooldown = 16;
        spawnImpact(player.position, 0xffd889, 12, "boon");
        showBanner("Villager aid");
      }
      if (npc.group.visible) {
        poseVillager(npc, dt, walking, npc === speaker,
          npc === game.dialogNpc ? game.dialogVoiceKey || "talk" : "");
      }
    }
  }

  function wildFeedback(event) {
    if (!event) return;
    const quest = getQuest(event.id);
    let text = event.text;
    if (event.note) {
      playTone(event.note, .95, { gain: .055, attack: .025 });
      playTone(event.note * 2.01, .52, { gain: .015, attack: .018 });
    } else if (event.discovered && event.id === "chimes") {
      [262, 392, 330].forEach((pitch, i) => playTone(pitch, .7, { delay: i * .32, gain: .038, attack: .04 }));
    }
    if (event.completed) {
      if (event.id === "lanterns") player.health = player.maxHealth;
      if (event.id === "chimes") {
        player.guard = player.maxGuard;
        player.mana = player.maxMana;
      }
      // Continue a selected hunt without replacing another tracked quest or a temporary route.
      if (event.nextTrail && progression.exploration.trackedQuest===quest.id) {
        progression.exploration.trackedQuest=event.nextTrail.id;
        if (route?.questId===quest.id) resumeQuestRoute();
      } else finishTracking(quest);
      if (event.earnedStag) progression.exploration.activeMountId="stag";
      payCrowns(questPay);
      awardExplorationXp(quest.rewardXp);
      text = quest.reward + " · +" + fieldXp(quest.rewardXp) + " XP";
      if (event.nextTrail) text += " · Follow the " + event.nextTrail.giver.toLowerCase();
      if (event.earnedStag) {
        spawnHorseNearPlayer(false);
        sendOnlineMessage({kind:"state",state:serializePlayerState()});
        text = "Silver Stag joined you · +18% off road · +" + fieldXp(quest.rewardXp) + " XP";
      }
      playSfx("quest", .85);
      spawnImpact(player.group.position, 0xffdc88, 22, "boon");
    } else if (event.changed) {
      if (event.point) spawnImpact(event.point, event.id === "lanterns" ? 0xffb461 : 0xa6fff1, 8, "boon");
      if (!event.note && event.id !== "chimes") playSfx("ui", .55);
      if (event.discovered) {
        promptQuestTracking(quest);
        return;
      }
    }
    if (event.changed) {
      if (!event.completed) saveProgress();
      updateQuestLog();
      updateQuestMarkers();
    }
    showBanner(text, event.completed ? 3.5 : 1.25);
    if (event.completed) maybeCelebrateAllQuestsComplete();
  }

  function useWildSite() {
    const wild = game.exploration.wildQuests;
    if (game.exploration.windRun || !wild?.prompt(player.position) || localPlayerInSharedActivity()) return false;
    wildFeedback(wild.interact(player.position));
    return true;
  }

  function canUpdateWildQuests() {
    return !game.exploration.windRun && game.state === "playing" && questDialog.hidden && benchDialog.hidden && !visit.active
      && !signs.active && !chat.open && completionScreen.hidden && !document.hidden;
  }

  function updateBrood(dt) {
    const brood = game.exploration.brood;
    if (!brood) return;
    if (canUpdateWildQuests()) {
      const event = brood.tick(dt,player.position,isPlayerMounted(),!(player.jump?.rise > .05));
      if (event?.message) showBanner(event.message,2.4);
      if (event?.note) {
        playTone(event.note,.62,{gain:.09});
        spawnImpact(player.group.position,0xffdc80,9,"boon");
        if (event.complete) updateQuestProgress("skyDrake",1);
        else updateQuestMap();
      }
    }
    brood.art.paint(dt,sceneryTime,quietMotion.checked,player.position);
  }

  function updateDuties(dt) {
    const duties = game.exploration.duties;
    if (!duties) return;
    duties.paint(dt,sceneryTime,quietMotion.checked);
    if (!canUpdateWildQuests()) return;
    const event = duties.tick(dt,player.position,isPlayerMounted(),!(player.jump?.rise > .05));
    if (!event) return;
    if (event.message) {
      showBanner(event.message,1.8);
      updateQuestLog();
      return;
    }
    spawnImpact(player.group.position,0xffdc80,10,"boon");
    playTone(event.note,.82,{gain:.09});
    if (event.bell) {
      event.mark.swing = 1;
      playTone(event.note*2.01,1.2,{gain:.04});
      updateQuestProgress("watchBells",1);
      const post = duties.target(getQuest("watchBells"));
      if (post) showBanner(event.mark.name+" · Next bell at "+post.name.toLowerCase(),2);
    } else if (event.time) {
      const save = progression.exploration;
      const best = !save.quickstepBest || event.time < save.quickstepBest;
      if (best) save.quickstepBest = event.time;
      const quest = getQuest("quickstep");
      if (quest.state === "active") updateQuestProgress(quest.id,quest.target);
      else if (best) saveProgress();
      showBanner("Quickstep · "+event.time.toFixed(2)+" s"+(best ? " · Personal best" : "")
        +(quest.state === "ready" ? " · Return to Orrin" : ""),3);
    } else updateQuestLog();
  }

  function updateWildSites(dt) {
    const { wildSites, wildQuests } = game.exploration;
    if (!wildSites || !wildQuests) return;
    if (canUpdateWildQuests()) {
      const bell=wildQuests.target(getQuest("vigil"));
      wildFeedback(wildQuests.update(dt, player.position, {
        mounted: isPlayerMounted(), attacking: player.attacking, rolling: player.rollTimer > 0,
        yaw:game.cameraYaw,rise:player.jump?.rise || 0,
        threat:bell && horizontalDistanceSq(bell,player.position)<16 &&
          game.enemies.some(e=>!e.dead && horizontalDistanceSq(e.position,bell)<144)
      }));
    }
    wildSites.update(clock.elapsedTime, {
      player:player.position,
      progress:Object.fromEntries(frontiers.map(({id})=>[id,getQuest(id).progress])),
      chimes: getQuest("chimes").progress,
      lanterns: getQuest("lanterns").progress + 1,
      trail: wildQuests.trail?.id ?? null,
      stag: wildQuests.trail?.progress ?? 0
    }, quietMotion.checked);
  }

  function nearStart() {
    const world=game.exploration;
    if (world.windRun || game.mode!=="exploration" || localPlayerInSharedActivity()) return;
    const x=player.position.x-world.origin.x, z=player.position.z-world.origin.z;
    return windTrails.find(t=>Math.hypot(x-t.gates[0].x,z-t.gates[0].z)<5);
  }

  function startTrail(t) {
    const world=game.exploration, next=t.gates[1];
    if (route?.trail === t.id) resumeQuestRoute();
    world.windRun=beginRun(t);
    game.cameraYaw=player.yaw=Math.atan2(player.position.x-world.origin.x-next.x,player.position.z-world.origin.z-next.z);
    game.cameraPitch=VALLEY_PITCH;
    game.bannerTime=0;
    banner.classList.remove("visible");
    playSfx("beacon",.8);
    updateQuestMap();
    updateTalkPrompt();
  }

  function updateTrails(dt) {
    const world=game.exploration, run=world.windRun;
    const x=player.position.x-world.origin.x, z=player.position.z-world.origin.z;
    let result=null;
    if (run) {
      const event=advanceRun(run,dt,x,z);
      if (event==="left") {
        world.windRun=null;
        showBanner("Left the trail",1.4);
        updateQuestMap();
      } else if (event==="finish") {
        result=finishRun(run,progression.exploration.records);
        world.windRun=null;
      } else if (event) {
        const full=event==="centre";
        spawnImpact(player.group.position,full?0x72ffd6:0xffc65e,full?17:7,"boon");
        playSfx("trail",full ? 1 : .55);
        updateQuestMap();
      }
    }
    if (Math.abs(z)<100) return;
    for (const t of windTrails) {
      const bell=t.chime;
      if (!world.discovered.has(bell.id) && Math.hypot(x-bell.x,z-bell.z)<6) {
        world.discovered.add(bell.id);
        world.roadBonus=roadBonus(world.discovered);
        world.atlas.uncover(bell.x,bell.z,68);
        playSfx("beacon",1);
        spawnImpact(player.group.position,0x72ffd6,22,"boon");
        showBanner("Wind chime · +"+roadBonus(world.discovered)+"% road speed on foot",4);
        saveProgress();
        updateQuestMap();
      }
      if (Math.hypot(x-t.x,z-t.z)>16) continue;
      if (world.windRun?.trail===t) continue;
      const fresh=!world.discovered.has(t.id);
      if (!fresh && !result) continue;
      const rewards=[];
      if (fresh) {
        world.discovered.add(t.id);
        world.atlas.uncover(t.x,t.z,98);
        rewards.push(online.role?"Mapped":"Travel");
        if (!world.discovered.has(t.chime.id)) rewards.push("Chime clue in journal");
      }
      if (result) {
        rewards.unshift((result.time<=t.gold?"★ ":"")+result.time.toFixed(1)+"s"+(result.best?" best":""));
        if (result.first) rewards.push("+3 m sight");
      }
      const xp=(fresh?60:0)+(result?.star?40:0);
      if (xp) payCrowns((fresh ? 12 : 0) + (result?.star ? 8 : 0));
      if (xp) { rewards.push("+"+fieldXp(xp)+" XP"); awardExplorationXp(xp); }
      else saveProgress();
      playSfx("beacon",1);
      spawnImpact(player.group.position,t.hue,26,"boon");
      showBanner(t.name+" · "+rewards.join(" · "),4);
      updateQuestLog();
    }
  }

  function followRoad(destination,label=destination.name,trail=null) {
    const world=game.exploration;
    const path=roadGuide(world,currentCave()?.entry || player.position)(destination);
    const road=path.map(p=>explorationToWorld(p.x,p.z));
    chooseRoute({label,trail,point:road.at(-1),road});
  }

  function markStart(t) {
    const gate=t.gates[0];
    followRoad(explorationToWorld(gate.x,gate.z),t.name+" start",t.id);
  }

  function updateExplorationGoals() {
    if (localPlayerInSharedActivity()) {
      return;
    }
    const world = game.exploration;
    if (!world.discovered.has(observatory.id) && Math.hypot(player.position.x-world.origin.x-observatory.x,
        player.position.z-world.origin.z-observatory.z)<23) {
      world.discovered.add(observatory.id);
      world.atlas.uncover(observatory.x,observatory.z,55);
      showBanner("Moonwake Observatory · Read the stars at the central dial",4);
      playSfx("beacon",.8);
      saveProgress();
      updateQuestMap();
    }
    if ((route?.road || route?.landmark) && horizontalDistanceSq(route.point,player.position)<4**2) {
      showBanner(route.label+" · Arrived", 1.5);
      resumeQuestRoute();
      updateQuestLog();
    }
    for (const poi of world.dungeonPois) {
      if (world.discovered.has(poi.id)) continue;
      const dx = player.position.x - world.origin.x - poi.localX;
      const dz = player.position.z - world.origin.z - poi.localZ;
      if (dx*dx + dz*dz < poi.radius**2) {
        world.discovered.add(poi.id);
        saveProgress();
        showBanner(poi.name + " · Added to Map");
      }
    }
    const mark = beaconAt(player.position.x - world.origin.x, player.position.z - world.origin.z, 7);
    if (mark && !world.discovered.has(mark.id)) {
      world.discovered.add(mark.id);
      if (route?.label === mark.name) resumeQuestRoute();
      awardExplorationXp(25);
      playSfx("beacon", 1);
      spawnImpact(player.group.position, mark.hue, 22, "boon");
      const count = beacons.filter(entry => world.discovered.has(entry.id)).length;
      const unlock = count % 2 ? "  ·  +1 Crownring redraw" : online.role ? "" : "  ·  Travel unlocked";
      const trail=windTrails.find(t=>t.from===mark.id);
      const hint=trail ? " · "+trail.name+" start "+Math.round(Math.hypot(trail.gates[0].x-mark.x,trail.gates[0].z-mark.z))+" m" : "";
      showBanner(mark.name+" · Beacon "+count+"/"+beacons.length+" · +"+fieldXp(25)+" XP"+unlock+hint, 4);
      updateQuestLog();
    }
    for (const village of game.exploration.villages) {
      if (!inSettlement(player.position, village)) {
        continue;
      }
      const alreadyDiscovered = game.exploration.discovered.has(village.id);
      const respawnChanged = setExplorationRespawnTown(village);
      if (route?.label === villageDisplayName(village)) {
        resumeQuestRoute();
        updateQuestMap();
      }
      if (!alreadyDiscovered) {
        game.exploration.discovered.add(village.id);
        spawnImpact(new THREE.Vector3(village.x, explorationGroundWorldY(village.x, village.z), village.z), 0xffd889, 24);
        showBanner(villageDisplayName(village) + " found " + discoveredVillageCount() + "/" + game.exploration.villages.length + " · Churchyard bound");
        awardExplorationXp(20);
        syncVillageQuestProgress({ silent: false, updateUi: true });
        saveProgress();
      } else if (respawnChanged) {
        showBanner(villageDisplayName(village) + " · Churchyard bound", 2.3);
        saveProgress();
      }
    }

    if (!game.exploration.completed && allDiscoverableVillagesFound() && game.enemies.length === 0) {
      game.exploration.completed = true;
      game.potions.push(createHealthPotion(player.position.x + 1.8, player.position.z + 1.2, { kind: "full" }));
      trimPotionDrops();
      showBanner("Expedition secured");
      saveProgress();
    }
  }

  const enemySeparationGrid = new EnemySeparationGrid();
  const enemyGroups = new EnemyGroups((enemy, x, z) => {
    if (!enemy.exploration) {
      const ring = activeCombatActivity();
      return Math.hypot(x - (ring?.center?.x || 0), z - (ring?.center?.z || 0)) < (ring?.radius || arenaRadius) - 1.2;
    }
    const room = enemy.delveRoom;
    if (room?.plan.sections) return !caveObstructed(room, enemy.position, {x,z}, enemy.radius + .15);
    if (wallBetween(enemy.position, {x,z})) return false;
    return !groundWalker(enemy) || (clearFooting(x, z, enemy.radius) &&
      game.exploration.hillside.path(enemy.position, x, z, huntingGrade));
  });

  function dragonHover(enemy, dt) {
    // Keep the dip smooth even if a hit consumes the opening immediately.
    const tired = enemy.openTime > 0 || enemy.stunned > 0;
    enemy.dip = lerp(enemy.dip || 0, tired ? .77 : 0, 1 - Math.exp(-dt * (tired ? 7 : 3)));
    return enemy.hoverHeight - enemy.dip + Math.sin(clock.elapsedTime * 3.4 + enemy.bobSeed) * .28;
  }

  function updateExplorationEnemies(dt) {
    updateExplorationNpcs(dt);
    let separationReady = false;
    for (const enemy of game.enemies) {
      if (enemy.dead) continue;
      enemy.cooldown = Math.max(0, enemy.cooldown - dt);
      enemy.stunned = Math.max(0, enemy.stunned - dt);
      tickEnemyCombat(enemy, dt);
      tickKitStatus(enemy, dt);
      updateEnemyBurn(enemy, dt);
      if (enemy.dead || maybeResetAbandonedEnemyCombat(enemy)) {
        if (separationReady) enemySeparationGrid.update(enemy);
        continue;
      }

      const target = nearestCombatTarget(enemy);
      enemy.targetId = target?.id || "";
      updateEnemyIntent(enemy, target, dt, enemyGroups);
      const near = target && horizontalDistanceSq(enemy.position, target.position) < EXPLORATION_ENEMY_SEPARATION_DISTANCE ** 2;
      if (enemy.type !== "dragon" && (near || enemy.state !== "patrol")) {
        if (!separationReady) {
          enemySeparationGrid.rebuild(game.enemies);
          separationReady = true;
        }
        if (!enemyMove(enemy)) enemySeparationGrid.apply(enemy, .2, .45, 2.4 * dt * 60);
      }
      if (groundWalker(enemy)) {
        const committed=!!enemyMove(enemy) || enemy.stepTime>0 || enemy.stunned>0;
        walkEnemy(enemy,dt,game.exploration.hillside,committed);
        if (!committed && enemy.state==="patrol" && enemy.velocity.lengthSq()>.01) enemy.yaw=yawFromDirection(enemy.velocity);
      } else enemy.position.addScaledVector(enemy.velocity, dt);
      enemy.velocity.multiplyScalar(Math.pow(.24, dt));
      constrainExplorationEnemy(enemy);
      if (separationReady) enemySeparationGrid.update(enemy);
      const hover = enemy.type === "dragon" ? dragonHover(enemy, dt) : 0;
      enemy.group.position.set(enemy.position.x, explorationGroundWorldY(enemy.position.x, enemy.position.z, hover), enemy.position.z);
      // Keep distant actors fully simulated for the party. Only their
      // animation rig and local footstep sounds are out of earshot here.
      if (horizontalDistanceSq(enemy.position, player.position) > EXPLORATION_NPC_VISIBLE_DISTANCE_SQ) {
        enemy.group.rotation.y = enemy.yaw;
        continue;
      }
      updateEnemyPose(enemy, dt);
      updateEnemyMovementAudio(enemy, dt);
    }
    game.enemies = game.enemies.filter(enemy => !enemy.dead);
    updateWildsDirector(dt);
  }

  function updateEnemies(dt) {
    enemyGroups.begin(dt);
    const activity = activeCombatActivity();
    if (game.mode === "exploration" && !activity) {
      updateExplorationEnemies(dt);
      return;
    }
    const activityId = activity ? activity.activityId : "";
    const activityCenterX = activity ? activity.center?.x || 0 : 0;
    const activityCenterZ = activity ? activity.center?.z || 0 : 0;
    const activityRadius = Math.max(8, activity ? activity.radius || arenaRadius : arenaRadius);
    enemySeparationGrid.rebuild(game.enemies, activityId);
    for (const enemy of game.enemies) {
      if (enemy.dead || (activityId && enemy.activityId !== activityId)) {
        continue;
      }

      enemy.cooldown = Math.max(0, enemy.cooldown - dt);
      enemy.stunned = Math.max(0, enemy.stunned - dt);
      tickEnemyCombat(enemy, dt);
      tickKitStatus(enemy, dt);
      updateEnemyBurn(enemy, dt);
      if (enemy.dead) {
        continue;
      }

      const target = nearestCombatTarget(enemy);
      enemy.targetId = target?.id || "";
      if (enemy.entering) updateEnemyEntrance(enemy, dt);
      else updateEnemyIntent(enemy, target, dt, enemyGroups);

      if (activity && activity !== activeCombatActivity()) return;
      if (!(enemy.entering && enemy.entryDelay > 0) && !enemyMove(enemy)) {
        enemySeparationGrid.apply(enemy, 0.18, 0.5, 3.2 * dt * 60);
      }

      enemy.position.addScaledVector(enemy.velocity, dt);
      enemy.velocity.multiplyScalar(Math.pow(0.24, dt));
      const dist = Math.hypot(enemy.position.x - activityCenterX, enemy.position.z - activityCenterZ);
      if (!enemy.entering && dist > activityRadius - 1.2) {
        const scale = (activityRadius - 1.2) / Math.max(0.001, dist);
        enemy.position.x = activityCenterX + (enemy.position.x - activityCenterX) * scale;
        enemy.position.z = activityCenterZ + (enemy.position.z - activityCenterZ) * scale;
      }
      enemySeparationGrid.update(enemy);
      if (enemy.type === "dragon") {
        const hover = dragonHover(enemy, dt);
        const flight = enemy.entering && enemy.activityType === "arena" ? gateFlight(dist) : 0;
        enemy.group.position.set(enemy.position.x, hover + flight, enemy.position.z);
      } else {
        enemy.group.position.copy(enemy.position);
      }
      updateEnemyPose(enemy, dt);
      updateEnemyMovementAudio(enemy, dt);
    }

    game.enemies = game.enemies.filter(enemy => !enemy.dead);
    const remainingActivityEnemies = activityId
      ? game.enemies.some(enemy => !enemy.dead && enemy.activityId === activityId)
      : game.enemies.length > 0;
    if (!remainingActivityEnemies && simulationActive() && player.passage?.kind !== "death") {
      if (arenaActivityActive()) {
        finishTrialWave();
        return;
      }
      if (game.nextWaveIn <= 0) {
        dropWaveHealthPotion();
        game.nextWaveIn = 4;
        showBanner("Wave " + game.wave + " cleared");
      } else {
        game.nextWaveIn -= dt;
        if (game.nextWaveIn <= 0) spawnWave();
      }
    }
  }

  function beginEnemyAttack(enemy, move, distance) {
    if (move.atTarget) enemy.aimDistance = distance;
    const melee = move.kind === "slash" || move.kind === "heavy";
    enemy.state = melee ? "attack" : move.kind;
    enemy.attackType = melee ? move.kind : null;
    if (melee) enemy.lastSwing = move.kind;
    enemy.attackTimer = 0;
    enemy.attackDuration = move.duration;
    enemy.attackHitDone = false;
    enemy.volleyCount = 0;
    enemy.velocity.set(0, 0, 0);
    playEnemyStateSound(enemy);
  }

  // The shot converges from its muzzle onto the committed line. Never read
  // the target's live position on release or between breaths in a volley.
  function launchEnemyOrb(enemy, move, angle = 0) {
    const source = enemy.group.localToWorld(new THREE.Vector3(...move.muzzle));
    if (wallBetween(enemy.position,source)) return;
    const dragon = move.kind === "fire";
    const speed = move.speed + (dragon ? Math.min(game.wave * .12, 1.1) : 0);
    const velocity = forwardFromYaw(enemy.yaw, new THREE.Vector3()).multiplyScalar(enemy.aimDistance);
    velocity.add(enemy.position);
    velocity.y = enemy.aimHeight;
    velocity.sub(source).normalize().multiplyScalar(speed);
    if (angle) velocity.applyAxisAngle(up, angle);
    const mul = enemy.damageMul || 1;
    // The outer lanes punish a late sidestep without hitting as hard as
    // the centre. Surviving a glancing pair keeps a recovery play possible.
    const lane = dragon && angle ? .6 : 1;
    const bonus = dragon && enemy.activityType === "arena" ? Math.min(game.wave * .5, 6) : 0;
    const projectile = createFireballVisual({
      variant: move.variant, x: source.x, y: source.y, z: source.z,
      vx: velocity.x, vy: velocity.y, vz: velocity.z, speed, turnRate: 0, life: move.life,
      damage: Math.round((move.damage + bonus) * mul * lane),
      guardDamage: Math.round((move.guard + bonus) * mul * lane),
      targetId: enemy.targetId
    });
    projectile.activityType = enemy.activityType || "";
    projectile.activityId = enemy.activityId || "";
    projectile.remoteControlled = false;
    game.fireballs.push(projectile);
    if (dragon || !angle) playPositionalSfx(move.sound, source, dragon ? 1 : .79, dragon ? 70 : 46);
  }

  function updateEnemyAttack(enemy, dt, move, target) {
    enemy.attackTimer += dt;
    const progress = enemy.attackTimer / enemy.attackDuration;
    if (move.kind === "fire") {
      while (enemy.volleyCount < DRAGON_VOLLEY_TIMES.length && progress >= DRAGON_VOLLEY_TIMES[enemy.volleyCount]) {
        launchEnemyOrb(enemy, move, DRAGON_VOLLEY_SPREAD[enemy.volleyCount++]);
        enemy.attackHitDone = true;
      }
    } else if (!enemy.attackHitDone && progress >= STRIKE_AT[move.kind]) {
      enemy.attackHitDone = true;
      if (move.spread) {
        for (const angle of move.spread) launchEnemyOrb(enemy, move, angle);
      } else if (move.ranged) launchEnemyOrb(enemy, move);
      else tryHitPlayer(enemy, move, target);
    }
    if (enemy.attackTimer + 1e-9 >= enemy.attackDuration) {
      enemy.state = "chase";
      enemy.attackType = null;
      enemy.cooldown = move.cooldown * .85 + Math.random() * .14;
      if (move.kind === "fire") openEnemy(enemy);
    }
  }

  function tryHitPlayer(enemy, move, target) {
    const radial = move.arc === Math.PI;
    const activity = activeCombatActivity();
    const targets = radial ? combatTargets() : [target];
    const mul = enemy.damageMul || 1;
    let connected = false;
    for (const victim of targets) {
      if (victim.rise > .85 && (move.kind === "lunge" || move.warning === "bellSurge")) continue;
      if (!inStrikeZone(enemy, move, victim.position) || wallBetween(enemy.position,victim.position)) continue;
      if (enemy.wildsSeedId!=null && groundWalker(enemy) &&
          !game.exploration.hillside.path(enemy.position,victim.position.x,victim.position.z,huntingGrade)) continue;
      connected = true;
      const direction = tmpVec2.copy(victim.position).sub(enemy.position);
      direction.y = 0;
      if (direction.lengthSq() < .00001) forwardFromYaw(enemy.yaw, direction);
      else direction.normalize();
      applyCombatTargetDamage(victim, Math.round(move.damage * mul), Math.round(move.guard * mul), direction, move.push, move.stun);
      if (activity && activity !== activeCombatActivity()) return;
    }
    if (radial) {
      const centre = enemy.group.position.clone();
      if (move.atTarget) centre.addScaledVector(forwardFromYaw(enemy.yaw,tmpVec),enemy.aimDistance);
      const colour = move.atTarget ? 0x97dfff : move.inner || move.kind === "pulse" ? 0x8affd2 : 0xd88654;
      spawnImpact(centre, colour, 16);
    }
    if (!connected) openEnemy(enemy);
  }

  function applyPlayerDamage(damage, guardDamage, direction, extraPush, stun, skyHit = false, contact = null) {
    if (game.exploration?.sky?.air && !skyHit) return;
    if (atBell() || player.passage) return;
    // Dodge i-frames: a well-timed roll fully evades. This is a time window
    // (not a position test), so it stays fair under latency and is what the
    // host honors for joiners who dodged on their own screen.
    if ((player.invulnTimer || 0) > 0) {
      spawnImpact(skyHit ? player.group.position : player.position, 0xbfe9ff, 8, "evade");
      playSfx("evade", 0.7);
      showDefense("Evaded");
      return;
    }
    const playerForward = forwardFromYaw(player.yaw, new THREE.Vector3());
    const attackerInFront = playerForward.dot(direction.clone().multiplyScalar(-1)) > -0.08;
    const ring = game.exploration.arenaActivity;
    const guarding = player.blocking && attackerInFront && player.guard > 0;
    if (localPlayerInArenaActivity() && ring.ward && !(guarding && player.parryWindow > 0)) {
      ring.ward = false;
      showDefense("Ward absorbed");
      spawnImpact(player.group.position, 0x8dffd4, 15, "parry");
      playSfx("resolve", 1.2);
      return;
    }
    let finalDamage = damage;
    if (guarding) {
      if (player.parryWindow > 0) {
        player.parryWindow = 0;
        player.motion.parry = .28;
        player.riposteTime = RIPOSTE_TIME;
        player.attackCooldown = 0;
        player.guard = Math.min(player.maxGuard, player.guard + PARRY_GUARD_GAIN);
        const contact = player.group.position.clone().addScaledVector(playerForward, .87);
        contact.y += 1.23;
        brush.burst(contact, 0xffd889, 16, "parry");
        playSfx("parry", 1);
        showDefense("Perfect guard · Riposte ready");
        return;
      }
      player.guard = Math.max(0, player.guard - guardDamage);
      showDefense(player.guard > 0 ? "Blocked" : "Guard broken");
      finalDamage = Math.ceil(damage * (player.guard <= 0 ? 0.55 : 0.18));
      spawnImpact(skyHit ? player.group.position : player.position, 0x99ddff, 8, "block");
      playSfx(player.guard > 0 ? "block" : "guardBreak");
    } else {
      const angle = Math.atan2(-direction.x, direction.z) + game.cameraYaw;
      incomingHit.style.transform = "translate(-50%, -50%) rotate(" + angle + "rad)";
      flashFeedback(incomingHit, 550);
      spawnImpact(skyHit ? player.group.position : player.position, 0xff6350, 12);
      playSfx(stun > 0 && !(player.stunGrace > 0) ? "stunned" : "hit");
    }

    if (player.resolveTimer > 0) {
      finalDamage = Math.ceil(finalDamage * combatTuningFor("knight").resolveDamageTaken);
    }
    player.combatRegenDelay = PLAYER_REGEN_DELAY;
    if (localPlayerInArenaActivity() && finalDamage > 0) {
      ring.untouched = false;
      if (hasSigil("glass")) finalDamage = Math.ceil(finalDamage * 1.5);
    }
    if (fieldBoon("chapel")) finalDamage = Math.ceil(finalDamage*.8);
    const mount = game.exploration.horse;
    const armor = mount?.mounted ? barding[mount.armorId] : null;
    if (armor?.damage && finalDamage > 0) {
      finalDamage = Math.max(1, Math.round(finalDamage * armor.damage));
    }
    if (signs.active && finalDamage > 0) signs.close(false);
    if (visit.active && finalDamage > 0) leaveInterior(false);
    if (!questDialog.hidden && finalDamage > 0) closeQuestDialog();
    player.health = contact ? roomHealthAfterHit(contact.mode, player.health, player.maxHealth, finalDamage)
      : Math.max(0, player.health - finalDamage);
    // A shield taking the hit protects even if that hit empties guard.
    // Keep committed contacts in sync with the host, but drop a held
    // shot and lock movement and new actions until the stagger ends.
    if (!guarding && player.health > 0 && finalDamage > 0 && Number.isFinite(stun)
        && stun > 0 && !(player.stunGrace > 0)) {
      player.stunTime = Math.min(.6, stun) * (armor?.stun ?? 1);
      player.stunGrace = player.stunTime + 2.5;
      player.draw = null;
      player.queuedSkill = null;
      player.secondaryBuffer = player.parryWindow = 0;
      player.blocking = false;
      showDefense("Stunned");
    }
    player.hurtTimer = Math.max(.42, player.stunTime || 0);
    player.motion.recoil = clamp(direction.x * Math.cos(player.yaw) - direction.z * Math.sin(player.yaw), -1, 1);
    if (contact?.mode !== "friendly") {
      player.velocity.addScaledVector(direction, (4.4 + extraPush * 7) * (armor?.knockback ?? 1));
    }
    if (player.health <= 0) {
      handlePlayerDefeat(contact);
    }
  }

  function finishPassage() {
    const previous = player.passage;
    player.passage = null;
    passage.close();
    if (previous?.guidance) showBanner(previous.guidance, 3.2);
  }

  function startPassage(kind, label, detail, data = {}) {
    player.jump = null;
    player.draw = null;
    player.passage = { kind, time: 0, ...data };
    passage.show(kind, label, detail);
    player.velocity.set(0, 0, 0);
    player.attacking = player.blockHeld = player.blocking = false;
    player.hurtTimer = player.stunTime = player.stunGrace = player.rollTimer = player.parryWindow = player.resolveTimer = 0;
    player.hitFlash.visible = false;
    if (player.resolveAura) player.resolveAura.visible = false;
    if (player.castGlow) player.castGlow.visible = false;
    if (player.burstRing) player.burstRing.visible = false;
    player.body.material.emissive?.setRGB(0, 0, 0);
    if (kind === "death") {
      playSfx("death");
    } else {
      playSfx(kind === "arrival" ? "arrival" : "revive");
    }
  }

  function handlePlayerDefeat(contact = null) {
    if (player.passage) return;
    resetPvpLife();
    resetTechnique(player);
    keys.clear();
    handheldInput?.reset();
    closeBenchDialog();
    if (chat.open) closeChatInput();
    game.exploration.windRun = null;
    parkHorseNear(player.position);
    clearPlayerProjectiles();
    const arena = localPlayerInArenaActivity();
    const site = currentCave() || currentDelve();
    const world = game.exploration;
    const yard = arena ? world.churchyards.find("", crownfordInfirmaryPosition())
      : site ? world.churchyards.find("", dungeonRecoveryPosition(site.plan.id))
      : world.churchyards.find(world.respawnTownId, currentExplorationRespawnPosition());
    // The Crownring stakes only its unbanked purse. Record other losses at
    // the blow so closing the page during the animation cannot undo them.
    const penalty = arena || contact ? null : applyDeathLevelPenalty();
    player.health = 0;
    startPassage("death", contact ? "Knocked out" : "Fallen",
      contact ? "By " + contact.opponent + " · XP kept" : characterDisplayName(), { yard, penalty });
    saveProgress();
    sendOnlineMessage({ kind: "state", state: serializePlayerState() });
  }

  function revive({ yard, penalty }) {
    startPassage("rise", yard.name, "Return to the living", { yard });
    const arena = localPlayerInArenaActivity();
    if (arena) endCrownringArenaActivity("defeat");
    else {
      player.health = player.maxHealth;
      player.guard = player.maxGuard;
      player.mana = player.maxMana;
      player.position.copy(yard.position);
      constrainExplorationPlayer();
      parkHorseNear(player.position);
      brush.clear();
      kitEffects.clear();
      if (penalty) player.passage.guidance = "Level " + penalty.level + " · Lost " + penalty.lost + " XP";
    }
    player.invulnTimer = 2;
    player.group.position.copy(player.position);
    player.group.position.y = explorationGroundWorldY(player.position.x, player.position.z);
    game.cameraYaw = player.yaw = player.group.rotation.y = yard.yaw;
    game.cameraPitch = VALLEY_PITCH;
    updateCamera(1);
    saveProgress();
    sendOnlineMessage({ kind: "state", state: serializePlayerState() });
  }

  function advancePassage(dt) {
    let stage = player.passage;
    const quiet = quietMotion.checked;
    if (stage.kind === "arrival" && (movementInputX() || movementInputZ() || player.attacking)) {
      finishPassage();
      return;
    }
    stage.time += dt;
    if (stage.time >= passageDuration[stage.kind]) {
      if (stage.kind !== "death") {
        finishPassage();
        return;
      }
      revive(stage);
      stage = player.passage;
    }
    player.group.position.y = explorationGroundWorldY(player.position.x, player.position.z);
    player.group.rotation.y = player.yaw;
    posePassage(player, stage.kind, stage.time, quiet);
    updateCharacterGrips(player);
    passage.paint(player.group.position, stage.kind, stage.time / passageDuration[stage.kind], quiet);
  }

  // Swept hit test for enemy projectiles vs a player: the projectile's travel
  // segment this frame is tested against a vertical capsule anchored at the
  // target's actual ground height (mirrors projectileSegmentHitsEnemy for
  // player arrows). Fixes elevated-terrain misses and inter-frame tunneling.
  function fireballSegmentHitsTarget(fireball, targetPosition, groundY, fromX, fromY, fromZ) {
    const to = fireball.group.position;
    const hitRadius = 0.78;
    const minY = groundY - 0.25;
    const maxY = groundY + 2.35;
    const dx = to.x - fromX;
    const dz = to.z - fromZ;
    const fx = fromX - targetPosition.x;
    const fz = fromZ - targetPosition.z;
    const a = dx * dx + dz * dz;
    const b = 2 * (fx * dx + fz * dz);
    const c = fx * fx + fz * fz - hitRadius * hitRadius;
    let tMin = 0;
    let tMax = 1;
    if (a < 0.000001) {
      if (c > 0) {
        return false;
      }
    } else {
      const disc = b * b - 4 * a * c;
      if (disc < 0) {
        return false;
      }
      const sqrtDisc = Math.sqrt(disc);
      tMin = Math.max(0, (-b - sqrtDisc) / (2 * a));
      tMax = Math.min(1, (-b + sqrtDisc) / (2 * a));
      if (tMin > tMax) {
        return false;
      }
    }
    const dy = to.y - fromY;
    if (Math.abs(dy) < 0.000001) {
      return fromY >= minY && fromY <= maxY;
    }
    let tEnter = (minY - fromY) / dy;
    let tExit = (maxY - fromY) / dy;
    if (tEnter > tExit) {
      const swap = tEnter;
      tEnter = tExit;
      tExit = swap;
    }
    return Math.max(tMin, tEnter) <= Math.min(tMax, tExit);
  }

  function updateFireballs(dt) {
    const activity = activeCombatActivity();
    for (let i = game.fireballs.length - 1; i >= 0; i -= 1) {
      const fireball = game.fireballs[i];
      if (activity && fireball.activityId !== activity.activityId) {
        continue;
      }
      fireball.life -= dt;
      const targetInfo = combatTargetById(fireball.targetId) || combatTargetById(online.localId);
      if (!targetInfo) {
        continue;
      }
      const targetGroundY = combatTargetGroundY(targetInfo);
      const homingTarget = tmpVec.copy(targetInfo.position);
      homingTarget.y = targetGroundY + 0.92;
      const desiredDirection = homingTarget.sub(fireball.group.position);
      if (desiredDirection.lengthSq() > 0.0001) {
        desiredDirection.normalize();
        const currentDirection = tmpVec2.copy(fireball.velocity).normalize();
        currentDirection.lerp(desiredDirection, clamp(fireball.turnRate * dt, 0, 0.055)).normalize();
        fireball.velocity.copy(currentDirection).multiplyScalar(fireball.speed);
      }
      const fromX = fireball.group.position.x;
      const fromY = fireball.group.position.y;
      const fromZ = fireball.group.position.z;
      fireball.group.position.addScaledVector(fireball.velocity, dt);
      if (wallBetween({x:fromX,z:fromZ},fireball.group.position)) {
        brush.burst(fireball.group.position,0xffe4af,4,"spark");
        removeProjectile(fireball);
        game.fireballs.splice(i,1);
        continue;
      }
      if (fireball.shell) {
        fireball.shell.rotation.y += dt * 7.5;
        fireball.shell.rotation.x += dt * 5.8;
        const pulse = 1 + Math.sin(clock.elapsedTime * 18 + i) * 0.14;
        fireball.shell.scale.setScalar(pulse);
        fireball.core.scale.setScalar(1.08 + Math.sin(clock.elapsedTime * 24 + i) * 0.2);
      } else {
        fireball.group.rotation.y = Math.atan2(-fireball.velocity.x, -fireball.velocity.z);
        fireball.group.rotation.x = Math.atan2(fireball.velocity.y, Math.hypot(fireball.velocity.x, fireball.velocity.z));
      }
      const impactColor = fireball.impactColor || 0xff7b2e;
      const impactSfx = fireball.impactSfx || "fireballImpact";

      if (fireballSegmentHitsTarget(fireball, targetInfo.position, targetGroundY + targetInfo.rise, fromX, fromY, fromZ)) {
        const hitDirection = tmpVec2.copy(fireball.velocity);
        hitDirection.y = 0;
        if (hitDirection.lengthSq() > 0.0001) {
          hitDirection.normalize();
        } else {
          hitDirection.copy(forwardFromYaw(player.yaw, hitDirection)).multiplyScalar(-1);
        }
        applyCombatTargetDamage(targetInfo, fireball.damage, fireball.guardDamage, hitDirection, 0.16);
        // A fatal hit can already have disposed the full volley.
        if (activity && activity !== activeCombatActivity()) return;
        spawnImpact(fireball.group.position, impactColor, 18, "hit");
        playPositionalSfx(impactSfx, fireball.group.position, 1.0, 70);
        broadcastOnlineEffect({ type: "impact", x: fireball.group.position.x, y: fireball.group.position.y, z: fireball.group.position.z, color: impactColor, count: 18, sfx: impactSfx, sfxIntensity: 1.0, sfxDistance: 70 });
        removeProjectile(fireball);
        game.fireballs.splice(i, 1);
        continue;
      }

      // Ground expiry against the terrain under the projectile, not absolute
      // y = 0 (which let shots fly invisibly beneath elevated landforms).
      if (fireball.life <= 0 || fireball.group.position.y < explorationGroundWorldY(fireball.group.position.x, fireball.group.position.z) + 0.16) {
        spawnImpact(fireball.group.position, impactColor, 10, "hit");
        playPositionalSfx(impactSfx, fireball.group.position, 0.7, 58);
        broadcastOnlineEffect({ type: "impact", x: fireball.group.position.x, y: fireball.group.position.y, z: fireball.group.position.z, color: impactColor, count: 10, sfx: impactSfx, sfxIntensity: 0.7, sfxDistance: 58 });
        removeProjectile(fireball);
        game.fireballs.splice(i, 1);
      }
    }
  }

  function updatePotions(dt) {
    const activity = activeCombatActivity();
    for (let i = game.potions.length - 1; i >= 0; i -= 1) {
      const potion = game.potions[i];
      if (activity && potion.activityId !== activity.activityId) {
        continue;
      }
      potion.position.y = explorationGroundWorldY(potion.position.x, potion.position.z);
      potion.group.position.y = potion.position.y;
      const distance = Math.hypot(player.position.x - potion.position.x, player.position.z - potion.position.z);
      animateBottle(potion, clock.elapsedTime, dt, distance, quietMotion.checked);
      if (distance < potion.pickupRadius) {
        const wantsStore = player.health >= player.maxHealth
          && !!storedPotionFromDrop(potion)
          && potionStorableNow(potion);
        if (wantsStore && !canStorePotionDrop(potion)) {
          if (!potion.storageNoticeCooldown || potion.storageNoticeCooldown <= 0) {
            potion.storageNoticeCooldown = 1.8;
            const unlockedSlots = unlockedPotionSlotCount();
            showBanner(unlockedSlots > 0 ? "Potion pouch full" : "Potion slot unlocks at level " + potionSlotUnlockLevel(0), 1.4);
          } else {
            potion.storageNoticeCooldown -= dt;
          }
          continue;
        }
        if (player.health >= player.maxHealth && !wantsStore) {
          continue;
        }
        if (isJoinedClient()) {
          if (!potion.pickupRequested) {
            potion.pickupRequested = true;
            sendOnlineMessage({
              kind: "potionPickup",
              potionId: potion.netId,
              store: wantsStore,
              inventoryCount: storedPotions().length,
              state: serializePlayerState()
            });
          }
          continue;
        }
        if (wantsStore) {
          const item = storedPotionFromDrop(potion);
          if (!storePotionItem(item)) {
            continue;
          }
          spawnImpact(potion.position, potionPickupColor(potion), 12, "boon");
          gathering.take(potion, player.group);
          scene.remove(potion.group);
          game.potions.splice(i, 1);
          continue;
        }
        const beforeHeal = player.health;
        player.health = potion.fullHeal ? player.maxHealth : Math.min(player.maxHealth, player.health + potionValue(potion,player.potionHealing));
        const healed = Math.ceil(player.health - beforeHeal);
        spawnImpact(player.position, potionPickupColor(potion), 18, "boon");
        playSfx("potion", potion.fullHeal ? 1.25 : 0.95);
        broadcastOnlineEffect({ type: "impact", x: player.position.x, y: 0, z: player.position.z, color: potionPickupColor(potion), count: 18, sfx: "potion" });
        showBanner(potion.fullHeal ? "Fully recovered" : "Recovered +" + healed);
        gathering.take(potion, player.group);
        scene.remove(potion.group);
        game.potions.splice(i, 1);
      } else if (isJoinedClient()) {
        potion.pickupRequested = false;
      }
    }
  }

  function endGame() {
    game.state = "over";
    overlayCopy.textContent = "The ring is quiet. Your stand ended on wave " + game.wave + ".";
    startButton.hidden = true;
    restartButton.hidden = false;
    overlay.classList.remove("hidden");
    document.exitPointerLock?.();
    updateQuestMap();
  }

  let followCamera = shoulderRig();
  let eyeView = false;
  let hands;

  function firstPersonActive() {
    return firstPersonMode.checked && !player.passage
      && (game.state === "playing" || game.state === "paused");
  }

  function firstPersonPitch() {
    return clamp(game.cameraPitch + SIGHT_OFFSET, AIM_PITCH_MIN, AIM_PITCH_MAX);
  }

  function turnCamera(yawDelta, pitchDelta) {
    const speed = lookSpeed.valueAsNumber / 100;
    game.cameraYaw -= yawDelta * speed;
    const nextPitch = game.cameraPitch - pitchDelta * speed;
    game.cameraPitch = firstPersonActive()
      ? clamp(nextPitch, AIM_PITCH_MIN - SIGHT_OFFSET, AIM_PITCH_MAX - SIGHT_OFFSET)
      : clamp(nextPitch, CAMERA_PITCH_MIN, CAMERA_PITCH_MAX);
  }

  function syncPerspectiveControls(enabled) {
    firstPersonMode.checked = enabled;
  }

  function changePerspective(enabled) {
    syncPerspectiveControls(enabled);
    writeSetting("ironhold-first-person", enabled);
    updateCamera(0);
    camera.updateMatrixWorld();
  }

  let nearView = false, drawZoom = 0;
  const foreground = [];
  function clearLens(group, radius, height) {
    if (group?.visible && blocksLens(camera.position, player.group.position, group.position, radius, height)) {
      foreground.push(group);
      group.visible = false;
    }
  }
  function valleyCameraFloor(x,z) {
    const {origin,radius}=game.exploration;
    if ((x-origin.x)**2+(z-origin.z)**2>(radius+.45)**2) return Infinity;
    return explorationGroundWorldY(x,z);
  }

  function updateCamera(dt) {
    if (!game.pointerActive && !player.passage) {
      if (keys.has("KeyZ")) game.cameraYaw += dt * 1.8;
      if (keys.has("KeyX")) game.cameraYaw -= dt * 1.8;
    }
    const mounted = isPlayerMounted();
    const first = firstPersonActive();
    // Move along the sight line after the nock, so taps leave the view still.
    const pull = smoothstep(.26, .95, player.draw?.power || 0);
    drawZoom = quietMotion.checked || first || player.passage ? 0
      : lerp(drawZoom, mounted ? .55 * pull : pull, 1 - Math.exp(-dt * (pull > drawZoom ? 12 : 6)));
    if (first !== eyeView) {
      eyeView = first;
      setPerspective(camera, reticleEl, first);
      if (!first) {
        // Discard the old orbit after moving or turning in first person.
        followCamera = shoulderRig();
        game.cameraPitch = clamp(game.cameraPitch, CAMERA_PITCH_MIN, CAMERA_PITCH_MAX);
        nearView = false;
      }
    }
    if (first) {
      nearView = true;
      const bob = mounted ? (game.exploration.horse.motion?.bob || 0) : 0;
      placeEyes(camera, player.group.position, game.cameraYaw, firstPersonPitch(), bob, player.character);
      return;
    }
    // Ease the shoulder, pitch limits and camera boom with the rider.
    // Outside a vault the anchor remains the simulation position.
    const vault = game.exploration.horse?.vault;
    const anchor = vault ? player.group.position : player.position;
    const progress = vault ? THREE.MathUtils.smoothstep(vault.elapsed, 0, vault.duration) : 1;
    const seat = mounted ? progress : 1 - progress;
    const pitch = lerp(clamp(game.cameraPitch, CAMERA_PITCH_MIN, CAMERA_PITCH_MAX),
      clamp(game.cameraPitch, CAMERA_PITCH_MOUNTED_MIN, CAMERA_PITCH_MOUNTED_MAX), seat);
    const stage = quietMotion.checked ? null : player.passage;
    const falling = stage?.kind === "death";
    const arrival = stage?.kind === "arrival";
    const blend = stage ? Math.abs((falling ? 0 : 1) - smoothstep(0, passageDuration[stage.kind], stage.time)) : 0;
    const air=game.exploration.sky?.air;
    const soaring=air && mounted ? 1 : 0;
    const headHeight = 3.24*soaring + lerp(1.35, 1.85, seat) + 2.85 * Math.tan(SIGHT_OFFSET) * drawZoom - (falling ? .62 : .22) * blend;
    const orbitDistance = 4.3*soaring + lerp(8.18, 9.69, seat) - 2.85 * drawZoom + (arrival ? 4 : -2.3) * blend;
    const shoulderX = lerp(CAMERA_SHOULDER_X, CAMERA_SHOULDER_X_MOUNTED, seat) * (1 - blend);
    // Look a little farther down the lane from the saddle so a small
    // ground target stays in sight over the crest of the mount.
    const tilt = pitch - seat * (soaring ? .087 : .105) - (arrival ? .2 : .06) * blend;
    cameraShoulderVec.set(shoulderX, headHeight - Math.sin(tilt) * orbitDistance, Math.cos(tilt) * orbitDistance);
    cameraShoulderVec.applyAxisAngle(up, game.cameraYaw + (arrival ? -.42 : .18) * blend);
    const anchorY = game.mode === "exploration"
      ? air?.y ?? explorationGroundWorldY(anchor.x, anchor.z)
      : 0;
    const jumpLift = (player.jump?.rise || 0) * (quietMotion.checked ? .18 : .65);
    const desired = tmpVec.set(anchor.x, anchorY + jumpLift, anchor.z).add(cameraShoulderVec);
    // Terrain clearance: keep the camera above the ground both at the player's
    // anchor and at the camera's own footprint (slopes can rise behind the
    // player). When the clamp lifts the camera, lift the look target by the
    // same amount so the requested view direction is preserved instead of
    // flattening out. The Crownring (floor at y 0) skips
    // the footprint sample because their floors do not follow the sampler.
    let minCameraY = anchorY + 0.75;
    if (game.mode === "exploration" && !localPlayerInSharedActivity()) {
      minCameraY = Math.max(minCameraY, explorationGroundWorldY(desired.x, desired.z) + 0.75);
    }
    let lookLift = 0;
    if (desired.y < minCameraY) {
      lookLift = minCameraY - desired.y;
      desired.y = minCameraY;
    }
    const look = tmpVec2.copy(anchor);
    if (game.mode === "exploration") {
      look.y = anchorY;
    }
    look.y += headHeight + lookLift + jumpLift;
    // Shift the look target by the same lateral shoulder offset (rotated into
    // the yaw frame) so the view axis is parallel-shifted over the right
    // shoulder instead of re-centering the character under the reticle.
    look.x += shoulderX * Math.cos(game.cameraYaw);
    look.z -= shoulderX * Math.sin(game.cameraYaw);
    const inValley = game.mode === "exploration" && !localPlayerInSharedActivity();
    const bounds = inValley ? (air ? null : game.valleyBounds) : game.arenaGroup.visible ? game.ringBounds : null;
    const eye = lerp(anchorY + headHeight + jumpLift, Math.max(anchorY + headHeight, player.group.position.y + 1.5), seat);
    const cave=currentCave();
    const ground=cave ? (x,z)=>insideCave(cave,{x,z},.65) ? explorationGroundWorldY(x,z) : Infinity
      : inValley ? valleyCameraFloor : null;
    const reach = followCamera(camera, look, desired, anchor, eye, bounds, ground, dt);
    nearView = reach < lerp(1.73, 3.8, seat) + (nearView ? .25 : 0);
  }

  function updateLights(dt, elapsed) {
    const sun = game.atmosphereLights?.sun;
    if (sun) {
      const texel = 100 / sun.shadow.mapSize.x;
      const x = Math.round(player.position.x / texel) * texel;
      const z = Math.round(player.position.z / texel) * texel;
      const y = player.group?.position.y ?? player.position.y;
      sun.target.position.set(x, y, z);
      sun.position.set(x - 44, y + 68, z - 32);
      sun.target.updateMatrixWorld();
    }
    if (game.arenaGroup.visible) game.gateArt.update(elapsed, game.enemies);
    if (game.explorationGroup?.visible) {
      game.exploration.waterways?.update(sceneryTime);
      game.exploration.moonGarden?.update(sceneryTime,progression.exploration.moonwake.best.length,player.position);
      for (const site of game.exploration.delves) site.art.update(sceneryTime,quietMotion.checked ? 1 : dt);
      game.exploration.lightGates?.(game.exploration.windRun,game.exploration.discovered);
      game.exploration.verge?.focus(player.position);
      game.exploration.woodland?.focus(player.position,economyMode.checked);
      for (const rotor of game.exploration.landmarkRotors) rotor.rotation.z=quietMotion.checked ? .34 : .34+sceneryTime*.37;
      for (const mark of game.exploration.lookouts) {
        if (mark.rotor) mark.rotor.rotation.z = elapsed * .42 + .18 * Math.sin(elapsed * .83);
        mark.spindle.position.y = mark.y + 0.16 * Math.sin(elapsed * 1.6);
        mark.spindle.rotation.y = elapsed;
        mark.lit.color.setHex(game.exploration.discovered.has(mark.id) ? 0x70ffe0 : mark.hue);
      }
    }
    for (const torch of game.torches) {
      const flicker = 0.85 + Math.sin(elapsed * 7.5 + torch.seed) * 0.11 + Math.sin(elapsed * 15.7 + torch.seed * 1.8) * 0.05;
      torch.light.intensity = 1.8 * flicker;
      // Keep the root of the flame seated in the bowl during a gust.
      const height = 1 + (flicker - .85) * 1.46;
      const lean = .16 * Math.sin(elapsed * 5.8 + torch.seed) + .12 * Math.sin(elapsed * 2.3);
      torch.flame.rotation.z = lean;
      torch.flame.scale.set(1.47 - height * .47, height, 1);
      torch.flame.position.x = torch.light.position.x - .275 * height * Math.sin(lean);
      torch.flame.position.y = 2.805 + .275 * height * Math.cos(lean);
    }
  }

  function updateDayNightClock() {
    const now = performance.now();
    if (simulationActive()) {
      // Unlike combat's clamped dt, this keeps the sky's pace at low FPS.
      // Joiners stop predicting shortly after snapshots stop.
      const end = isJoinedClient() ? Math.min(now, daySyncedAt + DAY_CYCLE_PREDICTION_SECONDS * 1000) : now;
      const start = isJoinedClient() ? Math.max(dayTickAt, daySyncedAt) : dayTickAt;
      dayClock.advance(Math.max(0, Math.min(1, (end - start) / 1000)));
    }
    dayTickAt = now;
  }

  function renderDayNightAtmosphere() {
    if (!dayNightSystem) return;
    const groundY = !game.arenaGroup.visible ? explorationGroundWorldY(player.position.x, player.position.z) : 0;
    // A player-centered sky cannot be left behind while crossing the valley.
    const air=game.exploration.sky?.air;
    const horizonY=air ? Math.min(air.y,cloudLine*.72) : groundY;
    game.skyGroup.position.set(player.position.x, horizonY+4, player.position.z);
    // Keep the foot of the panorama below the valley when looking down
    // from a summit. The sun, flock and airborne sky keep their own height.
    game.ridgeline.position.y=game.ridgeline.userData.baseY-(air ? 0 : Math.max(0,groundY-5));
    const biome = biomeAt(player.position.x - game.exploration.origin.x, player.position.z - game.exploration.origin.z);
    const cave=currentCave();
    if (cave) {
      dayNightSystem.update({outdoor:false});
      game.skyGroup.visible=false;
      flock.update(sceneryTime,false);
      scene.background.setHex(cave.plan.mist);
      scene.fog.color.copy(scene.background);
      // Let the far bank and exit of a wide chamber show through the mist.
      const room=caveSection(cave.plan,cave.z-player.position.z);
      scene.fog.density=.031-.009*clamp((room.width-6)/14,0,1);
      const {hemi,sun,rim}=game.atmosphereLights;
      hemi.color.setHex(0xc5dcff);
      hemi.groundColor.setHex(cave.plan.rock);
      hemi.intensity=1.12;
      sun.intensity=.48;
      rim.color.setHex(cave.plan.glow);
      rim.intensity=1.1;
      daylightReadout.hidden=true;
      return;
    }
    if (!game.skyGroup.visible) {
      game.skyGroup.visible=true;
      scene.fog.density=VALLEY_FOG_DENSITY;
    }
    // The stadium holds a warm late-afternoon sky while the valley clock
    // continues to run. A brighter horizon keeps projectiles legible.
    const night = dayClock.phase >= .60 && dayClock.phase < .94;
    flock.update(sceneryTime, !game.arenaGroup.visible && !night && !quietMotion.checked);
    dayNightSystem.update({
      phase: game.arenaGroup.visible ? 0.456 : dayClock.phase,
      position: player.position,
      outdoor:true,
      elapsed: clock.elapsedTime,
      animate: game.state === "playing" && !quietMotion.checked,
      fireflyStrength: game.mode === "exploration" && !localPlayerInSharedActivity()
        ? biome === "swamp" || biome === "briar" || biome === "heath" ? 1 : biome === "meadow" || biome === "glass" ? 0.65 : 0
        : 0
    });
    // Hide the moment the cloud deck passes the camera in a bank of mist.
    const mist=air ? 1-smoothstep(1,10,air.rising ? 0 : Math.abs(air.y-cloudLine)) : 0;
    scene.fog.density=VALLEY_FOG_DENSITY+mist*.079;
    game.ridgeline.visible=!(air?.y>=cloudLine && !air.rising);
    game.ridgeline.material.color.copy(materials.cloud.color);
    if (daylightReadout && dayPhaseLabel) {
      daylightReadout.hidden = !!currentDelve() || game.mode !== "exploration" || !sessionIsActive();
      const phase = describeDayPhase(dayClock.phase);
      if (dayHudPhase !== phase.key) {
        daylightReadout.dataset.phase = phase.key;
        dayPhaseLabel.textContent = phase.label;
        dayHudPhase = phase.key;
      }
    }
  }

  // Use the same ground-plane ranges as the hit resolver. The cue only
  // appears in a fight, so the exploration HUD stays quiet.
  function updateCombatCue(tuning) {
    let nearest = Infinity, tip = false, mark = 0, inBurst = false, opening = 0;
    let followTime = 0, followDot = .8;
    let combo = null, comboDot = .86;
    let boltDistance = Infinity, boltBlocked = false, guardRecovering = false;
    const key = player.character;
    const horse = isPlayerMounted() && !game.exploration.sky?.air && game.exploration.horse;
    const thrustBase = key === "sentinel" && sweepProfile("thrust", tuning);
    const thrust = horse ? mountedSweep(thrustBase, "thrust") : thrustBase;
    const f = forwardFromYaw(game.cameraYaw, tmpVec);
    const deck=game.exploration.sky?.combat;
    for (const enemy of deck?.targets ?? game.enemies) {
      if (enemy.dead || !enemyMatchesActiveCombat(enemy)) continue;
      const dx = enemy.position.x - player.position.x, dz = enemy.position.z - player.position.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > 22 * 22 || (!deck && wallBetween(enemy.position,player.position))) continue;
      const d = Math.sqrt(d2);
      nearest = Math.min(nearest, d);
      const dot = (dx * f.x + dz * f.z) / Math.max(.001, d);
      const covered = crestCovers(enemy, dx, dz, d);
      if (tuning.kit && dot > comboDot && enemy.combos && !covered) {
        const active = enemy.combos.get(online.localId);
        if (active?.affix === tuning.kit.affix) {
          combo = active;
          comboDot = dot;
        }
      }
      if (key === "wizard" && dot > .8 && d < boltDistance) {
        boltDistance = d;
        boltBlocked = covered;
        // Only a partner can land a fresh hit during this brief opening.
        guardRecovering = enemy.vanguard && player.attackKind === "burst"
          && enemy.stunned > 0 && enemy.stunned <= CREST_BURST_STUN;
      }
      if (key === "wizard" && enemy.sparkTime > 0 && !covered) {
        const close = d <= burstRadius + enemy.radius;
        if (close && !inBurst) mark = 0;
        inBurst ||= close;
        if (close === inBurst) mark = Math.max(mark, enemy.sparkTime);
      }
      if (thrust && !covered && d >= TIP_DISTANCE && inSweep(thrust, d, dot, enemy.radius)) tip = true;
      if (dot > 0 && enemy.openTime > 0) opening = Math.max(opening, enemy.openTime);
      if (!covered && dot > followDot && enemy.followUp && enemy.followUp.id !== online.localId) {
        followDot = dot;
        followTime = enemy.followUp.time;
      }
    }
    const ranged = key === "wizard" || key === "ranger";
    const grounded = !atBell() && (!game.exploration.sky?.air || !!deck);
    const fullRun = horse?.run?.fill === 1;
    const spent = (key === "wizard" && player.mana < tuning.lightningManaCost) ||
      (key === "ranger" && player.mana < tuning.arrowFocusCost);
    chargeCue.hidden = !horse;
    if (horse) {
      const gift = charges[horse.mountId];
      const label = !fullRun ? "Gallop " + runDistance + " m to strike" : spent ? "Weak shot · Rest" : gift.name + " · Ready";
      if (chargeText.textContent !== label) {
        chargeText.textContent = label;
        chargeCue.style.color = "#" + gift.color.toString(16);
      }
      chargeFill.style.transform = "scaleX(" + (horse.run?.fill || 0).toFixed(2) + ")";
    }
    const fighting = grounded && (localPlayerInSharedActivity() || nearest < (ranged ? 22 : 15) || player.riposteTime > 0);
    combatCue.hidden = !fighting;
    const charged = key === "knight" ? player.riposteTime > 0
      : key === "ranger" ? player.draw?.power === 1 : key === "sentinel" && tip;
    const overload = !horse && key === "wizard" && inBurst && player.mana >= tuning.burstManaCost && !player.secondaryCooldown;
    attackIcon.classList.toggle("empowered", horse ? fullRun && !spent : key === "ranger" ? charged && player.draw.kind === "arrow" : fighting && charged);
    potionIcon.classList.toggle("empowered", charged && player.draw?.kind === "pierce");
    payoffIcon.classList.toggle("empowered", charged && player.draw?.kind === "heartseeker");
    blockIcon.classList.toggle("empowered", player.parryWindow > 0 || overload);
    // Keep long-range draws readable even beyond the combat HUD's radius.
    reticleEl.classList.toggle("drawing", grounded && !!player.draw);
    if (player.draw) reticleEl.style.setProperty("--draw-gap", (11 + 12 * (1 - player.draw.power)).toFixed(1) + "px");
    reticleEl.classList.toggle("full-draw", grounded && key === "ranger" && charged);
    reticleEl.classList.toggle("overload", fighting && overload);
    if (!fighting) return;

    let label, fill = 1, tone = "ready";
    if (horse) {
      label = player.draw ? "Release to shoot" : "Dismount for skills";
      fill = player.draw?.power ?? 1;
      tone = "base";
    } else if (key === "knight" && charged) {
      label = "Riposte · Strike now";
      fill = player.riposteTime / RIPOSTE_TIME;
    } else if (overload) {
      label = "Burst now · +30";
      fill = mark / SPARK_TIME;
      tone = "spark";
    } else if (followTime > 0) {
      label = "Follow up · +" + FOLLOW_GAIN + " each";
      fill = followTime / FOLLOW_TIME;
      tone = "team";
    } else if (combo) {
      const echo = combo.affix === "echo";
      const next = echo ? (key === "ranger" ? "Full draw" : "Repeat hit") : {knight:"Bash", wizard:"Bolt", ranger:"Flaming Arrow", sentinel:"Thrust"}[key];
      label = next + (echo ? " · +13" : " · +19");
      fill = combo.time / (echo ? 2.4 : 3);
      tone = echo ? "spark" : "team";
    } else if (guardRecovering && opening <= CREST_BURST_STUN) {
      label = "Guard recovering";
      tone = "caution";
    } else if (opening) {
      label = "Opening · +50%";
      fill = opening / OPEN_TIME;
    } else if (key === "knight") {
      label = player.parryWindow > 0 ? "Parrying" : player.parryRecovery > 0 ? "Parry recovering" : player.blocking ? "Guard up" : "Parry ready";
      fill = player.parryWindow > 0 ? player.parryWindow / PARRY_WINDOW : 1 - player.parryRecovery / PARRY_RECOVERY;
      if (!player.parryWindow) tone = "base";
    } else if (key === "sentinel") {
      label = tip ? "Long reach · +65%" : nearest < TIP_DISTANCE ? "Shove for reach" : "Line up a thrust";
      if (!tip) tone = "base";
    } else if (key === "ranger") {
      if (handheldMode && !player.draw) {
        combatCue.hidden = true;
        return;
      }
      const blocked = player.draw?.blocked && player.draw.tension === 1;
      const basic = player.draw?.kind === "arrow";
      label = !player.draw ? "Hold to draw" : charged ? (basic ? "Full draw · Free" : "Full draw")
        : blocked ? "Stand still for full draw" : basic && player.mana < tuning.arrowFocusCost ? "Hold for free shot" : "Release to fire";
      fill = player.draw?.power || 0;
      if (!charged) tone = blocked ? "caution" : "base";
    } else if (boltBlocked && !inBurst) {
      label = "Shield up · Flank or wait";
      tone = "caution";
    } else if (mark) {
      label = player.mana < tuning.burstManaCost ? "Rest for Burst" : !inBurst ? "Close in or switch" : "Burst recovering";
      fill = mark / SPARK_TIME;
      tone = "spark";
    } else {
      const low = player.mana < tuning.lightningManaCost;
      label = low ? "Rest for Magica" : nearest > QUICK_RANGE && Number.isFinite(nearest) ? "Close to " + QUICK_RANGE + " m" : "Bolt to mark";
      tone = low ? "caution" : "base";
    }
    if (cueLabel.textContent !== label) cueLabel.textContent = label;
    combatCue.dataset.tone = tone;
    cueFill.style.transform = "scaleX(" + clamp(fill, 0, 1).toFixed(3) + ")";
  }

  function delveStatus(inside) {
    const foes = inside.remaining ? inside.remaining + (inside.remaining === 1 ? " foe" : " foes") : inside.paid ? "Cleared" : "Claim altar";
    const secret = inside.mask === 3 ? hasDelveGear(inside.plan.theme) ? "Cache found" : "Vault open"
      : (inside.mask ? "1" : "0") + "/2 seals" + (inside.seconds ? " · " + Math.ceil(inside.seconds) + "s" : "");
    return (inside.rank ? "Rematch " + inside.rank + " · " : "") + foes + " · " + secret;
  }

  function updateHud() {
    updateCrownBalance();
    // In rooms the world keeps moving during a conversation.
    if (marketRoot.open && !canTradeWith(tradingWith)) closeQuestDialog(false);
    if (marketRoot.open && tradeAvailability !== gearAvailability()) {
      tradeAvailability = gearAvailability();
      market.refresh(currentMarket());
    }
    const mode = online.combatRules[0];
    roomCombatHud.hidden = !online.connected || mode === "coop";
    if (!roomCombatHud.hidden) {
      const protectedHere = !roomCombatant(online.localId);
      let status = protectedHere ? "Protected" : "Active";
      if (pvpBoardAvailable()) {
        if (online.pvpBoard.winner) status = "Round over";
        else if (!online.pvpBoard.round) status = "Waiting for host";
      }
      const scores = padLabels ? " · L3 for scores" : handheldMode ? "" : " · B for scores";
      const label = roomCombatModes[mode].label + " · " + status + (pvpBoardAvailable() ? scores : "");
      roomCombatHud.dataset.protected = String(protectedHere);
      if (roomCombatHud.textContent !== label) roomCombatHud.textContent = label;
    }
    const hpPct = clamp(player.health / player.maxHealth, 0, 1);
    hud.classList.toggle("low-health", hpPct <= 0.25);
    hud.classList.toggle("recovering", player.recovering && hpPct < 1);
    const key = characterKey(player.character);
    const wizard = key === "wizard";
    const ranger = key === "ranger";
    const sentinel = key === "sentinel";
    const usesMana = wizard || ranger || sentinel;
    const resourceValue = usesMana ? player.mana : player.guard;
    const resourceMax = usesMana ? player.maxMana : player.maxGuard;
    const guardPct = clamp(resourceValue / resourceMax, 0, 1);
    healthFill.style.transform = "scaleX(" + hpPct.toFixed(3) + ")";
    healthFill.parentElement.style.setProperty("--remaining", hpPct.toFixed(3));
    guardFill.style.transform = "scaleX(" + guardPct.toFixed(3) + ")";
    healthText.textContent = Math.ceil(player.health);
    // Never show a ready shot's cost if the next release would be weak.
    guardText.textContent = wizard || ranger ? Math.floor(resourceValue) : Math.ceil(resourceValue);
    const inside = currentDelve();
    const cave=currentCave();
    trialReadout.hidden = !localPlayerInArenaActivity() && !inside && !cave;
    if (cave) {
      trialReadout.textContent = raidText(cave,caveGuardian(cave));
    } else if (inside) {
      trialReadout.textContent = delveStatus(inside);
    } else if (!trialReadout.hidden) {
      const ring = game.exploration.arenaActivity;
      const names = ring.sigils.map(id => {
        if (id === "ward" && !ring.ward) return "Ward spent";
        if (id === "echo" && !isJoinedClient()) return "Thunder " + ((ring.strikes.get(online.localId) || 0) % 3) + "/3";
        return sigils[id].name;
      });
      if (ring.oath) names.push("Oath");
      if (ring.untouched) names.push("Flawless");
      trialReadout.textContent = names.join("  ·  ");
    }
    waveLabel.textContent = localPlayerInArenaActivity()
      ? "Crownring " + Math.max(1, game.wave)
      : cave ? cave.plan.name
      : inside ? inside.plan.shortName
      : game.mode === "exploration" ? "Explore" : "Wave " + Math.max(1, game.wave);
    const level = getCharacterLevel();
    waveLabel.hidden = game.mode === "exploration" && !localPlayerInArenaActivity() && !cave && !inside;
    levelText.textContent = level;
    xpReadout.hidden = game.mode !== "exploration";
    kitReadout.hidden = game.mode !== "exploration";
    updatePotionInventoryUi();
    const tuning = combatTuningFor();
    if (game.mode === "exploration") {
      const xp = getCharacterProgress().xp;
      const levelBaseXp = xpForLevel(level);
      const nextLevelXp = xpForLevel(level + 1);
      const xpIntoLevel = Math.max(0, xp - levelBaseXp);
      const xpSpan = Math.max(1, nextLevelXp - levelBaseXp);
      const xpPct = Number.isFinite(xpSpan) ? clamp(xpIntoLevel / xpSpan, 0, 1) : 1;
      xpFill.style.transform = "scaleX(" + xpPct.toFixed(3) + ")";
      xpPercent.textContent = level === maxLevel ? "Max" : Math.floor(xpPct * 100) + "%";
      xpReadout.title = level === maxLevel ? "Max level" : xpIntoLevel + " / " + xpSpan + " XP to level " + (level + 1);
      kitText.textContent = currentKitText();
      kitReadout.title = currentKitTooltip(tuning);
    } else {
      xpFill.style.transform = "scaleX(0)";
      kitText.textContent = "";
      kitReadout.title = "";
    }
    updateAbilityLocks();
    potionIcon.classList.toggle("queued", player.queuedSkill === "special");
    utilityIcon.classList.toggle("queued", player.queuedSkill === "utility");
    payoffIcon.classList.toggle("queued", player.queuedSkill === "payoff");
    const onFoot = !isPlayerMounted();
    attackIcon.classList.toggle("active", player.draw?.kind === "arrow" || player.attacking && (player.attackKind === "slash" || player.attackKind === "lightning" || player.attackKind === "arrow" || player.attackKind === "thrust"));
    blockIcon.classList.toggle("active", wizard ? player.attacking && player.attackKind === "burst" : ranger ? player.rollTimer > 0 : sentinel ? player.attacking && player.attackKind === "shove" : player.blocking);
    blockIcon.classList.toggle("ready", onFoot && ((wizard && hasAbility("burst") && !player.attacking && player.secondaryCooldown <= 0 && player.mana >= tuning.burstManaCost)
      || (ranger && hasAbility("roll") && player.secondaryCooldown <= 0 && player.mana >= tuning.rollFocusCost)
      || (sentinel && hasAbility("shove") && !player.attacking && player.secondaryCooldown <= 0 && player.mana >= tuning.shoveVigorCost)));
    potionIcon.classList.toggle("active", player.draw?.kind === "pierce" || player.attacking && (wizard ? false : ranger ? player.attackKind === "pierce" : sentinel ? player.attackKind === "moulinet" : player.attackKind === "bash"));
    potionIcon.classList.toggle("ready", onFoot && (wizard
      ? hasAbility("potion") && player.potionCooldown <= 0
      : ranger
      ? hasAbility("pierce") && !player.attacking && player.attackCooldown <= 0 && player.mana >= tuning.pierceFocusCost
      : sentinel
      ? hasAbility("moulinet") && !player.attacking && player.attackCooldown <= 0 && player.mana >= tuning.moulinetVigorCost
      : hasAbility("bash") && !player.attacking && player.attackCooldown <= 0 && player.guard >= tuning.bashGuardCost));
    updateCombatCue(tuning);
    updateCooldownOverlay(blockIcon.querySelector(".cooldown-fill"), blockIcon.querySelector(".cooldown-time"),
      key === "knight" ? 0 : player.secondaryCooldown, wizard ? 1.15 : ranger ? 0.95 : 0.9);
    updateCooldownOverlay(potionIcon.querySelector(".cooldown-fill"), potionIcon.querySelector(".cooldown-time"),
      wizard ? player.potionCooldown : 0, player.potionCooldownMax);
    const resolveActive = !wizard && !ranger && !sentinel && player.resolveTimer > 0;
    const utilityAffordable = wizard ? player.mana >= tuning.frostbindManaCost : ranger ? player.mana >= tuning.partingFocusCost : sentinel ? player.mana >= tuning.hookVigorCost : true;
    const payoffAffordable = wizard ? player.mana >= tuning.stormcrownManaCost : ranger ? player.mana >= tuning.heartseekerFocusCost : sentinel ? player.mana >= tuning.skewerVigorCost : player.guard >= tuning.sweepGuardCost;
    utilityIcon.classList.toggle("active", resolveActive || (player.attacking && (player.attackKind === "frostbind" || player.attackKind === "parting" || player.attackKind === "hook")));
    utilityIcon.classList.toggle("empowered", onFoot && resolveActive);
    utilityIcon.classList.toggle("ready", onFoot && hasAbility(utilityAbilityId(key)) && player.utilityCooldown <= 0 && utilityAffordable && !((wizard || sentinel) && player.attacking));
    payoffIcon.classList.toggle("active", player.draw?.kind === "heartseeker" || player.attacking && (player.attackKind === "sweep" || player.attackKind === "stormcrown" || player.attackKind === "heartseeker" || player.attackKind === "skewer"));
    payoffIcon.classList.toggle("ready", onFoot && hasAbility(payoffAbilityId(key)) && player.payoffCooldown <= 0 && !player.attacking && player.attackCooldown <= 0 && payoffAffordable);
    updateCooldownOverlay(utilityCooldownFill, utilityCooldownTime,
      resolveActive ? 0 : player.utilityCooldown,
      wizard ? tuning.frostbindCooldown : ranger ? tuning.partingCooldown : sentinel ? tuning.hookCooldown : tuning.resolveCooldown,
      resolveActive ? player.resolveTimer : 0);
    updateCooldownOverlay(payoffCooldownFill, payoffCooldownTime,
      player.payoffCooldown,
      wizard ? tuning.stormcrownCooldown : ranger ? tuning.heartseekerCooldown : sentinel ? tuning.skewerCooldown : tuning.sweepCooldown);
    updateHandheldHud();
  }

  let hudUpdateIn = 0, pauseUpdateIn = 0;

  function updateAttackInput() {
    if (player.secondaryBuffer > 0 && (!player.attacking || player.attackHitDone)) {
      player.secondaryBuffer = 0;
      if (canUseHandheldControls()) startSecondaryAbility();
    }
    const skill = player.queuedSkill;
    if (skill) {
      if (!canUseHandheldControls() || !abilityReadyForUse() || player.blocking || player.rollTimer > 0) {
        player.queuedSkill = null;
      } else if (!skillWaitsForPrimary(player, skill)) {
        // Consume once, before held attack repeats. The original handler checks
        // resources and aim at cast time and sends the only online action.
        player.queuedSkill = null;
        performPlayerAction(skill);
      }
    }
    if (!player.draw && (handheldInput?.state.attackHeld || holdingBow("arrow"))
        && canUseHandheldControls() && !player.attacking && player.attackCooldown <= 0) {
      startAttack();
    }
  }

  function simulateCombat(dt) {
    brush.advance(dt);
    kitEffects.update(dt);
    if (player.bondCooldown > 0) player.bondCooldown -= dt;
    for (const remote of online.remotePlayers.values()) if (remote.bondCooldown > 0) remote.bondCooldown -= dt;
    updateAttackInput();
    const joinedWorld = isJoinedClient();
    if (player.passage) advancePassage(dt);
    if (!player.passage) updatePlayer(dt);
    if (!player.passage && game.mode === "exploration" && !localPlayerInSharedActivity() && !game.exploration.sky?.air) {
      updateTrails(dt);
      updateWildSites(dt);
      const collected = game.exploration.crownDrops.update(dt, player, isPlayerMounted(), quietMotion.checked);
      if (collected) {
        payCrowns(collected);
        playSfx("crowns");
        saveProgress();
      }
    }
    if (!nearView) brush.hero(player, isPlayerMounted());
    if (joinedWorld) {
      if (game.mode === "exploration") {
        updateExplorationNpcs(dt);
      }
      updateRemoteWorldActors(dt);
    } else {
      updateEnemies(dt);
    }
    updatePlayerProjectiles(dt);
    if (!joinedWorld) {
      updateFireballs(dt);
    }
    for (const shot of game.playerProjectiles) brush.projectile(shot);
    for (const shot of game.fireballs) brush.projectile(shot);
    for (const enemy of game.enemies) {
      if (enemy.state === "attack" && !enemy.stunned && !enemy.dead && enemy.group.visible) {
        brush.enemy(enemy, STRIKE_AT[enemy.attackType]);
      }
    }
    if (!player.passage && !game.exploration.sky?.air) updatePotions(dt);
  }

  function stepCombat(dt) {
    const steps = Math.max(1, Math.ceil(dt * 30));
    for (let i = 0; i < steps && !atBell() && simulationActive(); i++) {
      simulateCombat(dt / steps);
    }
  }

  // Browsers stop animation frames when the host switches tabs. Keep the
  // room ticking without rendering, subject to background timer throttling.
  let hiddenRoomTimer;
  function syncRoomVisibility() {
    window.clearInterval(hiddenRoomTimer);
    if (document.hidden && online.topic) {
      hiddenRoomTimer = window.setInterval(() => {
        if (!document.hidden || !online.connected || !simulationActive()) return;
        const dt = Math.min(clock.getDelta(), .15);
        updateDayNightClock();
        stepCombat(dt);
        if (game.mode === "exploration") updateDelves(dt);
        updateOnline(dt);
      }, 100);
    }
  }

  function tick() {
    const frameStartedAt = networkDebug.visible ? performance.now() : 0;
    requestAnimationFrame(tick);
    // Use bounded substeps to keep attacks responsive at low frame rates.
    // Bound catch-up to avoid skipping telegraphs after a suspended tab.
    const dt = Math.min(clock.getDelta(), 0.1);
    padInput.update(dt);
    if (sessionLoad.active) {
      const rendered = sessionLoad.advance(() => drawFrame(dt, frameStartedAt));
      if (rendered && sessionIsActive() && game.mode === "exploration") writeProgressionToStorage();
      if (!sessionLoad.active) updateHandheldVisibility();
      return;
    }
    drawFrame(dt, frameStartedAt);
  }

  function drawFrame(dt, frameStartedAt) {
    // The title screen completely covers the canvas. Avoid drawing the
    // world (and rebuilding its shadows) while the player is in setup.
    if (game.state === "menu") { updateAmbienceAndMusic(); return; }
    if (game.state === "playing" && !quietMotion.checked) sceneryTime += dt;
    weather.update(sceneryTime);
    updateDayNightClock();
    handheldInput?.update();
    updateHandheldVisibility();

    syncBell();
    if (game.state === "playing") {
      if (game.arenaGroup.visible && !quietMotion.checked) game.crowd.update(dt, game.kills, game.wave);
      gathering.update(dt);
    }
    // Solo players can read safely. A shared valley continues in real time.
    if (game.state === "playing" && (atBell() || ((signs.active || visit.active || !questDialog.hidden) && !online.role))) {
      if (game.dialogNpc) poseVillager(game.dialogNpc, dt, false, true, game.dialogVoiceKey);
      brush.advance(dt);
      kitEffects.update(dt);
      updateOnline(dt);
      updateAudio();
      updateCamera(dt);
      updateEnemyHealthBillboards();
    } else if (game.state === "playing") {
      stepCombat(dt);
      updateCompass();
      if (game.mode === "exploration") {
        updateDelves(dt);
        if (player.passage || localPlayerInSharedActivity() || game.exploration.sky?.air) {
          game.exploration.duties?.interrupt();
          game.exploration.brood?.interrupt();
        }
        if (game.exploration.sky?.air) {
          updateHorse(dt);
          updateTalkPrompt();
        } else if (!player.passage && !localPlayerInSharedActivity()) {
          updateExplorationGoals();
          updateQuestItems(dt);
          updateBrood(dt);
          updateDuties(dt);
          gatherTreasure();
          updateHerbNodes(dt);
          for (const bench of game.exploration.potionBenches) {
            animateBench(bench, sceneryTime, dt, game.activeBench === bench);
          }
          updateHorse(dt);
          updateTalkPrompt();
        } else {
          talkPrompt.hidden = true;
        }
        game.questMapTimer -= dt;
        if (game.questMapTimer <= 0) {
          game.questMapTimer = QUEST_MAP_UPDATE_INTERVAL;
          updateQuestMap();
        }
        game.saveTimer += dt;
        if (game.saveTimer >= 4) {
          game.saveTimer = 0;
          saveProgress();
        }
      }
      movementFeedback(player, isPlayerMounted() ? game.exploration.horse : null,
        Math.hypot(player.velocity.x, player.velocity.z));
      updateOnline(dt);
      for (const remote of online.remotePlayers.values()) {
        if (remote.playing) brush.hero(remote, remote.mounted);
      }
      updateAudio();
      updateCamera(dt);
      updateEnemyHealthBillboards();
      hudUpdateIn -= dt;
      if (hudUpdateIn <= 0) {
        hudUpdateIn = 1 / 15;
        updateHud();
      }
      renderNetworkDebugPanel();
      if (game.bannerTime > 0) {
        game.bannerTime -= dt;
        if (game.bannerTime <= 0) {
          banner.classList.remove("visible");
        }
      }
      if (!player.passage) updateActivityResult(dt);
    } else {
      if (simulationActive()) {
        stepCombat(dt);
        if (game.mode === "exploration") updateDelves(dt);
        updateOnline(dt);
        updateRoomJournal(dt);
        pauseUpdateIn -= dt;
        if (pauseUpdateIn <= 0) {
          pauseUpdateIn = .25;
          updatePause();
        }
        updateEnemyHealthBillboards();
      }
      talkPrompt.hidden = true;
      updateAudio();
      updateCamera(dt);
      renderNetworkDebugPanel();
    }
    const sky=game.exploration.sky;
    if (game.state === "playing" && !minimapPanel.hidden && !(sky?.air?.y >= cloudLine)) {
      minimap.turn(game.cameraYaw);
    }
    if (sky) {
      sky.hud(game.mode==="exploration" && !localPlayerInSharedActivity() && canUseHandheldControls(),handheldMode,game.exploration.horse,padLabels);
      if (sky.air) sky.render(sceneryTime,dt,camera,game.exploration.horse);
    }
    updateLights(dt, sceneryTime);
    renderDayNightAtmosphere();
    if (signs.active && localPlayerInSharedActivity()) signs.close(false);
    if (visit.active && localPlayerInSharedActivity()) leaveInterior(false);
    if (visit.active) {
      visit.tick(dt, camera.aspect, quietMotion.checked, padLabels ? padInput.indoor : null, padLabels);
      return;
    }
    const renderStartedAt = frameStartedAt ? performance.now() : 0;
    const mount = isPlayerMounted() && game.exploration.horse.group;
    updateFollower(player,selectedFamiliar(progression.exploration),!!mount,dt);
    for (const remote of online.remotePlayers.values()) updateFollower(remote,remote.familiarId,remote.mounted,dt);
    const riderVisible = player.group.visible, mountVisible = mount && mount.visible;
    if (nearView) {
      player.group.visible = false;
      if (mount && !eyeView) mount.visible = false;
    }
    if (game.explorationGroup?.visible) {
      game.exploration.churchyards.update(player.position);
      for (const npc of game.npcs) clearLens(npc.group, .78, 2.9);
      if (!mount) clearLens(game.exploration.horse?.group, sky?.air?.foot ? 3 : 1.1, 3.5);
    }
    if (eyeView) {
      for (const remote of online.remotePlayers.values()) {
        clearLens(remote.group, .56, 2.5);
        clearLens(remote.horse?.group, .85, 3.5);
      }
    }
    stampShadows(game,player,online,game.explorationGroup?.visible ? explorationGroundWorldY : null);
    brush.draw(camera);
    let equipment;
    if (eyeView && (!sky?.air || sky.air.foot) && !game.exploration.horse?.vault) {
      hands ??= createFirstPersonHands({ materials, makeBox, makeCylinder, makeCone, buildWeaponModel });
      hands.update(player, equippedWeapon(), camera.aspect, game.state === "playing" ? dt : 0,
        sceneryTime, quietMotion.checked);
      equipment = hands;
    }
    const hideValley=game.explorationGroup?.visible && sky?.air?.y>=cloudLine && !sky.air.rising;
    if (hideValley) game.explorationGroup.visible=false;
    printScene(scene, camera, economyMode.checked, equipment);
    if (hideValley) game.explorationGroup.visible=true;
    for (const group of foreground) group.visible = true;
    foreground.length = 0;
    player.group.visible = riderVisible;
    if (mount) mount.visible = mountVisible;
    if (frameStartedAt) recordFramePerformance(frameStartedAt, performance.now() - renderStartedAt);
  }

  function canUseHandheldControls() {
    return !sessionLoad.active && (!player.passage || player.passage.kind === "arrival") && !signs.active && !visit.active && !handheldIsPortrait() && game.state === "playing" && !atBell() && questDialog.hidden && benchDialog.hidden
      && !chat.open && completionScreen.hidden && handheldJournal.hidden;
  }

  function movementInputX() {
    return clamp((keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0)
      - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) + (handheldInput?.state.x || 0) + padInput.move.x, -1, 1);
  }

  function movementInputZ() {
    return clamp((keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0)
      - (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) + (handheldInput?.state.z || 0) + padInput.move.z, -1, 1);
  }

  function enableHandheldMode() {
    if (handheldMode) return;
    handheldMode = true;
    document.documentElement.classList.add("handheld");
    document.exitPointerLock?.();
    const sun = game.atmosphereLights?.sun;
    if (sun && sun.shadow.mapSize.x !== 1024) {
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      sun.shadow.mapSize.set(1024, 1024);
    }
    onResize();
    syncHandheldViewport();
    syncHandheldOrientation();
    updateHandheldHud();
  }

  function handheldIsPortrait() {
    return handheldMode && window.innerHeight > window.innerWidth;
  }

  function syncHandheldOrientation() {
    const portrait = handheldIsPortrait();
    setUiHidden(orientationNotice, !portrait);
    if (portrait && game.state === "playing") {
      closeChatInput(true);
      openSessionMenu();
    }
  }

  function syncHandheldViewport() {
    if (!handheldMode) return;
    const viewport = window.visualViewport;
    document.documentElement.style.setProperty("--handheld-visible-height", (viewport?.height || window.innerHeight) + "px");
    document.documentElement.style.setProperty("--handheld-viewport-top", (viewport?.offsetTop || 0) + "px");
  }

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement;
  }

  function syncFullscreenButtons() {
    const active = !!fullscreenElement();
    const homeScreen = navigator.standalone || window.matchMedia("(display-mode: standalone)").matches
      || window.matchMedia("(display-mode: fullscreen)").matches;
    const alreadyFull = homeScreen && !document.documentElement.requestFullscreen
      && !document.documentElement.webkitRequestFullscreen;
    for (const button of fullscreenButtons) {
      button.textContent = active ? "Exit full screen" : "Full screen";
      button.setAttribute("aria-pressed", String(active || alreadyFull));
      button.disabled = !!alreadyFull;
      button.title = alreadyFull ? "Already playing without browser controls" : button.textContent;
    }
  }

  function showFullscreenHint(message) {
    if (game.state === "playing") openSessionMenu();
    closeHandheldJournal();
    closeHelpPanel();
    fullscreenHint.textContent = message;
    fullscreenHint.hidden = false;
  }

  function handleFullscreenBlocked() {
    showFullscreenHint("The browser blocked fullscreen. On iPhone, use Share → Add to Home Screen and open Ironhold from its icon. Otherwise, open the game directly in Safari or Chrome and try again.");
    syncFullscreenButtons();
  }

  async function toggleFullscreen() {
    handheldInput?.reset();
    try {
      if (fullscreenElement()) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        await exit.call(document);
      } else {
        const root = document.documentElement;
        if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: "hide" });
        else if (root.webkitRequestFullscreen) await root.webkitRequestFullscreen();
        else {
          showFullscreenHint("Fullscreen is unavailable in this browser. On iPhone, use Share → Add to Home Screen, then open Ironhold from its icon for play without browser controls.");
          return;
        }
      }
      fullscreenHint.hidden = true;
    } catch {
      handleFullscreenBlocked();
    }
    syncFullscreenButtons();
  }

  function performPlayerAction(action, source) {
    if (!canUseHandheldControls()) return;
    if ((player.attacking || player.attackCooldown > 0) && skillWaitsForPrimary(player, action)) {
      if (!abilityReadyForUse() || player.blocking || player.secondaryBuffer > 0 || player.rollTimer > 0) return;
      if ((action === "utility" && player.utilityCooldown > 0) || (action === "payoff" && player.payoffCooldown > 0)) return;
      const ability = action === "utility" ? utilityAbilityId() : action === "payoff" ? payoffAbilityId() : specialAbilityId();
      if (!hasAbility(ability)) return showAbilityLocked(ability);
      player.queuedSkill = action;
      return;
    }
    if (action === "kit") cycleEquippedWeapon();
    else if (action === "mount") cycleActiveMount();
    else if (action === "ride") toggleHorseMount();
    else if (game.exploration.sky?.air && (action==="rise" || action==="dive")) {
      game.exploration.sky.pressAxis(action==="rise"?1:-1);
    }
    else if (action === "rise") jumpOrClimb();
    else if (action === "fire") game.exploration.sky?.trigger();
    else if (action === "attack") startAttack();
    else if (action === "secondary") startSecondaryAbility();
    else if (action === "special") {
      if (player.character === "knight") startKnightBash();
      else if (player.character === "ranger") startRangerPierce();
      else if (player.character === "sentinel") startSentinelMoulinet();
      else dropWizardHealthPotion();
    } else if (action === "utility") startUtilityAbility();
    else if (action === "payoff") startPayoffAbility();
    else if (action === "drink") handlePotionHotkey();
    else if (action === "interact") {
      if (localPlayerInSharedActivity()) return;
      // Only touch shares one button between interactions and riding.
      const contextRide = source === "touch";
      if (game.exploration.sky?.air || (contextRide && game.exploration.horse?.firstRide && nearObservatory() && nearestHorse())) {
        if (contextRide) toggleHorseMount();
        return;
      }
      const start = nearStart();
      if (start) { startTrail(start); return; }
      const sign = signs.near();
      if (sign) signs.read(sign);
      else if (isPlayerMounted()) { if (!useWildSite() && contextRide) toggleHorseMount(); }
      else {
        const door = atDoor(game.exploration.doors,player.position);
        if (nearObservatory()) { enterInterior(observatory); return; }
        if (useDelveAction()) return;
        if (door) { enterInterior(door); return; }
        const npc = nearestNpc(), bench = nearestPotionBench();
        if (npc) openNpcDialog(npc);
        else if (bench) openBenchDialog(bench);
        else if (!useWildSite() && contextRide && nearestHorse()) toggleHorseMount();
      }
    }
  }

  function setUiHidden(element, hidden) {
    if (element.hidden !== hidden) element.hidden = hidden;
  }

  function updateHandheldVisibility() {
    if (!handheldMode) return;
    const controls = canUseHandheldControls();
    setUiHidden(touchControls, !controls);
    setUiHidden(handheldToolbar, game.state !== "playing" || handheldIsPortrait());
    setUiHidden(handheldChatButton, !online.connected || !controls);
    const air = game.exploration.sky?.air;
    const chart = air ? "sky" : minimapPanel.classList.contains("inside-vault") ? "floor" : "world";
    const hideMap = !controls || minimapPanel.hidden || !!padLabels;
    setUiHidden(handheldMapButton, hideMap);
    if (handheldMapButton.dataset.chart !== chart || (hideMap && hud.classList.contains("map-expanded"))) {
      handheldMapButton.dataset.chart = chart;
      hud.classList.remove("map-expanded");
      if (chart === "world") handheldMapButton.removeAttribute("aria-expanded");
      else handheldMapButton.setAttribute("aria-expanded", "false");
      handheldMapButton.setAttribute("aria-label", chart === "world" ? "Open map" : chart === "sky" ? "Sky chart" : "Floor plan");
    }
    setUiHidden(touchInteractButton, !controls || talkPrompt.hidden);
  }

  function updateHandheldHud() {
    if (!handheldMode) return;
    updateHandheldVisibility();
    const horse = game.exploration.horse;
    const air=game.exploration.sky?.air;
    const rise = air?.foot ? "Dodge" : horse?.mounted && mounts[horse.mountId].airSpeed ? "Rise" : "Jump";
    if (riseLabel.textContent !== rise) riseLabel.textContent = rise;
    const dodge = air?.foot && air.dodge > 0 ? (Math.ceil(air.dodge * 10) / 10).toFixed(1) : "";
    if (dodgeTimer.textContent !== dodge) dodgeTimer.textContent = dodge;
    const activity = document.getElementById("handheldActivity");
    setUiHidden(activity, !localPlayerInSharedActivity());
    activity.textContent = waveLabel.textContent;
    if (!touchInteractButton.hidden) {
      const action = talkAction.textContent;
      const target = action === "Ride" || action === "Dismount" ? "" : talkTarget.textContent;
      const label = target ? action + " · " + target : action;
      if (touchInteractButton.textContent !== label) touchInteractButton.textContent = label;
    }
    const icons = { attack: attackIcon, secondary: blockIcon, special: potionIcon, utility: utilityIcon, payoff: payoffIcon };
    for (const button of touchButtons) {
      const source = icons[button.dataset.touchAction];
      if (!source) continue;
      const locked = source.classList.contains("locked");
      button.disabled = locked || !!(air && !air.foot);
      button.setAttribute("aria-label", source.title);
      button.title = source.title;
      setUiHidden(button, locked && source.dataset.lock !== "GALLOP");
      button.querySelector(".touch-state").textContent = locked ? source.dataset.lock : "";
      for (const name of ["active", "ready", "empowered", "queued"]) button.classList.toggle(name, source.classList.contains(name));
      const fill = button.querySelector(".cooldown-fill");
      if (fill) {
        fill.style.transform = source.querySelector(".cooldown-fill").style.transform;
        button.querySelector(".cooldown-time").textContent = source.querySelector(".cooldown-time").textContent;
      }
    }
    const drink = touchButtons.find(button => button.dataset.touchAction === "drink");
    const count = storedPotions().length;
    drink.disabled = count === 0;
    setUiHidden(drink, count === 0);
    drink.querySelector(".touch-state").textContent = String(count);
  }

  function updateJournalLevel() {
    const level = getCharacterLevel();
    document.getElementById("journalLevel").textContent = characterDisplayName(player.character) + " · Level " + level;
    journalXp = getCharacterProgress().xp;
    const earned = journalXp - xpForLevel(level);
    const span = xpForLevel(level + 1) - xpForLevel(level);
    document.getElementById("handheldProgress").textContent = Number.isFinite(span) ? earned + " / " + span + " XP" : "Max level";
    document.getElementById("journalFill").style.transform = "scaleX(" + (Number.isFinite(span) ? clamp(earned / span, 0, 1) : 1) + ")";
  }

  function openHandheldJournal() {
    journalDirect = game.state === "playing";
    if (journalDirect) openSessionMenu();
    if (game.state !== "paused") return;
    closeHelpPanel();
    updateHud();
    updateQuestLog();
    updateJournalLevel();
    handheldJournal.hidden = false;
    playSfx("page");
    startCard.hidden = true;
    nearbyMap = preferNearbyMap();
    heroPage = null;
    refreshDestinations();
    if (!heroPage) turnPage(document.getElementById(game.exploration.windRun ? "placesTab" : "gearTab"));
    for (const group of document.querySelectorAll("#placesPage details")) {
      group.open = (group.id === "routeList" && group.querySelectorAll("[data-entry]").length <= 3)
        || !!group.querySelector('[aria-pressed="true"]');
    }
    handheldJournal.focus({preventScroll:true});
  }

  function openJournalMap() {
    openHandheldJournal();
    if (handheldJournal.hidden) return;
    const focused = handheldMode && !padLabels;
    handheldJournal.classList.toggle("map-focus", focused);
    turnPage(document.getElementById("placesTab"), !focused);
  }

  function closeHandheldJournal() {
    if (handheldJournal.hidden) return;
    if (gearBook.contains(previewCanvas)) marketPreview.close();
    heroPage = null;
    for (const { node, parent, next } of journalHomes) parent.insertBefore(node, next?.parentNode === parent ? next : null);
    handheldJournal.hidden = true;
    handheldJournal.classList.remove("map-focus");
    startCard.hidden = false;
    updateRoomRoster();
  }

  function openJourneyTutorial() {
    if (handheldIsPortrait() || startButton.disabled) return;
    handheldInput?.reset();
    startCard.hidden = true;
    journeyTutorial.hidden = false;
    journeyTutorial.scrollTop = 0;
    tutorialTitle.focus({ preventScroll: true });
  }

  function closeJourneyTutorial() {
    journeyTutorial.hidden = true;
    startCard.hidden = false;
    startButton.focus({ preventScroll: true });
  }

  function beginPlay() {
    if (sessionLoad.active) return;
    if (handheldIsPortrait()) { syncHandheldOrientation(); return; }
    const phase = game.menuPhase, client = online.client;
    const fresh = phase === "soloSetup";
    const trials = phase === "trialSetup";
    if (fresh && savedActiveGame() && !confirmReplace.checked) return;
    if (online.role && !online.connected) {
      updateOnlineStatus("Waiting for connection");
      return;
    }
    handheldInput?.reset();
    clearAttackInput();
    syncPlayerName();
    if (fresh) closeJourneyTutorial();
    // Pointer lock needs the original user gesture, before we yield to paint.
    if (!trials) requestGamePointerLock();
    const previous = progression;
    sessionLoad.start({
      destination: trials || game.mode !== "exploration" ? "The Crownring" : "Crownford Valley",
      message: phase === "landing" ? "Resuming your journey…"
        : online.role === "join" ? "Joining your party…" : "Preparing your journey…",
      quiet: quietMotion.checked,
      build() {
        if (game.menuPhase !== phase || online.client !== client || (online.role && !online.connected) || handheldIsPortrait()) {
          document.exitPointerLock?.();
          return false;
        }
        if (fresh) resetLocalProgression();
        game.pausedFromPlay = false;
        resetGame();
        if (trials) startCrownringArenaActivity();
        return true;
      },
      failed(error) {
        console.error("Ironhold session failed", error);
        progression = previous;
        game.state = "menu";
        if (online.role) closeOnlineConnection();
        returnToLanding();
        setSessionNote("Could not load the world. Try again or reload the game.");
      }
    });
  }

  function requestGamePointerLock() {
    if (padLabels || signs.active || visit.active || handheldMode || atBell() || !document.body.requestPointerLock) {
      return;
    }
    try {
      const lockRequest = document.body.requestPointerLock();
      if (lockRequest && typeof lockRequest.catch === "function") {
        lockRequest.catch(() => {});
      }
    } catch (error) {
      // Browsers can reject pointer lock in automation or constrained contexts.
    }
  }

  function placeMapPin(u, v) {
    if (handheldJournal.hidden || localPlayerInSharedActivity() || game.exploration.windRun) return false;
    const from = currentCave()?.entry || player.position;
    const seller = journalMerchantAt(u, v, game.exploration, from, nearbyMap, merchantsByDistance(game.npcs, from));
    if (seller) {
      chooseRoute({ person:seller.name });
      return true;
    }
    const point = journalMapPin(u, v, game.exploration, from, nearbyMap);
    if (point) chooseRoute({ point, label: "Map marker" });
    return !!point;
  }

  function setupGamepad() {
    const dialogs = [...document.querySelectorAll("dialog:not(#padKeyboard)")];
    const house = document.getElementById("visit"), stars = document.getElementById("moonwake");
    const passage = document.getElementById("passage");
    const keyboard = document.getElementById("padKeyboard");
    function screen() {
      if (sessionLoad.active) return loadPanel;
      if (keyboard.open) return keyboard;
      if (marketRoot.open) return marketRoot;
      const modal = dialogs.find(dialog => dialog.open);
      if (modal) return modal;
      if (!helpPanel.hidden) return helpPanel;
      if (!journeyTutorial.hidden) return journeyTutorial;
      if (!handheldJournal.hidden) return handheldJournal;
      if (game.state !== "playing") return overlay;
      if (chat.open) return chatForm;
      if (!benchDialog.hidden) return benchDialog;
      if (!completionScreen.hidden) return completionScreen;
      if (visit.active) return visit === houses ? house : stars;
      if (atBell()) return bell;
      if (!canUseHandheldControls()) return passage;
      return null;
    }

    function back(root, menu) {
      if (menu && root === journeyTutorial) return beginPlay();
      if (menu && root === overlay && !startButton.hidden) return startButton.click();
      if (root.tagName === "DIALOG") {
        if (root.dispatchEvent(new Event("cancel", { cancelable:true }))) root.close();
      } else if (root === chatForm) closeChatInput();
      else if (root === completionScreen) dismissCompletionScreen();
      else if (root === benchDialog) closeBenchDialog();
      else if (root === helpPanel) closeHelpPanel();
      else if (root === journeyTutorial) closeJourneyTutorial();
      else if (root === handheldJournal) {
        if (journalDirect || menu) resumeSession();
        else closeHandheldJournal();
      } else if (root === stars) stars.querySelector('[data-action="leave"]').click();
      else if (root === house) leaveInterior();
      else if (game.state === "playing") openSessionMenu();
      else if (game.state === "paused" && (menu || !pauseMenu.back())) resumeSession();
      else if (game.state === "menu" && game.menuPhase !== "landing") backToSessionLanding();
    }

    function journal(map) {
      const tab = document.getElementById("placesTab");
      if (handheldJournal.hidden) {
        openHandheldJournal();
        if (map && !handheldJournal.hidden && tab.tabIndex !== 0) turnPage(tab, true);
      } else if (map && !tab.hidden && tab.tabIndex !== 0) {
        turnPage(tab, true);
      } else {
        back(handheldJournal, false);
      }
    }

    function act(action) {
      if (!canUseHandheldControls()) return false;
      if (player.passage) finishPassage();
      if (action === "Menu") openSessionMenu();
      else if (action === "View" || action === "Map") journal(action === "Map");
      else if (action === "Down") openChatInput();
      else if (action === "L3") openPvpBoard();
      else if (action === "view") changePerspective(!firstPersonMode.checked);
      else if (game.exploration.sky?.air && !game.exploration.sky.air.foot && action==="utility") game.exploration.sky.pressAxis(-1);
      else performPlayerAction(action, "gamepad");
      return !!screen();
    }

    const prompts = document.getElementById("controllerPrompts");
    prompts.value = readSetting("ironhold-controller-prompts") || "auto";
    let layout;
    function showController(id, labels) {
      layout = labels;
      document.documentElement.classList.toggle("pad-connected", id != null);
      prompts.options[0].textContent = id == null ? "Auto" : "Auto · " + controllerLabels(id).name;
      if (id == null) return;
      for (const node of document.querySelectorAll("[data-pad]")) setPromptText(node, labels[node.dataset.pad]);
      if (padLabels) updatePrompts(true);
    }
    function updatePrompts(active) {
      padLabels = active ? layout : null;
      document.documentElement.classList.toggle("gamepad", active);
      if (active) handheldJournal.classList.remove("map-focus");
      if (questDialog.open && !questChoice) setPromptText(document.getElementById("dialogueHint"), conversationHint());
      if (chat.open) chatInput.placeholder = chatPlaceholder();
      const shortcut = document.getElementById("mapShortcut");
      shortcut.hidden = active && !padLabels.Map;
      shortcut.querySelector("kbd").textContent = padLabels?.Map || "M";
      document.getElementById("journalShortcut").textContent = padLabels?.View || "Tab";
      document.querySelector(".potion-inventory-head strong").textContent = active ? "↑" : "1";
      setPromptText(document.getElementById("benchDialogHint"), active
        ? "D-pad Choose · " + padLabels.A + " Brew · " + padLabels.B + " Leave"
        : "W/S select · Enter brew · Esc close");
      updateCharacterUi();
      updateHandheldHud();
      if (!helpPanel.hidden) fieldGuide.setInput(handheldMode, padLabels);
      if (!handheldJournal.hidden && heroPage) {
        // Preserve focus, disclosure state and scroll when the device changes.
        const guide = helpClassGuide.find(c => c.character === player.character);
        for (const key of heroPage.querySelectorAll("[data-binding]")) {
          const i = Number(key.dataset.binding);
          const ability = guide.abilities[i];
          setPromptText(key, padLabels ? padLabels[skillButtons[i]] : handheldMode ? ability.touch : ability.keys);
        }
        const hint = heroPage.querySelector(".gear-turn");
        if (hint) hint.textContent = padLabels ? "Right stick to turn" : "Drag to turn";
      }
    }
    prompts.addEventListener("change", () => {
      writeSetting("ironhold-controller-prompts", prompts.value);
    });
    padMenu = createGamepadMenu({ back, journal, placePin: placeMapPin, rotate: marketPreview.rotate, station: houses.interact });
    padInput = createGamepadInput({
      navigator, screen, preference: () => prompts.value, onAction: act, onLook: turnCamera,
      onMenu(root, ...args) {
        if (root !== loadPanel) padMenu.update(root, ...args);
      },
      onLoss() {
        if (game.state === "playing") openSessionMenu();
      },
      onRelease(action) {
        if (action === "secondary") releaseGuard();
      },
      onCancel(held) {
        if (held.has(player.queuedSkill)) player.queuedSkill = null;
        if (held.has("secondary")) releaseGuard();
        if (player.draw && held.has(bowButton[player.draw.kind])) player.draw = null;
      },
      onConnection: showController,
      onMode(active) {
        updatePrompts(active);
        if (active) {
          unlockAudio();
          if (document.pointerLockElement) document.exitPointerLock();
        } else padMenu.reset();
      }
    });
    benchOptions.addEventListener("focusin", event => {
      if (padLabels) updateBenchSelection(benchOptionButtons().indexOf(event.target));
    });
    window.addEventListener("gamepaddisconnected", event => padInput.disconnected(event.gamepad.index));
    function usePhysicalInput() {
      if (padLabels && !keyboard.open) padInput.deactivate();
    }
    window.addEventListener("pointerdown", usePhysicalInput, true);
    window.addEventListener("keydown", usePhysicalInput, true);
    window.addEventListener("focus", padInput.resume);
    window.addEventListener("blur", padInput.suspend);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) padInput.suspend();
      else if (document.hasFocus()) padInput.resume();
    });
  }

  function setupInput() {
    setupGamepad();
    handheldInput = createHandheldInput({
      window, stick: document.getElementById("touchStick"), thumb: document.getElementById("touchStickThumb"),
      lookSurface: renderer.domElement, buttons: document.querySelectorAll("[data-touch-action]"),
      enabled: handheldMode, canPlay: canUseHandheldControls, onEnable: enableHandheldMode,
      onLook: (dx, dy) => {
        turnCamera(dx * 0.006, dy * 0.004);
      },
      onAction: action => performPlayerAction(action, "touch"), onSecondaryRelease: releaseGuard,
      canAimWith: action => action === "fire" || (!!player.draw && action === bowButton[player.draw.kind]),
      onCancel: action => {
        if (action === player.queuedSkill) player.queuedSkill = null;
        if (player.draw && action === bowButton[player.draw.kind]) player.draw = null;
      }
    });
    roomCombatSelect.addEventListener("change", changeRoomCombat);
    pvpLimitSelect.addEventListener("change", changePvpLimit);
    pvpStandingsButton.addEventListener("click", openPvpBoard);
    syncHandheldViewport();
    syncHandheldOrientation();
    syncFullscreenButtons();
    for (const button of fullscreenButtons) button.addEventListener("click", toggleFullscreen);
    for (const event of ["fullscreenerror", "webkitfullscreenerror"]) document.addEventListener(event, handleFullscreenBlocked, true);
    for (const event of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(event, () => {
      handheldInput?.reset();
      syncFullscreenButtons();
      onResize();
      syncHandheldViewport();
      syncHandheldOrientation();
    });
    window.addEventListener("resize", syncHandheldViewport);
    window.addEventListener("resize", syncHandheldOrientation);
    window.visualViewport?.addEventListener("resize", syncHandheldViewport);
    window.visualViewport?.addEventListener("scroll", syncHandheldViewport);
    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("keydown", unlockAudio, { once: true });
    window.addEventListener("keydown", event => {
      if (sessionLoad.active || padMenu.editing) return;
      if (chat.open) {
        // Chat input is focused: let it own the keyboard so typing never
        // moves, attacks, or triggers abilities. The input's own listener
        // handles Enter/Escape.
        return;
      }
      if (!journeyTutorial.hidden) {
        if (event.code === "Escape") {
          event.preventDefault();
          closeJourneyTutorial();
        }
        return;
      }
      if (marketRoot.open || pvpView.open) return;
      if (event.defaultPrevented || signs.key(event) || visit.key(event)) return;
      if (game.state === "playing" && player.passage) {
        if (player.passage.kind === "arrival") finishPassage();
        else if (!["Escape", "KeyU"].includes(event.code)) {
          event.preventDefault();
          return;
        }
      }
      if (!questDialog.hidden) {
        conversation.handleKey(event);
        return;
      }
      if (event.code === "KeyU" && (game.state === "playing" || game.state === "paused")
          && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        if (!event.repeat) setAudioMuted(!audio.muted);
        return;
      }
      if (event.repeat) {
        if (event.code === "Space" && game.state === "playing") event.preventDefault();
        return;
      }
      if (!benchDialog.hidden) {
        handleBenchDialogKey(event);
        return;
      }
      if (completionScreen && !completionScreen.hidden
        && (event.code === "Escape" || event.code === "Enter" || event.code === "NumpadEnter" || event.code === "Space")) {
        event.preventDefault();
        playSfx("uiBack", 1);
        dismissCompletionScreen();
        return;
      }
      if (!handheldJournal.hidden && !event.altKey && !event.ctrlKey && !event.metaKey) {
        if (event.code === "KeyM") {
          event.preventDefault();
          const map = document.getElementById("placesTab");
          if (!map.hidden && map.tabIndex !== 0) turnPage(map, true);
          else resumeSession();
          return;
        }
        if (["PageUp", "PageDown"].includes(event.code)) {
          event.preventDefault();
          journalDetails.scrollTop += journalDetails.clientHeight * (event.code === "PageUp" ? -.8 : .8);
          return;
        }
        if (event.code === "Escape" || (event.code === "Tab" && !event.shiftKey && document.activeElement === handheldJournal)) {
          event.preventDefault();
          if (journalDirect || event.code === "Tab") resumeSession();
          else {
            closeHandheldJournal();
            document.getElementById("handheldJournalButton").focus({preventScroll:true});
          }
          return;
        }
        if (/^Digit[1-9]$/.test(event.code)) {
          const tab = journalTabs[Number(event.code.at(-1))-1];
          if (!tab.hidden) turnPage(tab, true);
          return;
        }
        if (event.key.startsWith("Arrow") && document.activeElement === handheldJournal) {
          event.preventDefault();
          const tabs = journalTabs.filter(tab => !tab.hidden);
          const current = tabs.findIndex(tab => tab.tabIndex === 0);
          const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
          turnPage(tabs[(current + step + tabs.length) % tabs.length], true);
          return;
        }
      }
      if (game.state === "playing" && atBell() && event.code !== "Escape") {
        if (event.code === "KeyY") {
          event.preventDefault();
          endCrownringArenaActivity("yield");
        } else if (/^Digit[123]$/.test(event.code)) {
          event.preventDefault();
          sigilCards.children[Number(event.code.at(-1)) - 1]?.click();
        }
        return;
      }
      if (["Tab","KeyM"].includes(event.code) && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
          && game.state === "playing" && completionScreen.hidden) {
        event.preventDefault();
        openHandheldJournal();
        if (event.code === "KeyM" && !journalTabs[1].hidden) turnPage(journalTabs[1], true);
        return;
      }
      if (isNetworkDebugToggleKey(event)) {
        event.preventDefault();
        toggleNetworkDebug();
        return;
      }
      if ((event.code === "Enter" || event.code === "NumpadEnter")
        && game.state === "playing" && online.connected && questDialog.hidden) {
        event.preventDefault();
        openChatInput();
        return;
      }
      if (event.code === "Escape") {
        event.preventDefault();
        if (!helpPanel.hidden) {
          closeHelpPanel();
        } else if (game.state === "menu" && game.menuPhase !== "landing") {
          backToSessionLanding();
        } else if (game.state === "playing") {
          openSessionMenu();
        } else if (game.state === "paused") {
          if (!handheldJournal.hidden) {
            closeHandheldJournal();
          } else if (!pauseMenu.back()) {
            resumeSession();
          }
        }
        return;
      }
      if (game.state === "paused" && pauseMenu.atHome && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (event.code === "KeyB" && pvpBoardAvailable()) openPvpBoard();
        if (event.code === "KeyM" && !localPlayerInArenaActivity()) {
          openHandheldJournal();
          turnPage(document.getElementById("placesTab"), true);
        }
      }
      if (game.state !== "playing") {
        return;
      }
      if (event.code === "KeyB" && pvpBoardAvailable() && completionScreen.hidden
          && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        openPvpBoard();
        return;
      }
      if (["KeyV","KeyP"].includes(event.code) && completionScreen.hidden
          && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        changePerspective(!firstPersonMode.checked);
        return;
      }
      // God-mode (local testing) preview of the "all quests complete" screen,
      // so it can be checked without finishing every quest. Press 0.
      if (event.code === "Digit0" && localGodModeEnabled() && game.mode === "exploration") {
        event.preventDefault();
        showCompletionScreen();
        return;
      }
      if (event.code === "KeyY" && localPlayerInArenaActivity()) {
        event.preventDefault();
        endCrownringArenaActivity("yield");
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey || !canUseHandheldControls()) return;
      keys.add(event.code);
      if (game.exploration.sky?.air) {
        const sky=game.exploration.sky;
        if (!sky.air.foot && event.code==="KeyJ") return sky.trigger();
        if (event.code==="Space" || (!sky.air.foot && (event.code==="ShiftLeft" || event.code==="ShiftRight"))) {
          event.preventDefault();
          if (!event.repeat) sky.pressAxis(event.code==="Space" ? 1 : -1);
          return;
        }
      }
      const action = keyboardActions[event.code];
      if (!action) return;
      event.preventDefault();
      if (event.code === "KeyJ" && player.character === "wizard") startAttack();
      else if (event.code === "KeyL") dropWizardHealthPotion();
      else performPlayerAction(action);
    });

    window.addEventListener("keyup", event => {
      roomKeys.delete(event.code);
      keys.delete(event.code);
      if (keyboardActions[event.code] === "secondary") {
        releaseGuard();
      }
    });

    window.addEventListener("mousedown", event => {
      if (!canUseHandheldControls()) return;
      if (player.passage?.kind === "arrival") finishPassage();
      if (event.target !== renderer.domElement && event.target !== document.body) return;
      if (!completionScreen.hidden || event.sourceCapabilities?.firesTouchEvents) return;
      if (event.button === 0) {
        keys.add("MousePrimary");
        startAttack();
      }
      if (event.button === 2) {
        keys.add("MouseSecondary");
        startSecondaryAbility();
      }
      if (event.button === 1) {
        keys.add("MouseMiddle");
        event.preventDefault();
        performPlayerAction("special");
      }
    });

    window.addEventListener("mouseup", event => {
      if (event.button === 0) keys.delete("MousePrimary");
      if (event.button === 1) keys.delete("MouseMiddle");
      if (event.button === 2) {
        keys.delete("MouseSecondary");
        releaseGuard();
      }
    });

    window.addEventListener("contextmenu", event => event.preventDefault());

    if (chatForm && chatInput) {
      chatForm.addEventListener("submit", event => {
        event.preventDefault();
        submitChatInput();
      });
      chatInput.addEventListener("keydown", event => {
        // Keep typing local to the input; gameplay/global handlers stay quiet.
        event.stopPropagation();
        if (event.code === "Escape") {
          event.preventDefault();
          closeChatInput();
        } else if (event.code === "Enter" || event.code === "NumpadEnter") {
          event.preventDefault();
          submitChatInput();
        }
      });
      chatInput.addEventListener("blur", event => {
        if (chat.open && !padMenu.editing && !chatForm.contains(event.relatedTarget)) {
          closeChatInput(true);
        }
      });
      window.setInterval(refreshChatPanel, 450);
      document.getElementById("chatCloseButton").addEventListener("click", () => closeChatInput());
      for (const button of [document.getElementById("chatSendButton"), document.getElementById("chatCloseButton")]) {
        button.addEventListener("pointerdown", event => event.preventDefault());
      }
    }

    window.addEventListener("mousemove", event => {
      if (chat.open || atBell() || padLabels) return;
      if (document.pointerLockElement === document.body) {
        turnCamera(event.movementX * 0.0026, event.movementY * 0.0022);
      }
    });

    document.addEventListener("pointerlockchange", () => {
      const wasPointerActive = game.pointerActive;
      game.pointerActive = document.pointerLockElement === document.body;
      if (!signs.active && !visit.active && !handheldMode && !padLabels && !game.pointerActive && questDialog.hidden && benchDialog.hidden && !atBell() && game.state === "playing" && (wasPointerActive || game.startedOnce)) {
        pauseForControlLoss();
      }
    });

    window.addEventListener("blur", () => {
      clearAttackInput();
      releaseGuard();
      pauseForControlLoss();
    });
    document.addEventListener("visibilitychange", () => {
      syncRoomVisibility();
      if (audio.master) audio.master.gain.setTargetAtTime(document.hidden || audio.muted ? 0 : AUDIO_MASTER_VOLUME,
        audio.context.currentTime, .025);
      if (document.visibilityState === "hidden") {
        pauseForControlLoss();
      }
    });

    renderer.domElement.addEventListener("click", () => {
      if (game.state === "playing" && document.pointerLockElement !== document.body) {
        requestGamePointerLock();
      }
    });

    for (const tab of journalTabs) {
      tab.addEventListener("click", () => {
        playSfx("uiMove", .7);
        turnPage(tab, true);
      });
    }
    document.getElementById("journalTabs").addEventListener("keydown", event => {
      const tabs = journalTabs.filter(tab => !tab.hidden);
      const i = tabs.indexOf(event.target);
      if (i < 0 || !["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1
        : (i + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      turnPage(tabs[next], true);
    });
    document.getElementById("clearRoute").addEventListener("click", () => {
      chooseRoute(null);
      handheldJournal.focus({preventScroll:true});
    });
    mapScale.addEventListener("click", () => {
      nearbyMap = !nearbyMap;
      drawAtlas();
    });
    journalMap.addEventListener("click", event => {
      const rect = journalMap.getBoundingClientRect();
      placeMapPin((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
    });
    document.getElementById("handheldMenuButton").addEventListener("click", openSessionMenu);
    handheldMapButton.addEventListener("click", () => {
      if (!canUseHandheldControls() || minimapPanel.hidden) return;
      if (handheldMapButton.dataset.chart !== "world") {
        const expanded = hud.classList.toggle("map-expanded");
        handheldMapButton.setAttribute("aria-expanded", String(expanded));
        return;
      }
      openJournalMap();
    });
    handheldChatButton.addEventListener("click", openChatInput);
    document.getElementById("handheldJournalButton").addEventListener("click", openHandheldJournal);
    document.getElementById("handheldJournalBack").addEventListener("click", () => {
      closeHandheldJournal();
      resumeButton.focus({preventScroll:true});
    });
    document.getElementById("handheldJournalResume").addEventListener("click", resumeSession);
    document.getElementById("handheldKitButton").addEventListener("click", () => { resumeSession(); cycleEquippedWeapon(); });
    document.getElementById("handheldMountButton").addEventListener("click", () => { resumeSession(); cycleActiveMount(); });
    for (const card of characterCards) {
      card.addEventListener("click", () => {
        playSfx("ui", .68);
        setPlayerCharacter(card.dataset.character, true);
        updateSessionMenu();
        updateHud();
      });
    }

    document.getElementById("travelTrial").addEventListener("click", () => {
      if (game.state !== "paused" || handheldJournal.hidden || !canEnterTrial() ||
          game.exploration.windRun || travelBlocker(currentSettlement(settlementRoutes()))) return;
      resumeSession(false);
      startCrownringArenaActivity();
    });
    trialsButton.addEventListener("click", () => {
      setPlayerCharacter(savedActiveGame()?.character || "knight", true);
      setMenuPhase("trialSetup");
    });
    redraw.addEventListener("click", () => {
      const ring = game.exploration.arenaActivity;
      if (!atBell() || isJoinedClient() || ring.redraws <= 0 || ring.redrawn) return;
      ring.redraws--;
      ring.redrawn = true;
      playSfx("redraw", 0.8);
      syncBell();
      sendWorldSnapshot(true);
      sigilCards.firstElementChild.focus({ preventScroll: true });
    });
    bloodOath.addEventListener("change", () => {
      if (!atBell() || isJoinedClient()) return;
      game.exploration.arenaActivity.oath = bloodOath.checked;
      playSfx(bloodOath.checked ? "oath" : "uiBack");
      syncBell();
      sendWorldSnapshot(true);
    });
    document.getElementById("bankTrial").addEventListener("click", () => {
      if (atBell()) endCrownringArenaActivity("yield");
    });
    startSessionButton.addEventListener("click", startSoloSetup);
    confirmReplace.addEventListener("change", updateSessionMenu);
    window.addEventListener("online", updateSessionMenu);
    window.addEventListener("offline", updateSessionMenu);
    hostSessionButton.addEventListener("click", startHostSessionFlow);
    firstPersonMode.addEventListener("change", () => changePerspective(firstPersonMode.checked));
    lookSpeed.addEventListener("input", () => {
      updateLookSpeed();
      writeSetting("ironhold-look", lookSpeed.value);
    });
    economyMode.addEventListener("change", () => {
      writeSetting("ironhold-economy", economyMode.checked);
      renderer.shadowMap.enabled = !economyMode.checked;
      onResize();
    });
    resumeGameButton.addEventListener("click", resumeSavedGameFlow);
    joinSessionButton.addEventListener("click", startJoinSessionFlow);
    backMenuButton.addEventListener("click", backToSessionLanding);
    resumeButton.addEventListener("click", resumeSession);
    helpButton.addEventListener("click", openHelpPanel);
    orientationHelp.addEventListener("click", openHelpPanel);
    helpBackButton.addEventListener("click", closeHelpPanel);
    closeRoomButton.addEventListener("click", closeRoomAndReturn);
    leaveRoomButton.addEventListener("click", () => leaveRoomToMenu());

    joinButton.addEventListener("click", joinOnlineGame);
    retryRoomButton.addEventListener("click", () => openOnlineRoom(randomRoomCode(), "host"));

    playerNameInput.addEventListener("input", () => {
      playerNameInput.value = playerNameInput.value.replace(/[^a-zA-Z0-9 _-]/g, "").slice(0, 14);
      player.name = sanitizePlayerName(playerNameInput.value);
      updateRoomRoster();
    });

    playerNameInput.addEventListener("change", syncPlayerName);
    playerNameInput.addEventListener("blur", syncPlayerName);
    questAcceptButton.addEventListener("click", acceptCurrentQuest);
    questClaimButton.addEventListener("click", claimCurrentQuest);
    questServiceButton.addEventListener("click", activateCurrentNpcService);
    questTrackButton.addEventListener("click", () => {
      const quest = getQuest(game.dialogNpc?.questId);
      if (!questPrerequisiteMet(quest)) followLead({ person: "Rowan" });
      else if (quest?.state === "active") followLead({ questId: quest.id });
    });

    if (completionContinueButton) {
      completionContinueButton.addEventListener("click", () => {
        playSfx("uiBack", 1);
        dismissCompletionScreen();
      });
    }

    roomCodeInput.addEventListener("input", () => {
      roomCodeInput.value = normalizeRoomCode(roomCodeInput.value);
    });

    roomCodeInput.addEventListener("keydown", event => {
      if (event.code === "Enter") {
        event.preventDefault();
        joinOnlineGame();
      }
    });

    startButton.addEventListener("click", () => {
      if (game.menuPhase === "soloSetup") openJourneyTutorial();
      else beginPlay();
    });
    document.getElementById("tutorialBack").addEventListener("click", closeJourneyTutorial);
    document.getElementById("tutorialBegin").addEventListener("click", beginPlay);
    restartButton.addEventListener("click", beginPlay);
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(renderPixelRatio());
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  setupLighting();
  setupArena();
  game.ringBounds = indexScenery(game.arenaGroup);
  game.arenaBatches = buildStaticWorldBatches({ THREE, root: game.arenaGroup,
    cellSize: 24, excludeRoots: [...game.gateArt.flags, ...game.torches.map(torch => torch.flame)] });
  dayNightSystem = createDayNightSystem({
    THREE,
    scene,
    lights: game.atmosphereLights,
    materials,
    skyGroup: game.skyGroup,
    cycleSeconds: DAY_CYCLE_SECONDS,
    sampleGroundHeight: explorationGroundWorldY
  });
  setPlayerCharacter("knight", true);
  setGameMode("exploration");
  setMenuPhase("landing");
  setupInput();
  if (!LOCAL_GOD_MODE) {
    document.getElementById("saveAccount").hidden = false;
    saveMenu = setupSaveMenu({
      checkpoint: saveProgress,
      guest: () => readSetting(saveKey) ? loadProgression() : null,
      fresh: defaultProgression,
      canApply: () => !sessionLoad.active && game.menuPhase === "landing" && !sessionIsActive() && !roomIsOpen(),
      apply(save) {
        progression = normalizeProgression(save);
        setPlayerCharacter(savedActiveGame()?.character || "knight", true);
        updateSessionMenu();
      },
      describe(save) {
        const id = characterKey(save.activeGame?.character);
        const done = Object.values(save.exploration.quests || {}).filter(q => q?.state === "done").length;
        return characterDisplayName(id) + " Lv " + levelFromXp(save.characters[id].xp) + " · " + done + " quests";
      },
      hint(text, warning) {
        saveHint.textContent = text;
        saveHint.hidden = !warning;
        if (game.state === "paused") updatePause();
      }
    });
  }
  window.addEventListener("resize", onResize);
  window.addEventListener("beforeunload", saveProgress);
  updateHud();
  overlay.removeAttribute("aria-busy");
  tick();
  } catch (error) {
    console.error("Ironhold init failed", error);
    const copy = document.getElementById("overlayCopy");
    const button = document.getElementById("startButton");
    document.getElementById("overlay").removeAttribute("aria-busy");
    document.getElementById("sessionSelect").hidden = true;
    if (copy) copy.textContent = "Unable to start Ironhold. Check WebGL support and reload.";
    if (button) button.hidden = true;
  }
})();
