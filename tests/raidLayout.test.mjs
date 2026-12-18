import test from "node:test";
import assert from "node:assert/strict";
import { raidSites, caveLayout, layouts, caveObjective, cavePoint, caveSection, caveObstructed, insideCave, constrainCave } from "../src/systems/caverns.js";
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
        if (!insideCave(site,at(p),1.85)) errors.push(key+" blocked "+JSON.stringify(p));
      }
      for (const stone of plan.relics) {
        for (let j=0;j<48;j++) {
          const angle=j*Math.PI/24;
          const edge=at({x:stone.x+Math.sin(angle)*3.5,d:stone.d+Math.cos(angle)*3.5});
          assert.ok(insideCave(site,edge,1.25),key+" blocked ring");
        }
      }
      for (const foe of plan.spawns) for (const point of [...plan.ropes,...plan.relics]) {
        assert.ok(Math.hypot(foe.x-point.x,foe.d-point.d)>4,key+" occupied ladder or stone");
      }
      const p=at(plan.ropes[0]);
      for (const [i,dest] of [...plan.relics.map(at),boss,at(plan.ropes[2]),at(plan.relics[0])].entries()) {
        if (i===4) site.mask=2; // Return uphill for a missed stone.
        let left=plan.length*6;
        while (Math.hypot(p.x-dest.x,p.z-dest.z)>1 && left-->0) {
          const {goal}=caveObjective(site,p,i===3 ? null : {position:boss});
          if (caveObstructed(site,p,goal,.65)) {
            errors.push(key+" blocked compass at "+(-p.z));
            break;
          }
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

test("raid routes keep a stable lobby, climb between drops and leave two paths around bedrock",()=>{
  const gates=raidSites.filter(p=>p.raid);
  assert.equal(new Set(gates.map(p=>p.rooms.map(r=>r.kind).join())).size,gates.length);
  for (const base of gates) for (const variant of layouts.keys()) for (let size=1;size<=8;size++) {
    const plan=caveLayout(base.index,size,variant);
    const {sections,end,depth,divides}=plan;
    const key=[base.id,size,variant].join("/");
    const site={plan,x:0,z:0};
    assert.deepEqual(sections.slice(0,7),base.sections.slice(0,7),key);
    assert.equal(sections[0].y-caveSection(plan,end).y,depth);
    assert.ok(sections.some(s=>s.width<6) && sections.some(s=>s.width>18),key);
    let climbs=0, rise=0;
    for (let i=1;i<sections.length;i++) {
      const s=sections[i], dy=s.y-sections[i-1].y;
      assert.ok(Math.abs(s.x)+s.width<75 && Math.abs(dy)<1.3,key);
      if (dy<=0 && rise>2) climbs++;
      rise=dy>0 ? rise+dy : 0;
    }
    assert.ok(climbs>=2,key+" needs uphill stretches");
    for (let dx=-10;dx<=10;dx+=2) {
      const point={x:plan.rooms.at(-1).x+dx,z:-end};
      assert.ok(insideCave(site,point,2),key+" blocked reinforcement");
    }
    assert.ok(divides.length>0,key);
    for (const {start,end} of divides) {
      for (const side of [-1,1]) {
        let prev;
        for (let d=start;d<=end;d+=2) {
          const s=caveSection(plan,d);
          const rock=side<0 ? s.leftRock : s.rightRock;
          const point={x:(s.x+side*s.width+rock)/2,z:-d};
          assert.ok(insideCave(site,point,2),key+" blocked fork");
          if (prev) assert.ok(!caveObstructed(site,prev,point,2),key);
          prev=point;
        }
      }
    }
  }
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
