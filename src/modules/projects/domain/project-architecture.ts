/** Forma com que cada serviço aparece na arquitetura. */
export type ArchitecturePiece =
  | "api-gateway"
  | "bucket"
  | "camera"
  | "database"
  | "edge-network"
  | "event-bus"
  | "firewall"
  | "function"
  | "function-group"
  | "gear"
  | "git-repository"
  | "image-analysis"
  | "load-balancer"
  | "notification"
  | "orchestrator"
  | "person"
  | "pod"
  | "queue"
  | "registry"
  | "server"
  | "shield"
  | "video-stream";

export type ArchitectureColor = "cool" | "warm" | "green" | "pink";

/** Da esquerda para a direita e do fundo para a frente da plataforma, a partir do centro. */
export type PlatformPoint = readonly [x: number, z: number];

export interface ArchitectureNode {
  id: string;
  piece: ArchitecturePiece;
  title: string;
  role: string;
  position: PlatformPoint;
}

export interface ArchitectureConnection {
  from: string;
  to: string;
  /** Comando de quem administra, e não um caminho dos dados. */
  isControl?: boolean;
}

/** Moldura que agrupa os serviços de uma mesma rede. */
export interface ArchitectureNetwork {
  name: string;
  color: ArchitectureColor;
  center: PlatformPoint;
  size: readonly [width: number, depth: number];
  namePosition: PlatformPoint;
}

/** Um pedido que percorre as ligações, de serviço em serviço. */
export interface ArchitectureTrip {
  route: readonly string[];
  color: ArchitectureColor;
  /** Segundos desde o começo do ciclo. */
  startsAt: number;
}

/** Serviço que cai e é substituído a cada ciclo. */
export interface NodeFailure {
  nodeId: string;
  failsAt: number;
  recoversAt: number;
}

export interface ProjectArchitecture {
  projectSlug: string;
  accent: ArchitectureColor;
  /** Segundos até a demonstração recomeçar. */
  cycleSeconds: number;
  nodes: readonly ArchitectureNode[];
  connections: readonly ArchitectureConnection[];
  networks: readonly ArchitectureNetwork[];
  trips: readonly ArchitectureTrip[];
  failure?: NodeFailure;
}
