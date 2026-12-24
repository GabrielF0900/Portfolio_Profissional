/** Paradas da seção, na ordem da visita. */
export const contactStops = ["connected-planet", "contact-paths", "farewell"] as const;

export type ContactStop = (typeof contactStops)[number];
