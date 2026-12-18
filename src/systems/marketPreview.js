import * as THREE from "../vendor/three-0.160.0.module.min.js";

// Keep a separate, resting rig for each silhouette. Fitting a locked item
// never changes the live actor, equipped gear, mount pose or saved dyes.
export function createMarketPreview({ renderer, canvas, makeHero, makeMount, makeWeapon, look }) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 40);
  const spin = new THREE.Group();
  const sun = new THREE.DirectionalLight(0xffecd1, 2.2);
  sun.position.set(-4, 7, -6);
  const rim = new THREE.DirectionalLight(0xffe2a9, 1.45);
  rim.position.set(4, 3, 4);
  scene.add(spin, sun, rim, new THREE.HemisphereLight(0xc4e6ff, 0xf8c9ab, 1.85));

  const models = new Map(), weapons = new Map();
  const bounds = new THREE.Box3(), part = new THREE.Box3();
  const clear = new THREE.Color();
  let model, target, pixels, image, frame, drag;
  const resize = new ResizeObserver(schedule);

  function fit(aspect) {
    // Keep the whole weapon on the diagonal, even in a wide phone viewport.
    if (model.weapon) spin.rotation.z = Math.atan(aspect) * .94;
    spin.updateMatrixWorld(true);
    bounds.makeEmpty();
    spin.traverseVisible(mesh => {
      if (!mesh.isMesh) return;
      // A rotated bounding box leaves large empty corners around a long
      // blade. Only the lightweight kit meshes need a vertex-accurate fit.
      if (model.weapon) return bounds.expandByObject(mesh, true);
      const geometry = mesh.geometry;
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      bounds.union(part.copy(geometry.boundingBox).applyMatrix4(mesh.matrixWorld));
    });
    const { min, max } = bounds;
    const height = Math.max((max.y - min.y) / (model.wings ? .75 : .84), (max.x - min.x) / (.92 * aspect));
    // Align the feet to the painted shadow. Leave hovering drakes aloft.
    const x = (min.x + max.x) / 2;
    const y = model.weapon ? (min.y + max.y) / 2 : min.y + height * (model.wings ? .31 : .40);
    camera.position.set(x, y, -14);
    camera.lookAt(x, y, 0);
    camera.top = height / 2;
    camera.bottom = -camera.top;
    camera.right = camera.top * aspect;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }

  function draw() {
    frame = 0;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!model || !w || !h) return;
    const ratio = Math.min(2, 800 / Math.max(w, h));
    const width = Math.max(1, Math.round(w * ratio)), height = Math.max(1, Math.round(h * ratio));
    renderTo(canvas, width, height);
  }

  function renderTo(output, width, height) {
    const ctx = output.getContext("2d");
    if (output.width !== width || output.height !== height) {
      output.width = width;
      output.height = height;
    }
    if (!target || width !== target.width || height !== target.height) {
      target?.dispose();
      target = new THREE.WebGLRenderTarget(width, height, { colorSpace: THREE.SRGBColorSpace });
      image = ctx.createImageData(width, height);
      pixels = new Uint8Array(image.data.length);
    }

    fit(width / height);
    // One offscreen pass on the existing WebGL context. Restore the valley
    // renderer even if a resize or context loss interrupts the readback.
    const previous = renderer.getRenderTarget();
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(clear);
    try {
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
    } finally {
      renderer.setRenderTarget(previous);
      renderer.setClearColor(clear, alpha);
    }
    // WebGL reads upward from the bottom row.
    const stride = width * 4;
    for (let i = 0; i < height; i++) {
      const from = (height - 1 - i) * stride;
      image.data.set(pixels.subarray(from, from + stride), i * stride);
    }
    ctx.putImageData(image, 0, 0);
  }

  function schedule() {
    if (model && !frame) frame = requestAnimationFrame(draw);
  }

  function weaponPreview(id, character) {
    if (!weapons.has(id)) {
      const group = makeWeapon(id);
      // Blades point along -Z. Stand them upright before turning the rig
      // about the shaft. Bows and staves are already upright.
      if (character === "knight" || character === "sentinel") group.rotation.x = Math.PI / 2;
      weapons.set(id, { group, weapon:true });
    }
    return weapons.get(id);
  }

  // The journal keeps one small, still image per owned weapon. Share the
  // shop rig and render target, preserving the angle of the active preview.
  function thumbnail(id) {
    const { character } = look();
    const item = weaponPreview(id, character);
    if (item.thumbnail) return item.thumbnail;
    const previous = model, angle = spin.rotation.clone();
    const tile = document.createElement("canvas");
    tile.setAttribute("aria-hidden", "true");
    try {
      spin.clear();
      model = item;
      spin.add(item.group);
      spin.rotation.set(0, character === "ranger" ? 1.4 : -.17, 0, "ZYX");
      renderTo(tile, 168, 108);
      item.thumbnail = tile;
    } finally {
      spin.clear();
      model = previous;
      if (model) spin.add(model.group);
      spin.rotation.copy(angle);
    }
    return tile;
  }

  function select({id, category}) {
    const worn = look();
    const coat = category === "Coats";
    const mount = coat || category === "Armor";
    const weapon = category === "Kits";
    const key = mount ? worn.mountId : worn.character;
    if (!weapon && !models.has(key)) models.set(key, mount ? makeMount() : makeHero());
    const next = weapon ? weaponPreview(id, worn.character) : models.get(key);
    if (model !== next) {
      spin.clear();
      model = next;
      spin.add(model.group);
      if (weapon) spin.rotation.set(0, worn.character === "ranger" ? 1.4 : -.17, 0, "ZYX");
      else spin.rotation.set(model.wings ? -.44 : -.13, model.wings ? .73 : mount ? 1.02 : .33, 0, "XYZ");
      resize.observe(canvas);
    }
    if (mount) {
      const choice = id === "saddle" || id === "unarmored" ? "" : id;
      model.dress(coat ? choice : worn.coat, coat ? worn.armor : choice);
    } else if (!weapon) {
      const apparel = category === "Apparel";
      model.motion.wearSkin(apparel ? worn.skin : id === "plain" ? "" : id);
      model.motion.wearApparel(apparel ? id : worn.apparel);
    }
    schedule();
  }

  canvas.style.touchAction = "none";
  canvas.style.cursor = "grab";
  canvas.title = "Drag to rotate";
  canvas.addEventListener("pointerdown", event => {
    if (!model || event.button !== 0 || drag) return;
    drag = { pointer: event.pointerId, x: event.clientX, angle: spin.rotation.y };
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", event => {
    if (drag?.pointer !== event.pointerId) return;
    spin.rotation.y = drag.angle + (event.clientX - drag.x) * Math.PI * 2 / canvas.clientWidth;
    schedule();
  });
  canvas.addEventListener("lostpointercapture", () => {
    drag = null;
    canvas.style.cursor = "grab";
  });

  function close() {
    resize.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    spin.clear();
    if (drag && canvas.hasPointerCapture(drag.pointer)) canvas.releasePointerCapture(drag.pointer);
    drag = null;
    canvas.style.cursor = "grab";
    target?.dispose();
    model = target = pixels = image = null;
  }

  function rotate(delta) {
    if (!model || drag) return;
    spin.rotation.y += delta;
    schedule();
  }
  return { select, close, rotate, thumbnail };
}
