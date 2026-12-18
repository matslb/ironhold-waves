import * as THREE from "../vendor/three-0.160.0.module.min.js";

// The ink target uses half-float color and Three's unsigned-int depth texture.
// A sample count is usable only if both attachments support it.
function inkSamples(renderer) {
  const gl = renderer.getContext?.();
  if (!gl?.getInternalformatParameter) return [];
  const counts = format => gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES);
  const color = counts(gl.RGBA16F), depth = counts(gl.DEPTH_COMPONENT24);
  return [2, 4].filter(n => color?.includes(n) && depth?.includes(n));
}

// A single scene draw supplies both pigment and depth. Mark the *near* side
// of a silhouette so distant hills never acquire a heavy black halo.
export function makeInkPass(renderer) {
  const available = !!(renderer.capabilities.isWebGL2 && renderer.extensions.has("EXT_color_buffer_float"));
  const sampleOptions = available ? inkSamples(renderer) : [];
  const size = new THREE.Vector2();
  const paper = new THREE.Scene();
  const screen = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let frame, samples = 0;
  const shader = new THREE.ShaderMaterial({
    uniforms: {
      engrave: { value: true }, sharpen: { value: false }, occlusion: { value: false },
      slope: { value: new THREE.Vector2() },
      dye: { value: null }, relief: { value: null },
      fogColor: { value: new THREE.Color() }, fogDensity: { value: 0 },
      pixel: { value: new THREE.Vector2() }, planes: { value: new THREE.Vector2() }
    },
    vertexShader: `
      varying vec2 st;
      void main() { st = uv; gl_Position = vec4(position.xy, 0., 1.); }
    `,
    fragmentShader: `
      // Low-precision depth samples turn a gentle slope into regular steps,
      // which the contour pass mistakes for silhouettes on mobile GPUs.
      uniform highp sampler2D dye, relief;
      uniform vec2 pixel, planes, slope;
      uniform bool engrave, sharpen, occlusion;
      uniform vec3 fogColor;
      uniform float fogDensity;
      varying vec2 st;
      float distanceAt(vec2 uv) {
        float z = texture2D(relief, uv).x;
        return planes.x * planes.y / (planes.y * (1.0 - z) + z * planes.x);
      }
      // Reconstruct the view-space surface from the depth already used by ink.
      // Pick the side with less depth change at a silhouette. Ignore background,
      // distant scenery and the first-person hands in their separate depth range.
      vec3 pointAt(vec2 uv, float z) {
        return vec3((uv * 2. - 1.) * slope, -1.) * z;
      }
      vec3 tangentAt(vec3 p, vec2 stepUV) {
        vec3 a = pointAt(st + stepUV, distanceAt(st + stepUV)) - p;
        vec3 b = p - pointAt(st - stepUV, distanceAt(st - stepUV));
        return abs(a.z) < abs(b.z) ? a : b;
      }
      float occlusionAt(float d) {
        if (d < .22 || d > 45.) return 0.;
        vec3 p = pointAt(st, d);
        vec3 normal = normalize(cross(tangentAt(p, vec2(pixel.x, 0.)), tangentAt(p, vec2(0., pixel.y))));
        // A spiral of samples within about 35 cm, independent of resolution and FOV.
        vec2 ray = vec2(1., 0.);
        float sum = 0.;
        for (int i = 0; i < 10; i++) {
          vec2 uv = st + ray * (.019 + .017 * float(i)) / (d * slope);
          // Read at the texel center to keep a flat surface flat.
          uv = (floor(uv / pixel) + .5) * pixel;
          vec3 delta = pointAt(uv, distanceAt(uv)) - p;
          float r = max(.001, length(delta));
          sum += max(0., dot(normal, delta) / r - .09) * (1. - smoothstep(.18, .52, r));
          ray = mat2(-.73737,.67549,-.67549,-.73737) * ray;
        }
        return min(.36, sum * .13) * (1. - smoothstep(22., 45., d));
      }
      void main() {
        vec2 dx = vec2(pixel.x, 0.), dy = vec2(0., pixel.y);
        float d = distanceAt(st);
        vec3 color = texture2D(dye, st).rgb;
        if (sharpen) {
          vec3 mean = .25 * (texture2D(dye, st-dx).rgb + texture2D(dye, st+dx).rgb
                          + texture2D(dye, st-dy).rgb + texture2D(dye, st+dy).rgb);
          // Bound contrast around bright lamps and other HDR highlights.
          vec3 limit = color * .18;
          color += clamp(.55 * (color - mean), -limit, limit);
        }
        if (occlusion) color *= 1. - occlusionAt(d);
        gl_FragColor = vec4(color, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        float mist = d < planes.y * .999 ? 1. - exp(-fogDensity * fogDensity * d * d) : 0.;
        if (!engrave) {
          gl_FragColor = vec4(mix(gl_FragColor.rgb, fogColor, mist), 1.);
          return;
        }
        float farthest = max(max(distanceAt(st-dx), distanceAt(st+dx)),
                             max(distanceAt(st-dy), distanceAt(st+dy)));
        // Keep a fine contour on gates and treetops after the bold
        // foreground ink recedes. Fade it out before the far ridges.
        float weight = mix(.82, .23, smoothstep(13., 58., d)) * (1. - smoothstep(66., 143., d));
        float edge = smoothstep(0.023, 0.10, farthest / d - 1.) * weight;
        vec3 paper = vec3(1.,0.953,0.817), ink = vec3(0.029,0.09,0.18);
        vec3 c = gl_FragColor.rgb;
        float light = dot(c, vec3(0.26, 0.64, 0.1));
        float shade = 1.0 - smoothstep(0.2, 0.64, light);
        // Keep the paper grain still and directionless, even on flat shadows.
        vec3 p = fract(gl_FragCoord.xyx * .1031);
        p += dot(p, p.yzx + 33.33);
        float grain = fract((p.x + p.y) * p.z) - .5;
        float cut = (floor(light * 7. + .5) / 7. - light) * .34;
        c = mix(vec3(light), c, 1.13);
        c = (c + cut) * mix(vec3(1.), paper, light * .67);
        c += ink * (1. - light) * .74;
        // Preserve the average ink tint without drawing strokes across surfaces.
        c = mix(c, ink, .045 * shade);
        c = mix(c, ink, edge);
        // The direct renderer mixes FogExp2 in display space. Use the
        // same curve and color here, after grading. Sky writes no depth.
        gl_FragColor = vec4(mix(c + grain * .012, fogColor, mist), 1.);
      }
    `,
    depthTest: false, depthWrite: false
  });
  paper.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shader));
  function renderHands(hands) {
    if (!hands) return;
    // Fit the hands into the nearest part of the depth buffer. This keeps
    // them in front of walls without clearing the depth used for ink and fog.
    const m = hands.camera.projectionMatrix.elements;
    const z = m[10], offset = m[14];
    const { autoClear } = renderer;
    const { autoReset } = renderer.info;
    try {
      m[10] = z * .65 + .35;
      m[14] = offset * .65;
      renderer.autoClear = renderer.info.autoReset = false;
      renderer.render(hands.scene, hands.camera);
    } finally {
      renderer.autoClear = autoClear;
      renderer.info.autoReset = autoReset;
      m[10] = z;
      m[14] = offset;
    }
  }
  function releaseFrame() {
    if (!frame) return;
    frame.dispose();
    frame = null;
    shader.uniforms.dye.value = shader.uniforms.relief.value = null;
  }
  function draw(scene, camera, skipInk, hands) {
    const uniforms = shader.uniforms;
    if (!available || (skipInk && !samples && !uniforms.sharpen.value && !uniforms.occlusion.value)) {
      releaseFrame();
      renderer.render(scene, camera);
      renderHands(hands);
      return;
    }
    uniforms.engrave.value = !skipInk;
    const projection = camera.projectionMatrix.elements;
    uniforms.slope.value.set(1 / projection[0], 1 / projection[5]);
    renderer.getDrawingBufferSize(size);
    if (!frame) {
      frame = new THREE.WebGLRenderTarget(size.x, size.y, {
        samples, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(size.x, size.y)
      });
      shader.uniforms.dye.value = frame.texture;
      shader.uniforms.relief.value = frame.depthTexture;
    }
    frame.setSize(size.x, size.y);
    shader.uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    shader.uniforms.planes.value.set(camera.near, camera.far);
    // Applying fog to linear HDR values before ACES makes distant
    // objects wash out much earlier than in the direct render path.
    const fog = scene.fog;
    const density = fog?.density ?? 0;
    shader.uniforms.fogDensity.value = density;
    if (fog) {
      shader.uniforms.fogColor.value.copy(fog.color).convertLinearToSRGB();
      fog.density = 0;
    }
    try {
      renderer.setRenderTarget(frame);
      renderer.render(scene, camera);
      renderHands(hands);
    } finally {
      renderer.setRenderTarget(null);
      if (fog) fog.density = density;
    }
    // Include the world in the live performance readout.
    renderer.info.autoReset = false;
    renderer.render(paper, screen);
    renderer.info.autoReset = true;
  }
  draw.available = available;
  draw.sampleOptions = sampleOptions;
  draw.configure = ({ aa, sharpen, occlusion }) => {
    shader.uniforms.sharpen.value = !!sharpen;
    shader.uniforms.occlusion.value = !!occlusion;
    const next = sampleOptions.includes(aa) ? aa : 0;
    if (next === samples) return;
    releaseFrame();
    samples = next;
  };
  return draw;
}

export { makeMiniaturist } from "./miniature.js";
