/**
 * Everything about the 3D scene that you might want to swap: the avatar file,
 * how it is oriented, where its neck bends, and the posters used before the
 * scene loads (or instead of it). The scroll choreography in app/_scene reads
 * these values, so replacing the avatar does not mean rewriting the animation.
 */

export type Vec3 = readonly [number, number, number];

export const avatar = {
  /**
   * The model. Any GLB works. A rigged model (with Head/Neck bones, or ARKit
   * eye morph targets) is driven through its rig; a single static mesh, like
   * the current one, is turned with the neck deformation below.
   */
  url: "/models/adrian.glb",

  /** This GLB faces +X. Turning it -90° about Y makes it face the camera (+Z). */
  rotationY: -Math.PI / 2,
  scale: 1,
  position: [0, 0, 0] as Vec3,

  /**
   * Neck deformation for static meshes, in the model's own space (before the
   * rotation above). Vertices above the blend band turn with the head; those
   * below stay with the shoulders. `tilt` leans the band so the chin (in front)
   * turns fully while the back of the neck blends higher, as a real neck does.
   */
  neck: {
    pivot: [-0.03, -0.02, 0] as Vec3,
    blendFrom: -0.075,
    blendTo: 0.045,
    /** Forward axis of the model and how much it tilts the blend band. */
    forward: [1, 0, 0] as Vec3,
    tilt: 0.35,
  },

  /** Bone names tried, in order, when the model has a skeleton. */
  bones: {
    head: ["Head", "head", "mixamorigHead", "CC_Base_Head"],
    neck: ["Neck", "neck", "mixamorigNeck", "CC_Base_NeckTwist01"],
    chest: ["Spine2", "Spine1", "spine_03", "mixamorigSpine2", "CC_Base_Spine02"],
    leftEye: ["LeftEye", "eye_L", "mixamorigLeftEye", "CC_Base_L_Eye"],
    rightEye: ["RightEye", "eye_R", "mixamorigRightEye", "CC_Base_R_Eye"],
  },

  /** ARKit-style morph targets used for gaze, when present. */
  morphs: {
    lookDown: ["eyeLookDownLeft", "eyeLookDownRight"],
    lookLeft: ["eyeLookOutLeft", "eyeLookInRight"],
    lookRight: ["eyeLookInLeft", "eyeLookOutRight"],
    blink: ["eyeBlinkLeft", "eyeBlinkRight"],
  },

  /**
   * The portrait frame in world space (after rotation): from the chest, where
   * the panel crops the bust, to a little above the hair. `eye` is where the
   * camera sits for an eye-level portrait.
   */
  frame: {
    top: 0.53,
    bottom: -0.39,
    centerX: 0,
    eye: [0, 0.17, 0.2] as Vec3,
  },
} as const;

/** Posters rendered from the scene itself (see scripts/render-posters.mjs). */
export const portrait = {
  poster: "/images/portrait.webp",
  posterWidth: 1200,
  posterHeight: 1000,
  alt: "Anchelo Adrian, a softly lit 3D portrait in glasses and a blue shirt, smiling at the camera.",
} as const;

/** Scene palette, matched to the page tokens. */
export const scenePalette = {
  mist: "#e4e5e3",
  paper: "#f8f8f5",
  graphite: "#272725",
  laptopBody: "#2b2b29",
  laptopKeys: "#1d1d1c",
  bezel: "#111110",
  lime: "#e5ff00",
} as const;
