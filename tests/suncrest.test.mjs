import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../src/vendor/three-0.160.0.module.min.js";
import { VALLEY_FOG_DENSITY, createDayNightSystem } from "../src/systems/dayNight.js";
import { groundHeight, paintValley, paveRoad } from "../src/systems/terrain.js";
import { safeBoom, indexScenery, shoulderRig, blocksLens } from "../src/systems/sightlines.js";
import { cutFir, meadowTuft } from "../src/systems/hedgerows.js";
import { gateFlight } from "../src/systems/crownringArt.js";
import { commonTone, musicDirector, score, sample, pitch } from "../src/systems/soundscape.js";
import { makeInkPass } from "../src/systems/woodcut.js";
import { MUSIC_THEMES } from "../src/content/songbook.js";

const vec = (x,y,z) => new THREE.Vector3(x,y,z);

test("road triangles stay on the actual ground planes across slopes and junctions", () => {
  const ground = new THREE.PlaneGeometry(32,32,8,8).attributes.position;
  for (let i=0; i<ground.count; i++) ground.setZ(i, 4*Math.sin(i*1.6));
  const height = (x,z) => groundHeight(ground,32,8,x,z);
  const road = paveRoad(THREE,[[-14,-2],[-13,-6],[12,12],[13,8]], [0,2,1,1,2,3],4,height);
  const {position,uv} = road.attributes;
  assert.ok(road.index.count > 6);
  let area = 0;
  for (let i=0; i<road.index.count; i+=3) {
    const [a,b,c] = [0,1,2].map(j => new THREE.Vector3().fromBufferAttribute(position,road.index.getX(i+j)));
    const p = a.clone().add(b).add(c).divideScalar(3);
    assert.ok(Math.abs(p.y - height(p.x,p.z) - .009) < .00001);
    const normal = b.sub(a).cross(c.sub(a));
    assert.ok(normal.y >= -1e-6);
    area += normal.y/2;
  }
  assert.ok(Math.abs(area - 118) < .0001, "no holes or double coverage");
  for (let i=0; i<position.count; i++) {
    assert.ok(Math.abs(uv.getX(i)*9.6-position.getX(i)) < .00001);
    assert.ok(Math.abs(uv.getY(i)*4.8-position.getZ(i)) < .00001);
  }
});

test("scenery index ignores sloping roads and animated roots, even if built while hidden", () => {
  const group = new THREE.Group();
  group.visible = false;
  const path = new THREE.MeshBasicMaterial();
  const surface = paveRoad(THREE,[[-2,1.5],[2,1.5],[-2,31.5],[2,31.5]], [0,2,1,1,2,3],4,(x,z)=>z/10);
  const mill = new THREE.Group();
  const sail = new THREE.Mesh(new THREE.BoxGeometry(2,4,.3));
  sail.position.set(0,2,4);
  mill.add(sail);
  group.add(new THREE.Mesh(surface,path),mill);
  const eye = vec(0,1.35,0), target = vec(.95,4.1,7.7);
  const grid = indexScenery(group,[path,mill]);
  assert.equal(safeBoom(grid,eye,target,(x,z)=>z/10),eye.distanceTo(target));
  assert.ok(safeBoom(grid,eye,target,(x,z)=>z>3 ? 5 : 0) < 3.6);
  assert.ok(safeBoom(indexScenery(group,[path]),eye,target) < 4);
});

test("the shoulder camera closes immediately, recovers gently, and resets on travel", () => {
  const group = new THREE.Group(), camera = new THREE.PerspectiveCamera();
  const obstacle = new THREE.Mesh(new THREE.BoxGeometry(6,6,.3));
  obstacle.position.set(0,1.35,3);
  group.add(obstacle);
  const grid = indexScenery(group), rig = shoulderRig();
  const update = (grid,x=0) => rig(camera,vec(x,1.35,0),vec(x,1.35,8),vec(x,0,0),1.35,grid,null,.04);
  assert.equal(update(null),8);
  const blocked = update(grid);
  assert.ok(blocked < 2.7 && blocked > 2.4);
  const freed = update(null);
  assert.ok(freed > blocked && freed < blocked+.31);
  assert.equal(update(null,40),8);
});

