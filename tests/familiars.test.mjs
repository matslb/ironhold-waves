import test from "node:test";
import assert from "node:assert/strict";
import { caverns } from "../src/systems/caverns.js";
import { familiars, selectedFamiliar, rescuedFamiliarIds, claimBond, assistTarget, seekGold } from "../src/systems/familiars.js";
import { createFamiliar, followHero } from "../src/systems/familiarArt.js";
import { marketState, readPurse } from "../src/systems/market.js";
import { Vector3 } from "../src/vendor/three-0.160.0.module.min.js";

const clear = () => false;
const active = () => true;

test("each bond requires a stocked cave, both fragments and a defeated guardian, exactly once",()=>{
  const save = {dungeonClears:{},familiar:""};
  const stock = marketState(readPurse(),{character:"knight",level:30}).items;
  assert.deepEqual(Object.keys(familiars),caverns.map(plan=>plan.id));
  for (const plan of caverns) {
    assert.ok(!stock.some(item=>item.id===plan.id));
    const site = {plan,stocked:false,mask:3};
    assert.equal(claimBond(save,site,null),false);
    site.stocked = true;
    assert.equal(claimBond(save,site,{}),false);
    for (const mask of [0,1,2]) assert.equal(claimBond(save,{...site,mask},null),false);
    assert.equal(selectedFamiliar(save,plan.id),"");
    assert.equal(claimBond(save,site,null),true);
    assert.equal(claimBond(save,site,null),false);
    assert.equal(selectedFamiliar(save,plan.id),plan.id);
    assert.equal(selectedFamiliar(save),"glowroot");
  }
  save.familiar = "";
  assert.equal(selectedFamiliar(save),"");
  assert.equal(selectedFamiliar(save,"constructor"),"");
});

test("rescue status follows the save even when traveling alone", () => {
  const fresh = {dungeonClears:{}, familiar:"amber"};
  const saved = {dungeonClears:{amber:true, glowroot:false, raid:true}, familiar:""};
  assert.deepEqual(rescuedFamiliarIds(fresh), []);
  assert.deepEqual(rescuedFamiliarIds(saved), ["amber"]);
  assert.ok(claimBond(saved, {plan:{id:"undertow"}, stocked:true, mask:3}, null));
  assert.deepEqual(rescuedFamiliarIds(saved), ["amber", "undertow"]);
  assert.deepEqual(rescuedFamiliarIds(fresh), []);
});

test("familiar strikes obey range, sight lines and active encounters",()=>{
  const owner = new Vector3();
  const struck = {position:new Vector3(0,0,-6)};
  const foe = {position:new Vector3(0,0,-11),state:"chase"};
  const assist = (id,alive=active,blocked=clear)=>assistTarget(id,owner,struck,[struck,foe],alive,blocked);
  assert.equal(assist("glowroot"),undefined);
  assert.equal(assist("amber"),struck);
  assert.equal(assist("blackice",active,()=>true),undefined);
  assert.equal(assist("undertow"),foe);
  assert.equal(assist("undertow",clear),undefined);
  assert.equal(assist("undertow",active,a=>a===struck.position),undefined);
  foe.state = "patrol";
  assert.equal(assist("undertow"),undefined);
  foe.hitGrace = 2;
  foe.position.z -= .1;
  assert.equal(assist("undertow"),undefined);
  struck.position.z = -20;
  assert.equal(assist("amber"),undefined);
  assert.equal(assist("blackice"),struck);
  struck.dead = true;
  assert.equal(assist("blackice"),undefined);
});

test("each rig animates independently with shared geometry, follows on slopes and snaps across cave transitions",()=>{
  const profiles = new Set();
  for (const id of Object.keys(familiars)) {
    const pet = createFamiliar(id), other = createFamiliar(id);
    const owner = new Vector3(), ground = (x,z)=>x/10-z/8;
    const follow = (time,blocked=clear)=>followHero(pet,owner,0,false,1/30,time,ground,blocked);
    follow(0);
    const first = pet.group.children[0], second = other.group.children[0];
    profiles.add(first.geometry);
    assert.equal(first.geometry,second.geometry);
    const y = first.position.y, start = pet.group.position.clone();
    for (let i=0;i<120;i++) {
      owner.z -= .15;
      follow(i/30);
    }
    const pos = pet.group.position;
    assert.ok(pos.z < start.z-16 && pos.z>owner.z);
    assert.notEqual(first.position.y,y);
    assert.equal(second.position.y,0);
    assert.ok(Math.abs(pos.y-ground(pos.x,pos.z)-(id==="amber" ? .008 : 1.54))<.001);
    owner.x += 850;
    follow(5,(a,b)=>b.x>a.x);
    assert.ok(pos.x<owner.x && owner.x-pos.x<2.5);
    let count = 0;
    pet.group.traverseVisible(node=>{
      if (!node.isMesh) return;
      node.geometry.computeBoundingSphere();
      assert.ok(Number.isFinite(node.geometry.boundingSphere.radius));
      count++;
    });
    assert.ok(count>=3 && count<=6);
  }
  assert.equal(profiles.size,4);
});

test("moth guides only its owner toward the nearest remaining hoard in reach",()=>{
  const owner = new Vector3(), pet = createFamiliar("glowroot"), other = createFamiliar("glowroot");
  const hoards = [29,28,14].map(x=>({point:new Vector3(-x,0,0)}));
  const guide = () => followHero(pet,owner,0,false,.1,0,()=>0,clear,seekGold(owner,hoards));
  assert.equal(seekGold(owner,hoards),hoards[2].point);
  guide();
  assert.ok(pet.group.position.x<0 && pet.beacon.visible);
  assert.notEqual(pet.group.children[0].material,other.group.children[0].material);
  hoards.pop();
  assert.equal(seekGold(owner,hoards),hoards[1].point);
  hoards.pop();
  guide();
  assert.ok(!pet.beacon.visible);
  assert.equal(pet.group.children[0].material,other.group.children[0].material);
});
