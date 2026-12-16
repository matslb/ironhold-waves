// Broad gusts travel in world space so flowers, boughs and pennants move
// together, including across cell boundaries and instanced flower patches.
import * as THREE from "../vendor/three-0.160.0.module.min.js";

const { sin, cos } = Math;
export function valleyWind() {
  const time = { value: 0 };
  const canopy = new Map();

  function sway(material, flowers) {
    material.onBeforeCompile = shader => {
      shader.uniforms.woodcutTime = time;
      shader.vertexShader = "uniform float woodcutTime;\n" + shader.vertexShader.replace(
        "#include <project_vertex>", `
          // Flatten a clump as the shoulder camera passes through its base.
          // Use one distance per plant to keep petals and stems together.
          float clearance = 1.;
          #ifdef USE_INSTANCING
            ${flowers ? "clearance = smoothstep(1.2, 3.6, length((modelViewMatrix * instanceMatrix[3]).xyz));" : ""}
            transformed.y *= clearance;
          #endif
          vec4 sprig = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            sprig = instanceMatrix * sprig;
          #endif
          vec3 field = (modelMatrix * sprig).xyz;
          float breeze = field.x * .51 + field.z * .37 - woodcutTime * 2.46;
          float gust = sin(breeze) * .65 + sin(breeze * .38 + field.y * .51) * .32;
          float lift = ${flowers ? "max(0., position.y) * .24" : ".069"};
          // Apply the offset after instancing so stems bend in the wind
          // direction even when each instance is randomly rotated.
          #include <project_vertex>
          mvPosition.xyz += clearance * mat3(viewMatrix) * vec3(lift * (gust + .38), 0., lift * .4 * sin(breeze + .6));
          gl_Position = projectionMatrix * mvPosition;
        `);
    };
    material.customProgramCacheKey = () => flowers ? "suncrest-stems" : "suncrest-canopy";
  }

  function dressValley(group, paints) {
    // Apply to the merged meshes. The batcher still sees plain materials on
    // a new seed and can merge the same foliage into the same number of draws.
    for (const paint of paints) {
      if (canopy.has(paint)) continue;
      const animated = paint.clone();
      sway(animated, false);
      canopy.set(paint, animated);
    }
    group.traverse(mesh => {
      const paint = canopy.get(mesh.material);
      if (paint) mesh.material = paint;
    });
  }

  // Bands of broken paper-white lines on water. Flow stays attached to
  // the mesh as the waterfall stretches and the scene moves between regions.
  function water(mesh, falling = false) {
    const paint = mesh.material;
    paint.customProgramCacheKey = () => falling ? "suncrest-fall" : "suncrest-lake";
    paint.onBeforeCompile = shader => {
      shader.uniforms.woodcutTime = time;
      shader.vertexShader = "varying vec3 waterPt;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", "#include <begin_vertex>\nwaterPt = position;"
      );
      const flow = falling ? `
        float col = floor(waterPt.x * 22.);
        float path = fract(waterPt.y * 1.45 + woodcutTime * (2.6 + sin(col * 17.)) + col * .76);
        float stroke = step(.6, path) * step(.56, fract(waterPt.x * 22.));
      ` : `
        float line = waterPt.z * 23. + .145 * sin(waterPt.x * 11. + woodcutTime);
        float row = floor(line);
        float swash = waterPt.x * 4.7 + row * 65.8 - woodcutTime * .27;
        float brightness = smoothstep(.22, .88, sin(row * 2.3 + woodcutTime * 1.75));
        float stroke = brightness * step(.63, fract(swash)) * step(.9, fract(line));
        float ring = length(waterPt.xz) * 15. - woodcutTime * .65;
        stroke += smoothstep(.77,.96,length(waterPt.xz)) * smoothstep(.86,.97,fract(ring));
      `;
      shader.fragmentShader = "uniform float woodcutTime;\nvarying vec3 waterPt;\n" +
        shader.fragmentShader.replace("#include <color_fragment>", `
          #include <color_fragment>
          ${flow}
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.73, .99, .92), .77 * min(1., stroke));
        `);
    };
  }
  return { dressValley, meadow: paint => sway(paint, true), water, update: t => { time.value = t; } };
}

// A small flock of paper-cut swifts. Wings hinge at the shoulder and the
// tips lag behind the inner flight feathers. All seven share one draw.
export function swifts() {
  const geometry = new THREE.BufferGeometry();
  const verts = new THREE.BufferAttribute(new Float32Array(7 * 7 * 9), 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", verts);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    color: 0x142337, side: THREE.DoubleSide, fog: false
  }));
  mesh.frustumCulled = false;
  mesh.name = "Suncrest • swifts";
  let index, x, y, z, dx, dz;
  function vertex(span, height, ahead) {
    verts.setXYZ(index++, x + span * dz + ahead * dx, y + height, z - span * dx + ahead * dz);
  }
  function update(time, visible) {
    mesh.visible = visible;
    if (!visible) return;
    index = 0;
    for (let i = 0; i < 7; i++) {
      const t = time - i * .41, arc = t * .094 - 1.7;
      const radius = 57 + 4.9 * sin(i * 4.3) + 6 * sin(t * .27);
      dx = -sin(arc);
      dz = cos(arc);
      x = dz * radius;
      z = -dx * radius;
      y = 11 + 4.6 * sin(t * .42) + 1.76 * cos(i * 2.4);
      const beat = t * 13.5 + i * 1.85;
      const flap = Math.max(0, sin(t * 1.13 + i * .7)) ** .55;
      const bank = .24 * sin(t * .86);
      vertex(-.13,0,-.54); vertex(.13,0,-.54); vertex(0,.05,.4);
      for (const side of [-1,1]) {
        const elbow = .095 + .28 * flap * sin(beat) + bank * side;
        const tip = elbow + .32 * flap * sin(beat - .91) + bank * side;
        vertex(0,0,.27); vertex(.54 * side, elbow,.16); vertex(.54 * side,elbow,-.14);
        vertex(0,0,.27); vertex(.54 * side,elbow,-.14); vertex(0,0,-.33);
        vertex(.54 * side,elbow,.16); vertex(1.13 * side,tip,-.37); vertex(.54 * side,elbow,-.14);
      }
    }
    verts.needsUpdate = true;
  }
  return { mesh, update };
}
