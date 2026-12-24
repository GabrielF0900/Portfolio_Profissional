/** Parte 3D do módulo. Fica separada para o Three.js só ser baixado junto com a viagem. */
export type { MoonPlacement } from "./presentation/moon-and-sun/Moon";
export type { DiscPlacement } from "./presentation/planets/PlanetDisc";
export { BLOOD_MOON_INDEX } from "./presentation/moon-and-sun/moon-phases-data";
export { SpaceScene, type SpaceView } from "./presentation/SpaceScene";
export { DescentEffects } from "./presentation/descent/DescentEffects";
export { createRockGeometry } from "./presentation/meteors/create-rock-geometry";
export { Meteor, type MeteorPath } from "./presentation/meteors/Meteor";
