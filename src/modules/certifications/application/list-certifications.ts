import type { Certification } from "../domain/certification";
import type { CertificationRepository } from "../domain/certification-repository";

export function listAllCertifications(
  repository: CertificationRepository,
): readonly Certification[] {
  return repository.findAll();
}

export function listMainCertifications(repository: CertificationRepository): Certification[] {
  return repository
    .findAll()
    .filter((certification) => certification.isMain && certification.status === "earned");
}

export function listCertificationsInProgress(
  repository: CertificationRepository,
): Certification[] {
  return repository.findAll().filter((certification) => certification.status === "in-progress");
}

export function listOtherCertificates(repository: CertificationRepository): Certification[] {
  return repository.findAll().filter((certification) => !certification.isMain);
}
