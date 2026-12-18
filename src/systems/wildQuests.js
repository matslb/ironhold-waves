import { frontiers, frontierJobs, gatesQuest } from "./frontiers.js";
export const stagTrails = [
  {
    id: "stag", title: "The Silver Stag", giver: "Silver hoofprints",
    body: "Trail 1 of 3 · Follow the silver hoofprints on foot. Stand still beside each one to earn the stag’s trust.",
    objective: "Read the silver prints", target: 5,
    reward: "+1 Crownring redraw", rewardXp: 70
  },
  {
    id: "stagBriar", title: "Through the Briars", giver: "Golden hoofprints",
    body: "Trail 2 of 3 · Find the antler post beyond the first clearing. Pause on foot at each golden print.",
    objective: "Read the golden prints", target: 5,
    reward: "Final stag trail", rewardXp: 90
  },
  {
    id: "stagCrown", title: "The Antler Crown", giver: "Violet hoofprints",
    body: "Trail 3 of 3 · Follow the violet prints on foot. Stand still at the last mark and the Silver Stag will join you.",
    objective: "Read the violet prints", target: 5,
    reward: "Silver Stag mount", rewardXp: 115
  }
];

export const isStagTrail = id => stagTrails.some(trail=>trail.id===id);

export const wildQuestDefs = [
  {
    id: "chimes", title: "The Hill’s Reply", giver: "Hillside chimes",
    body: "The bronze bells answer in three notes. Start low, climb high, then return to the middle.",
    objective: "Ring the chimes in order", target: 3,
    reward: "Full class resource", rewardXp: 45
  },
  {
    id: "lanterns", title: "Lights on Kingswater", giver: "Kingswater",
    body: "Carry a coal along the bank on foot. Each lantern you light becomes a fresh source.",
    objective: "Light the river lanterns", target: 3,
    reward: "Full healing", rewardXp: 55
  },
  ...stagTrails, ...frontiers, gatesQuest
];

