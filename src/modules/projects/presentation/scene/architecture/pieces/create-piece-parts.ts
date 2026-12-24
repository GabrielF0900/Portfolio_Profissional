import type { ColoredPart } from "@/shared/three/merge-colored-geometries";
import type { ArchitecturePiece } from "../../../../domain/project-architecture";
import {
  createFunctionGroupParts,
  createFunctionParts,
  createOrchestratorParts,
  createPodParts,
  createServerParts,
} from "./compute-pieces";
import {
  createBucketParts,
  createDatabaseParts,
  createEventBusParts,
  createGearParts,
  createGitRepositoryParts,
  createQueueParts,
  createRegistryParts,
  createVideoStreamParts,
} from "./data-pieces";
import {
  createApiGatewayParts,
  createEdgeNetworkParts,
  createFirewallParts,
  createLoadBalancerParts,
  createShieldParts,
} from "./network-pieces";
import {
  createCameraParts,
  createImageAnalysisParts,
  createNotificationParts,
  createPersonParts,
} from "./people-and-device-pieces";

const pieceFactories: Readonly<Record<ArchitecturePiece, () => ColoredPart[]>> = {
  "api-gateway": createApiGatewayParts,
  bucket: createBucketParts,
  camera: createCameraParts,
  database: createDatabaseParts,
  "edge-network": createEdgeNetworkParts,
  "event-bus": createEventBusParts,
  firewall: createFirewallParts,
  function: createFunctionParts,
  "function-group": createFunctionGroupParts,
  gear: createGearParts,
  "git-repository": createGitRepositoryParts,
  "image-analysis": createImageAnalysisParts,
  "load-balancer": createLoadBalancerParts,
  notification: createNotificationParts,
  orchestrator: createOrchestratorParts,
  person: createPersonParts,
  pod: createPodParts,
  queue: createQueueParts,
  registry: createRegistryParts,
  server: createServerParts,
  shield: createShieldParts,
  "video-stream": createVideoStreamParts,
};

/** Peças 3D de um serviço, apoiadas na origem e viradas para a câmera. */
export function createPieceParts(piece: ArchitecturePiece): ColoredPart[] {
  return pieceFactories[piece]();
}