test("a descending dragon clears the crown of the gate and levels off before combat", () => {
  assert.ok(gateFlight(24) + 2.4 - 1.9 > 8.7);
  for (let r=17; r<=31; r+=.05) {
    const rise = gateFlight(r+.05)-gateFlight(r);
    assert.ok(rise >= 0 && rise < .1);
  }
  assert.equal(gateFlight(17),0);
});

test("printed foliage has repeatable geometry, valid normals and complete attributes", () => {
  for (const build of [cutFir,meadowTuft]) {
    const {position,normal,color,uv} = build().attributes;
    assert.deepEqual(position.array,build().attributes.position.array);
    assert.equal((color || uv).count,position.count);
    for (let i=0; i<position.count; i++) {
      const n = new THREE.Vector3().fromBufferAttribute(normal,i);
      assert.ok(Math.abs(n.length()-1) < .00001);
    }
  }
});

test("every tune resolves up and down an octave, including mountain pentatonics", () => {
  for (const [id,theme] of Object.entries({...MUSIC_THEMES,...score})) {
    const n = theme.scale.indexOf(12) > 0 ? theme.scale.indexOf(12) : theme.scale.length;
    assert.equal(pitch(theme,n),theme.root*2,id);
    assert.equal(pitch(theme,-n),theme.root/2,id);
    for (const {notes} of theme.phrases) {
      for (const [degree,beats] of notes) {
        assert.ok(beats > 0 && (degree===null || Number.isFinite(pitch(theme,degree))),id);
      }
    }
  }
});

test("instrument buffers have quiet endpoints, headroom and repeatable waveforms", () => {
  for (const name of ["lute","flute","strings","shawm","bell","drum","click","spell"]) {
    const data = sample(name);
    assert.deepEqual(data,sample(name));
    const peak = data.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
    assert.ok(peak > .25 && peak < 1,name);
    assert.ok(Math.abs(data[0]) < .00001 && Math.abs(data.at(-1)) < .001,name);
  }
});

test("all transitions between themes can land on a shared pitch", () => {
  const themes = Object.values({...score,...MUSIC_THEMES});
  for (const from of themes) for (const to of themes) {
    const hz = commonTone(from,to);
    assert.ok(hz >= 196 && hz < 400);
    for (const {scale,root} of [from,to]) {
      const intervals = 12*Math.log2(hz/root);
      assert.ok(Math.abs(intervals - Math.round(intervals)) < .01);
      assert.ok(scale.includes(Math.round(intervals)%12));
    }
  }
});

test("crossing the same border repeatedly does not restart a theme", () => {
  const select = musicDirector();
  const field = (now,id) => select(now,id,MUSIC_THEMES[id],"field");
  const home = field(0,"homestead");
  assert.equal(field(.3,"meadow-wild"),home);
  assert.equal(field(1,"homestead"),home);
  assert.equal(field(1.8,"meadow-wild"),home);
  assert.equal(field(3.1,"meadow-wild").id,"meadow-wild");
  field(4,"skirmish");
  const fight = field(4.21,"skirmish");
  assert.equal(fight.id,"skirmish");
  assert.equal(field(4.6,"homestead"),fight);
  assert.equal(field(7,"skirmish"),fight);
  assert.equal(field(8,"homestead"),fight);
  assert.equal(field(11,"homestead").id,"homestead");
  assert.equal(select(11.05,"vigil",score.vigil,"arena").id,"vigil");
  assert.equal(select(11.1,"oath",score.oath,"arena").id,"oath");
});

