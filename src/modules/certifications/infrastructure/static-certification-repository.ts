import type { Certification } from "../domain/certification";
import type { CertificationRepository } from "../domain/certification-repository";
import { certificationsData } from "./certifications-data";

export class StaticCertificationRepository implements CertificationRepository {
  findAll(): readonly Certification[] {
    return certificationsData;
  }
}
