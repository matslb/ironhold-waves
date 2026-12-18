import { EYE_HEIGHT, KNIGHT_VISOR_HEIGHT } from "./suncrestHeroes.js";

// The bow and staff launch along the same eye line as the camera.
export { EYE_HEIGHT };

// The orbit pitch is shared across views. Its reticle is above center,
// so carry that elevation into the centered first-person sight line.
export const SHOULDER_FOV = 58;
export const RETICLE_NDC_Y = .24;

function boundedFov(value) {
  return Number.isFinite(value) ? Math.max(50, Math.min(74, value)) : SHOULDER_FOV;
}

export function sightOffset(shoulderFov = SHOULDER_FOV) {
  return Math.atan(RETICLE_NDC_Y * Math.tan(boundedFov(shoulderFov) * Math.PI / 360));
}

export const SIGHT_OFFSET = sightOffset();

export function setPerspective(camera, reticle, first, shoulderFov = SHOULDER_FOV) {
  camera.fov = boundedFov(shoulderFov) + (first ? 16 : 0);
  camera.updateProjectionMatrix();
  if (reticle) reticle.style.top = `${(1 - (first ? 0 : RETICLE_NDC_Y)) * 50}%`;
}

// Follow the rider through a vault, but keep combat pose, head roll and
// weapon movement independent of the view.
export function placeEyes(camera, feet, yaw, pitch, saddleBob = 0, character) {
  camera.position.copy(feet);
  camera.position.y += (character === "knight" ? KNIGHT_VISOR_HEIGHT : EYE_HEIGHT) - saddleBob;
  camera.rotation.set(pitch, yaw, 0, "YXZ");
  camera.updateMatrixWorld();
}
