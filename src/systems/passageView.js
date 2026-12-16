// The same framing follows the animation clock, even after pausing or
// switching tabs. The names are local UI and never travel in a player state.
export function passageView(THREE, scene) {
  const curtain = document.getElementById("passage");
  const title = curtain.querySelector("strong");
  const line = curtain.querySelector("span");
  const glow = new THREE.Group();
  glow.visible = false;
  scene.add(glow);
  const gold = new THREE.MeshBasicMaterial({ color: 0xffd67c, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.RingGeometry(.985, 1, 36), gold);
  ring.rotation.x = -Math.PI / 2;
  glow.add(ring);
  const shard = new THREE.OctahedronGeometry(.06);
  const sparks = Array.from({ length: 18 }, (_, i) => {
    const mote = new THREE.Mesh(shard, gold);
    mote.rotation.y = i * 1.7;
    glow.add(mote);
    return mote;
  });
  const ease = THREE.MathUtils.smoothstep;

  function close() {
    glow.visible = false;
    curtain.hidden = true;
    document.body.removeAttribute("data-passage");
  }

  function show(kind, label, detail) {
    title.textContent = label;
    line.textContent = detail;
    document.body.dataset.passage = kind;
    curtain.hidden = false;
  }

  function paint(position, kind, progress, reduced) {
    const fall = kind === "death";
    const shade = fall ? ease(progress, .51, 1) : 1 - ease(progress, 0, .31);
    curtain.style.setProperty("--ink", shade.toFixed(3));
    const visibility = fall ? ease(progress, .17, .78) : 1 - ease(progress, .69, 1);
    curtain.style.setProperty("--show", visibility.toFixed(3));
    glow.visible = !reduced && !fall;
    if (!glow.visible) return;
    glow.position.copy(position);
    const radius = .42 + 1.15 * ease(progress, .02, .86);
    ring.position.y = .12;
    ring.scale.setScalar(radius);
    gold.opacity = .85 * Math.sin(Math.PI * progress);
    for (let i = 0; i < sparks.length; i++) {
      const p = Math.min(1, Math.max(0, progress * 1.45 - (i * 7 % 13) / 28));
      const angle = i * 2.4 + p * .7;
      const r = radius * (.7 + (i % 5) * .09);
      sparks[i].position.set(Math.cos(angle)*r, .06 + p*p*(1.6+i%4*.53), Math.sin(angle)*r);
      const size = Math.sin(p * Math.PI);
      sparks[i].scale.set(size * .65, size * 2, size * .65);
    }
  }
  return { show, paint, close };
}
