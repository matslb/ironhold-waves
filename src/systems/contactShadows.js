import * as THREE from "../vendor/three-0.160.0.module.min.js";

// One soft ink imprint per nearby actor. Tilt each stamp to the terrain
// tangent so the feet stay anchored even with shadow maps turned off.
export function contactShadows(scene) {
  const paper = document.createElement("canvas");
  paper.width = paper.height = 64;
  const ctx = paper.getContext("2d");
  const fade = ctx.createRadialGradient(32,32,0,32,32,32);
  fade.addColorStop(0, "#030817a8");
  fade.addColorStop(.55,"#0a0e2959");
  fade.addColorStop(1,"#07102500");
  ctx.fillStyle = fade;
  ctx.fillRect(0,0,64,64);
  const material = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(paper), transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false
  });
  const stamps = new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2),material,128);
  stamps.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  stamps.frustumCulled = false;
  stamps.renderOrder = -1;
  scene.add(stamps);
  const pose = new THREE.Matrix4();
  let floor, focus, count;
  function stamp(group,r) {
    if (!group?.visible || count>=128) return;
    const {x,z} = group.position;
    if ((x-focus.x)**2 + (z-focus.z)**2 > 38*38) return;
    const height = floor ? floor(x,z) + .025 : .019;
    const dx = floor ? (floor(x+r,z)-floor(x-r,z))*.5 : 0;
    const dz = floor ? (floor(x,z+r)-floor(x,z-r))*.5 : 0;
    pose.set(r,0,0,x, dx,-dz,1,height, 0,-r,0,z, 0,0,0,1);
    stamps.setMatrixAt(count++,pose);
  }
  return function groundActors(game,player,online,ground) {
    floor = ground;
    focus = player.position;
    count = 0;
    const deck=game.exploration.sky?.combat;
    if (deck) {
      // The cloud deck hides the valley and has its own flat walking surface.
      // Do not project shadows of the villagers underneath onto the summit.
      floor=()=>deck.floor;
      stamp(player.group,.87);
      stamp(player.follower?.group,.48);
      stamp(game.exploration.horse?.group,2.4);
      for (const remote of online.remotePlayers.values()) {
        if (remote.playing && remote.airY===deck.floor) stamp(remote.group,remote.mounted ? 1.3 : .76);
      }
      stamps.count=count;
      stamps.instanceMatrix.needsUpdate=true;
      return;
    }
    if (floor) {
      for (const npc of game.npcs) stamp(npc.group,.61);
      stamp(game.exploration.horse?.group,1.32);
    }
    if (!floor || !game.exploration.horse?.mounted) stamp(player.group,.81);
    stamp(player.follower?.group,.48);
    for (const remote of online.remotePlayers.values()) {
      if (!remote.playing) continue;
      stamp(remote.group,remote.mounted ? 1.3 : .76);
      stamp(remote.follower?.group,.48);
    }
    for (const enemy of game.enemies) {
      if (enemy.dead) continue;
      stamp(enemy.group,enemy.type==="dragon" ? 1.9 : enemy.type==="briarBeast" ? 1.1 : .73);
    }
    stamps.count = count;
    stamps.instanceMatrix.needsUpdate = true;
  };
}
