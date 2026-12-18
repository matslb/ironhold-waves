import { EYE_HEIGHT, KNIGHT_VISOR_HEIGHT } from "./suncrestHeroes.js";

// The bow and staff launch along the same eye line as the camera.
export { EYE_HEIGHT };

// The orbit pitch is shared across views. Its reticle is above center,
// so carry that elevation into the centered first-person sight line.
export const SHOULDER_FOV = 58;
export const RETICLE_NDC_Y = .24;
export const SIGHT_OFFSET = Math.atan(RETICLE_NDC_Y * Math.tan(SHOULDER_FOV * Math.PI / 360));

export function setPerspective(camera, reticle, first) {
  camera.fov = first ? 74 : SHOULDER_FOV;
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
