import test from "node:test";
import assert from "node:assert/strict";
import { raidSites, caveLayout, layouts, caveObjective, cavePoint, insideCave, constrainCave } from "../src/systems/caverns.js";
import { caveInterior, caveMouth, disposeCave } from "../src/systems/cavernArt.js";

test("both banks, all ladders and the court are walkable in every layout and party size",()=>{
  const errors=[];
  for (const base of raidSites) for (const variant of layouts.keys()) {
    let count=0;
    for (const size of [1,2,3,4,5,6,7,8]) {
      const plan=caveLayout(base.index,size,variant);
      const key=[base.id,size,variant].join("/");
      assert.ok(plan.spawns.length>=count);
      count=plan.spawns.length;
      const site={x:plan.offset,z:0,mask:0,plan};
      const at=p=>cavePoint(site,p);
      const boss=at(plan.spawns.find(p=>p.type===plan.guardian));
      for (const p of [...plan.ropes,...plan.relics,...plan.spawns]) {
        if (!insideCave(site,at(p),1.25)) errors.push(key+" blocked "+JSON.stringify(p));
      }
      const p=at(plan.ropes[0]);
      for (const [i,dest] of [...plan.relics.map(at),boss,at(plan.ropes[2])].entries()) {
        let left=plan.length*6;
        while (Math.hypot(p.x-dest.x,p.z-dest.z)>1 && left-->0) {
          const {goal}=caveObjective(site,p,i===3 ? null : {position:boss});
          const dx=goal.x-p.x, dz=goal.z-p.z, step=.2/Math.hypot(dx,dz);
          p.x+=dx*step;
          p.z+=dz*step;
          constrainCave(site,p,.85);
        }
        if (left<=0 || !Number.isFinite(p.x)) {
          errors.push(key+" stuck at "+i+" "+(p.x-site.x).toFixed(1)+","+(-p.z).toFixed(1));
          break;
        }
        if (i<2) site.mask|=1<<i;
      }
    }
  }
  assert.equal(errors.length,0,errors.slice(0,20).join("\n"));
});

test("each deep gate builds, renders warnings on demand and disposes its geometry",()=>{
  for (const plan of raidSites.filter(p=>p.raid)) {
    const art=caveInterior(plan);
    const mark={x:plan.offset,z:-plan.end};
    const site={plan,x:plan.offset,z:0,mask:1,run:{spring:mark,cast:{marks:[mark],left:2,kind:"scatter",radius:3.8}}};
    art.update(mark,site,0);
    for (const root of [art.root,caveMouth(plan)]) {
      let meshes=0;
      root.traverse(node=>{
        if (!node.geometry) return;
        meshes++;
        node.geometry.computeBoundingSphere();
        assert.ok(Number.isFinite(node.geometry.boundingSphere.radius));
      });
      assert.ok(meshes>0 && meshes<=10);
      disposeCave(root);
    }
  }
});
