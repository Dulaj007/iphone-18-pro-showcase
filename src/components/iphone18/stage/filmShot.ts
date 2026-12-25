import * as THREE from "three";

/**
 * The opening shot of the camera film, taken from tools/renders/film_camera.py.
 * The 3D phone flies to exactly this place, so the film can take over without a visible cut.
 */
const START = { eye: new THREE.Vector3(0.42, 0.86, -1.62), target: new THREE.Vector3(0.09, 0.565, -0.08), lens: 62 };
const OPENED = { eye: new THREE.Vector3(-0.98, 0.86, -1.62), target: new THREE.Vector3(-0.035, 0.545, -0.43), lens: 53 };
const SECONDS = 3.04; // The camera of the film stands still after that
const HALF_SENSOR = 18; // Millimeters
const PHONE_SCALE = 2; // Size of the phone model in the stage

const mix = THREE.MathUtils.lerp;
const UP = new THREE.Vector3(0, 1, 0);

export type Shot = {
  position: THREE.Vector3; // Of the phone, seen from the camera of the stage
  rotation: THREE.Quaternion;
  spread: number; // Half the width of the picture in a distance of 1
};

const eye = new THREE.Vector3();
const target = new THREE.Vector3();
const matrix = new THREE.Matrix4();

/** Where the phone is after some seconds of the film. */
export function shotAt(seconds: number, shot: Shot) {
  const move = THREE.MathUtils.smootherstep(seconds, 0, SECONDS);
  eye.lerpVectors(START.eye, OPENED.eye, move);
  target.lerpVectors(START.target, OPENED.target, move);
  shot.rotation.setFromRotationMatrix(matrix.lookAt(eye, target, UP)).invert();
  shot.position.copy(eye).negate().applyQuaternion(shot.rotation).multiplyScalar(PHONE_SCALE);
  shot.spread = HALF_SENSOR / mix(START.lens, OPENED.lens, move);
}

export type Frame = { left: number; right: number; top: number; bottom: number };

/** The part of the picture that the window shows, in a distance of 1. `box` is the film on the page. */
export function frameOf(box: DOMRect, width: number, height: number, spread: number): Frame {
  const unit = (spread * 2) / box.width;
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  return { left: -x * unit, right: (width - x) * unit, top: y * unit, bottom: (y - height) * unit };
}
