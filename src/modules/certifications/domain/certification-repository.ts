import type { Certification } from "./certification";

export interface CertificationRepository {
  findAll(): readonly Certification[];
}