const order = [0, 2, 1];
const pitch = ["low", "middle", "high"];
const notes = [262, 330, 392];
const sizes = ["largest", "mid-sized", "smallest"];
const reach = 3.5;
const quietSeconds = 1.25;
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Only state and progress belong in a save. Rebuild the route from the last
// solid checkpoint, never from a half-spent ember or a half-read print.
export function createWildQuests(sites, quests) {
  const frontier=frontierJobs(sites,quests);
  const jobs = wildQuestDefs
    .filter(def => !def.stations && sites?.[def.id]?.length >= def.target + (def.id === "lanterns" ? 1 : 0))
    .map(def => quests.find(q => q.id === def.id)).filter(Boolean);
  const lanterns = jobs.find(q => q.id === "lanterns");
  // Derive the next leg from completed jobs, including old saves that
  // finished the original Silver Stag before the other trails existed.
  const trails = stagTrails.map(({id})=>jobs.find(q=>q.id===id));
  function nextTrail() {
    const index = trails.findIndex(q=>q?.state !== "done");
    const quest = trails[index];
    if (index>0 && quest?.state==="available") {
      quest.state="active";
      quest.heard=true;
    }
    return quest;
  }
  let stag = nextTrail();
  let ember = 0, quiet = 0, anchor, actions = {};

  function target(quest) {
    const next=frontier.target(quest);
    if (next) return next;
    if (quest?.state !== "active" || !sites?.[quest.id]) return null;
    if (quest.id === "chimes") return sites.chimes[order[quest.progress]];
    if (quest.id === "lanterns") return sites.lanterns[quest.progress + (ember > 0 ? 1 : 0)];
    if (quest === stag) return sites[quest.id][quest.progress];
    return null;
  }

  function hint(quest) {
    const lead=frontier.hint(quest);
    if (lead) return lead;
    if (quest?.state !== "active" || !sites?.[quest.id]) return "";
    if (actions.mounted) return quest === stag ? "Dismount by the prints" : "Dismount at the marker";
    if (quest.id === "chimes") {
      const index = order[quest.progress];
      return "Ring " + pitch[index] + " · " + sizes[index] + " bell";
    }
    if (quest.id === "lanterns") {
      return ember > 0 ? "Light lantern " + (quest.progress + 2) + " · " + Math.ceil(ember) + "s"
        : "Take an ember at lantern " + (quest.progress + 1);
    }
    if (quest === stag) return "Stand still at print " + (quest.progress + 1) + "/" + quest.target;
    return "";
  }

  function nearby(position, radius, discovery = false) {
    let best;
    for (const quest of jobs) {
      if (quest.state !== "available" && (discovery || quest.state !== "active")) continue;
      const points = sites[quest.id];
      for (let index = 0; index < points.length; index++) {
        if (isStagTrail(quest.id) && (quest !== stag || index !== quest.progress)) continue;
        const point = points[index];
        const gap = distance(position, point);
        if (gap <= radius) {
          best = { quest, index, point };
          radius = gap;
        }
      }
    }
    return best;
  }

  function discover({ quest, point }) {
    quest.state = "active";
    quest.heard = true;
    return { id: quest.id, text: quest.title + " · " + hint(quest), point, discovered: true, changed: true };
  }

  function advance(quest, point) {
    quest.progress++;
    if (quest.progress === quest.target) {
      quest.state = "done";
      return { id: quest.id, point, text: quest.title + " complete", completed: true, changed: true };
    }
    return { id: quest.id, point, text: hint(quest), changed: true };
  }

  function ring({ quest, index, point }) {
    const note = notes[index];
    if (order[quest.progress] === index) return { ...advance(quest, point), note };
    // Double-tapping a note is harmless. A new low note still counts as
    // the start of a fresh phrase, even if the player missed the ending.
    if (order[quest.progress - 1] === index) return { id: quest.id, point, note, text: hint(quest) };
    const before = quest.progress;
    quest.progress = index === 0 ? 1 : 0;
    return { id: quest.id, point, note, text: "Try again · " + hint(quest), changed: before !== quest.progress };
  }

  function light({ quest, index, point }) {
    const next = index === quest.progress + 1 && ember > 0;
    if (!next && index !== quest.progress) return { id: quest.id, point, text: hint(quest) };
    // Ten seconds for a typical 16 m gap, with extra time for long banks.
    ember = index < quest.target ? Math.ceil(5 + distance(point, sites.lanterns[index + 1]) / 3.2) : 0;
    if (next) return advance(quest, point);
    return { id: quest.id, point, text: "Ember taken · " + hint(quest), changed: true };
  }

  function prompt(position, context = actions) {
    const action=frontier.prompt(position);
    if (action) return action;
    if (context.mounted) return "";
    const site = nearby(position, reach);
    if (!site) return "";
    const { quest, index } = site;
    if (quest.id === "chimes") return "Ring " + pitch[index] + " chime";
    if (quest.id === "lanterns") {
      if (index === quest.progress) return ember > 0 ? "Refresh ember" : "Take ember";
      if (index === quest.progress + 1 && ember > 0) return "Light lantern";
    }
    return "";
  }

  function interact(position, context = actions) {
    actions = context;
    const task=frontier.interact(position);
    if (task) return task;
    const site = nearby(position, reach);
    if (!site || context.mounted) return;
    const found = site.quest.state === "available" && discover(site);
    if (site.quest === stag) return found || { id: stag.id, point: site.point, text: hint(stag) };
    const event = site.quest.id === "chimes" ? ring(site) : light(site);
    if (found) return { ...event, discovered: true, changed: true };
    return event;
  }

  function update(dt, position, context = {}) {
    actions = context;
    const task=frontier.update(dt,position,context);
    if (task) return task;
    if (ember > 0) {
      const previous = ember;
      ember = context.mounted ? 0 : Math.max(0, ember - dt);
      if (!ember) {
        return { id: "lanterns", point: target(lanterns), changed: true,
          text: context.mounted ? "Ember lost · Carry it on foot" : "Ember cooled · " + hint(lanterns) };
      }
      if (previous > 3 && ember <= 3) {
        return { id: "lanterns", point: target(lanterns), text: "Ember fading · " + hint(lanterns) };
      }
    }
    const near = nearby(position, 9, true);
    if (near) return discover(near);
    const print = target(stag);
    if (!print || distance(position, print) > reach || context.mounted || context.attacking || context.rolling) {
      anchor = null;
      quiet = 0;
      return;
    }
    // Compare with the start of the hold, so slow walking cannot count as
    // standing still. Ignore slight stick drift and camera rotation.
    if (!anchor || distance(position, anchor) > .2) {
      anchor = { x: position.x, z: position.z };
      quiet = 0;
      return;
    }
    quiet += dt;
    if (quiet < quietSeconds) return;
    anchor = null;
    quiet = 0;
    const event = advance(stag, print);
    if (event.completed) {
      stag = nextTrail();
      if (stag) event.nextTrail = stag;
      event.earnedStag = trails.every(q=>q?.state==="done");
    }
    return event;
  }

  return {
    update, prompt, interact, target, hint, recordGates:frontier.recordGates,
    get trail() { return stag; },
    startTrail() {
      if (stag?.state === "available") discover({quest:stag,point:sites[stag.id][0]});
      return stag;
    },
    get emberSeconds() { return ember; },
    get printSecondsLeft() { return anchor ? quietSeconds - quiet : 0; },
    get stillness() { return quiet / quietSeconds; }
  };
}