test("sunlit snow, shaded slopes and exposed stone have distinct values", () => {
  const mesh = new THREE.PlaneGeometry(2,2,1,1);
  const {position,normal} = mesh.attributes;
  // Two equally steep faces in opposite directions, a shelf and a snow cap.
  for (let i=0;i<4;i++) position.setZ(i,i===3 ? 40 : 20);
  normal.setXYZ(0,-.9,0,.436);
  normal.setXYZ(1,.9,0,.436);
  normal.setXYZ(3,-.9,0,.436);
  paintValley(THREE,mesh,[{id:"mountain"}],()=>1);
  const pigment=mesh.attributes.color;
  assert.ok(pigment.getY(0)>pigment.getY(1),"slope facing the sun is lighter");
  assert.ok(pigment.getZ(1)>pigment.getX(1));
  assert.ok(pigment.getX(2)>pigment.getX(0),"flat ledges hold snow");
  assert.ok(pigment.getX(3)>pigment.getX(0),"high peaks hold snow even on steep faces");
});

test("valley mist separates layers and follows the sky without changing dungeon fog", () => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color();
  scene.fog = new THREE.FogExp2(0,VALLEY_FOG_DENSITY);
  const weather = createDayNightSystem({
    THREE, scene, skyGroup:new THREE.Group(),
    lights:{hemi:new THREE.HemisphereLight(),sun:new THREE.DirectionalLight(),rim:new THREE.DirectionalLight()},
    materials:{cloud:new THREE.MeshBasicMaterial(),sunDisc:new THREE.MeshBasicMaterial()}
  });
  weather.update({phase:.3});
  const day=scene.fog.color.clone();
  assert.ok(day.b>day.r,"cool daylight haze separates warm stone from the horizon");
  const transmission = metres => Math.exp(-((metres*scene.fog.density)**2));
  assert.ok(transmission(100)>.8 && transmission(250)<.5);
  weather.update({phase:.75});
  assert.ok(scene.fog.color.b<day.b);
  scene.fog = new THREE.FogExp2(0x151a1f,.026);
  weather.update({phase:.3,outdoor:false});
  assert.equal(scene.fog.color.getHex(),0x151a1f);
  assert.equal(scene.fog.density,.026);
  weather.dispose();
});

test("the standard ink pass applies fog once and restores the direct rendering state", () => {
  const scene = new THREE.Scene();
  const density = VALLEY_FOG_DENSITY;
  scene.fog = new THREE.FogExp2(0x90c3cf,density);
  const camera = new THREE.PerspectiveCamera(58,1,.1,520);
  let target, available = true, fails = false;
  const samples = [];
  const renderer = {
    capabilities: {isWebGL2:true}, extensions: {has:()=>available}, info: {autoReset:true},
    getDrawingBufferSize(size) { size.set(640,480); },
    setRenderTarget(t) { target = t; },
    render(layer) {
      if (fails) throw new Error("cancel render");
      if (layer === scene) samples.push([!!target,scene.fog.density]);
      else {
        const ink = layer.children[0].material;
        // A lowp depth sampler bands smooth floors on mobile before the
        // fragment shader can convert depth to camera-space distance.
        assert.match(ink.fragmentShader, /uniform\s+highp\s+sampler2D\s+[^;]*\brelief\b/);
        const {fogColor,fogDensity} = ink.uniforms;
        assert.equal(fogColor.value.getHex(THREE.LinearSRGBColorSpace),0x90c3cf);
        samples.push([!!target,fogDensity.value]);
      }
    }
  };
  const draw = makeInkPass(renderer);
  draw(scene,camera,false);
  draw(scene,camera,true);
  available = false;
  makeInkPass(renderer)(scene,camera,false);
  assert.deepEqual(samples,[[true,0],[false,density],[false,density],[false,density]]);
  fails = true;
  assert.throws(()=>draw(scene,camera,false),/cancel render/);
  assert.equal(scene.fog.density,density);
  assert.equal(target,null);
});

test("the shoulder view clears a close bystander without losing the person ahead", () => {
  const lens = vec(1, 2, 8), hero = vec(0, 0, 0);
  const hidden = (x, z) => blocksLens(lens, hero, vec(x, 0, z), .78, 2.9);
  assert.equal(hidden(.8, 6.4), true);
  assert.equal(hidden(2.2, 6.4), false);
  assert.equal(hidden(0, -1), false);
  assert.equal(hidden(1, 9), false);
  lens.y = 4.5;
  assert.equal(hidden(.8, 6.4), false);
});
