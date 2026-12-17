import test from "node:test";
import assert from "node:assert/strict";
import { caverns, caveAt, cavePoint, caveSection, insideCave, constrainCave, caveObjective, caveObstructed } from "../src/systems/caverns.js";
import { caveInterior, caveMouth, disposeCave } from "../src/systems/cavernArt.js";
import { score, pitch } from "../src/systems/soundscape.js";
import { enemyMove, nextEnemyMove } from "../src/systems/enemyTactics.js";

const sites = caverns.map(plan=>({plan,x:180+plan.offset,z:0,mask:0}));
const world = {origin:{x:180,z:0},caves:sites};

test("four separated descents have rising stakes, distinct guardians and playable scores",()=>{
  assert.equal(sites.length,4);
  assert.equal(new Set(caverns.map(p=>p.guardian)).size,4);
  assert.equal(new Set(caverns.map(p=>JSON.stringify(score[p.id].phrases))).size,4);
  for (const plan of caverns) {
    for (const other of caverns.slice(0,plan.index)) {
      assert.ok(Math.hypot(other.x-plan.x,other.z-plan.z)>200);
      for (const key of ["level","length","depth","xp","crowns"]) assert.ok(plan[key]>other[key]);
      assert.ok(plan.spawns.length>other.spawns.length);
    }
    const theme=score[plan.id];
    for (const {notes} of theme.phrases) for (const [degree,length] of notes) {
      assert.ok(length>0);
      if (degree!=null) assert.ok(Number.isFinite(pitch(theme,degree)));
    }
    assert.equal(plan.spawns.filter(s=>s.type===plan.guardian).length,1);
    const foe={type:plan.guardian,radius:1,delveId:plan.id};
    const distance=[2,8,6,7][plan.index];
    const move=nextEnemyMove(foe,distance);
    assert.notEqual(nextEnemyMove({...foe,delveId:""},distance),move);
    assert.equal(enemyMove({...foe,state:move.ranged?"spit":"attack",attackType:move.kind}),move);
  }
});

for (const original of sites) {
  const {plan}=original;
  test(plan.name+" can be walked from the ladder through both fragments to the guardian and ascent",()=>{
    const site={...original};
    const here=p=>cavePoint(site,p);
    for (const spot of [...plan.relics,...plan.ropes,...plan.spawns]) {
      const p=here(spot);
      assert.equal(caveAt(world,p),original);
      assert.ok(insideCave(site,p,1.3));
    }
    for (const c of plan.columns) {
      assert.ok(caveObstructed(site,here({...c,x:c.x-6}),here({...c,x:c.x+6})));
      const p=here(c);
      constrainCave(site,p,.85);
      assert.ok(insideCave(site,p,.8));
    }
    const p=here(plan.ropes[0]);
    const guardian={position:here(plan.spawns.find(s=>s.type===plan.guardian))};
    let walked=0;
    for (const [i,stop] of [...plan.relics.map(here),guardian.position,here(plan.ropes[2])].entries()) {
      while (Math.hypot(p.x-stop.x,p.z-stop.z)>1) {
        const {goal}=caveObjective(site,p,i===3 ? null : guardian);
        const dx=goal.x-p.x, dz=goal.z-p.z, step=.12/Math.hypot(dx,dz);
        p.x+=dx*step;
        p.z+=dz*step;
        constrainCave(site,p,.85);
        walked+=.12;
        assert.ok(insideCave(site,p,.8) && walked<plan.length*1.6,"reachable without clipping");
      }
      if (i<2) site.mask |= 1<<i;
    }
    assert.ok(walked>200);
    assert.equal(caveSection(plan,0).y-caveSection(plan,plan.end).y,plan.depth);
    const art=caveInterior(plan);
    art.update(p,site,2);
    for (const root of [art.root,caveMouth(plan)]) {
      let meshes=0;
      root.traverse(node=>{
        if (!node.geometry) return;
        meshes++;
        node.geometry.computeBoundingSphere();
        assert.ok(Number.isFinite(node.geometry.boundingSphere.radius));
      });
      assert.ok(meshes>0 && meshes<=8);
      disposeCave(root);
    }
  });
}
