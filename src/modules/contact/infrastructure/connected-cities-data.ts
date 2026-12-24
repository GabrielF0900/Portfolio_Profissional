/** Cidades grandes de todos os continentes: o alcance do trabalho remoto. */
export const connectedCitiesData = {
  salvador: { latitude: -12.97, longitude: -38.5 },
  saoPaulo: { latitude: -23.55, longitude: -46.63 },
  bogota: { latitude: 4.71, longitude: -74.07 },
  mexicoCity: { latitude: 19.43, longitude: -99.13 },
  miami: { latitude: 25.76, longitude: -80.19 },
  newYork: { latitude: 40.71, longitude: -74 },
  sanFrancisco: { latitude: 37.77, longitude: -122.4 },
  buenosAires: { latitude: -34.6, longitude: -58.38 },
  lisbon: { latitude: 38.72, longitude: -9.14 },
  london: { latitude: 51.5, longitude: -0.12 },
  berlin: { latitude: 52.52, longitude: 13.4 },
  lagos: { latitude: 6.52, longitude: 3.37 },
  capeTown: { latitude: -33.92, longitude: 18.42 },
  dakar: { latitude: 14.7, longitude: -17.45 },
  nairobi: { latitude: -1.29, longitude: 36.8 },
  dubai: { latitude: 25.2, longitude: 55.27 },
  mumbai: { latitude: 19.07, longitude: 72.87 },
  santiago: { latitude: -33.45, longitude: -70.66 },
  sydney: { latitude: -33.87, longitude: 151.2 },
} as const;

export type ConnectedCity = keyof typeof connectedCitiesData;

/** As ligações de Salvador vêm primeiro e se acendem antes das outras. */
export const cityLinksData: readonly (readonly [from: ConnectedCity, to: ConnectedCity])[] = [
  ["salvador", "saoPaulo"],
  ["salvador", "bogota"],
  ["salvador", "miami"],
  ["salvador", "newYork"],
  ["salvador", "buenosAires"],
  ["salvador", "lisbon"],
  ["salvador", "london"],
  ["salvador", "lagos"],
  ["salvador", "capeTown"],
  ["salvador", "dakar"],
  ["saoPaulo", "santiago"],
  ["bogota", "mexicoCity"],
  ["miami", "sanFrancisco"],
  ["newYork", "london"],
  ["london", "berlin"],
  ["lisbon", "dakar"],
  ["berlin", "dubai"],
  ["lagos", "nairobi"],
  ["dubai", "mumbai"],
  ["capeTown", "nairobi"],
  ["mumbai", "sydney"],
];
