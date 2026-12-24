/** Liga os casos de uso ao repositório usado pelo site. */
import * as useCases from "./application/list-certifications";
import { StaticCertificationRepository } from "./infrastructure/static-certification-repository";

const repository = new StaticCertificationRepository();

export const listAllCertifications = () => useCases.listAllCertifications(repository);
export const listMainCertifications = () => useCases.listMainCertifications(repository);
export const listCertificationsInProgress = () =>
  useCases.listCertificationsInProgress(repository);
export const listOtherCertificates = () => useCases.listOtherCertificates(repository);
