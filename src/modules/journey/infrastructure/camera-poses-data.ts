import type { CameraPose, CameraPoseId, ResponsiveCameraPose } from "../domain/camera-pose";

function createPose(wide: CameraPose, narrowChanges: Partial<CameraPose> = {}): ResponsiveCameraPose {
  return { wide, narrow: { ...wide, ...narrowChanges } };
}

export const cameraPosesData: Readonly<Record<CameraPoseId, ResponsiveCameraPose>> = {
  name: createPose({
    latitude: -6, longitude: -64, distance: 7.5, tilt: 0,
    offsetX: 0, offsetY: 0, skyX: -0.5, skyY: 0.1,
    sunLongitude: 62, sunLatitude: 24,
  }),
  welcome: createPose(
    {
      latitude: -9, longitude: -62, distance: 3.45, tilt: 0,
      offsetX: 0.42, offsetY: -0.06, skyX: -0.14, skyY: 0.6,
      sunLongitude: 80, sunLatitude: 20,
    },
    { distance: 5.3, offsetX: 0, offsetY: -0.47, skyX: 0.35, skyY: 0.02 },
  ),
  introduction: createPose(
    {
      latitude: -4, longitude: -56, distance: 2.5, tilt: 0,
      offsetX: -0.74, offsetY: -0.3, skyX: 0.86, skyY: -0.47,
      sunLongitude: 86, sunLatitude: 24,
    },
    { latitude: -14, distance: 4.2, offsetX: 0, offsetY: -1, skyX: -0.42, skyY: 0.74 },
  ),
  exploring: createPose(
    {
      latitude: -8, longitude: -46, distance: 5.7, tilt: 0,
      offsetX: 0, offsetY: 0.24, skyX: -0.64, skyY: 0.3,
      sunLongitude: 74, sunLatitude: 20,
    },
    { distance: 8.4, offsetY: 0.17, skyX: -0.2, skyY: 0.72 },
  ),
  salvador: createPose(
    {
      latitude: -31, longitude: -42.5, distance: 1.52, tilt: 29,
      offsetX: 0.36, offsetY: -0.12, skyX: 0.16, skyY: 0.7,
      sunLongitude: 101, sunLatitude: 30,
    },
    {
      latitude: -33, longitude: -39, distance: 1.66, tilt: 25,
      offsetX: 0.02, offsetY: -0.3, skyX: 0.3, skyY: 0.78,
    },
  ),
  /* logo acima das nuvens, onde a cena muda para o mar de Salvador */
  descent: createPose(
    {
      latitude: -15.2, longitude: -39.2, distance: 1.016, tilt: 66,
      offsetX: 0.1, offsetY: -0.05, skyX: 0.1, skyY: 1.1,
      sunLongitude: 90, sunLatitude: 14,
    },
    { offsetX: 0 },
  ),
  ascent: createPose(
    {
      latitude: -16.5, longitude: -39.2, distance: 1.024, tilt: 72,
      offsetX: 0.1, offsetY: -0.05, skyX: 0.1, skyY: 1.1,
      sunLongitude: 88, sunLatitude: 12,
    },
    { offsetX: 0 },
  ),
  /* de onde a câmera parte para acompanhar as rotas de luz */
  routes: createPose(
    {
      latitude: -14, longitude: -34, distance: 1.62, tilt: 24,
      offsetX: 0.3, offsetY: -0.1, skyX: -0.62, skyY: 0.62,
      sunLongitude: -114, sunLatitude: -6,
    },
    { distance: 1.9, offsetX: 0, offsetY: -0.2, skyX: -0.2, skyY: 0.8 },
  ),
  "sao-paulo": createPose(
    {
      latitude: -41, longitude: -50.4, distance: 1.5, tilt: 29,
      offsetX: 0.3, offsetY: -0.12, skyX: 0.16, skyY: 0.7,
      sunLongitude: 101, sunLatitude: 26,
    },
    {
      latitude: -43, longitude: -47.2, distance: 1.62, tilt: 25,
      offsetX: 0.02, offsetY: -0.3, skyX: 0.3, skyY: 0.78,
    },
  ),
  "sao-paulo-descent": createPose(
    {
      latitude: -25.8, longitude: -47.3, distance: 1.016, tilt: 66,
      offsetX: 0.1, offsetY: -0.05, skyX: 0.1, skyY: 1.1,
      sunLongitude: 90, sunLatitude: 14,
    },
    { offsetX: 0 },
  ),
  "sao-paulo-ascent": createPose(
    {
      latitude: -27, longitude: -47.3, distance: 1.024, tilt: 70,
      offsetX: 0.1, offsetY: -0.05, skyX: 0.1, skyY: 1.1,
      sunLongitude: 84, sunLatitude: 12,
    },
    { offsetX: 0 },
  ),
};
