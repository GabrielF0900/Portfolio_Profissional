import type { ProjectStop } from "../domain/project-stop";

export interface FeaturedStopText {
  stop: ProjectStop;
  projectSlug: string;
  title: string;
  tagline: string;
  dateLabel: string;
  description: string;
  /** Sai do celular para a arquitetura ter mais espaço. */
  complement: string;
  technologies: readonly string[];
}

/** Textos curtos das paradas. A versão em texto traz todos os projetos. */
export const projectsOverviewData = {
  title: "Projetos em destaque",
  description:
    "Cinco projetos de cloud, backend e segurança, cada um com a sua arquitetura funcionando.",
};

export const featuredStopsData: readonly FeaturedStopText[] = [
  {
    stop: "order-pipeline",
    projectSlug: "aws-serverless-event-driven-order-pipeline",
    title: "Pipeline de pedidos",
    tagline: "Pedidos processados por eventos na AWS",
    dateLabel: "Dezembro de 2026",
    description: "Dois canais de entrada seguem para uma fila única, com a mesma validação.",
    complement:
      "Quem recebe o pedido não espera pelo processamento, porque cada etapa trabalha por conta própria.",
    technologies: ["Python", "Lambda", "SQS", "EventBridge", "DynamoDB"],
  },
  {
    stop: "kubernetes-lab",
    projectSlug: "todo-list-k8s-lab",
    title: "Laboratório de Kubernetes",
    tagline: "Do microsserviço ao cluster",
    dateLabel: "Julho de 2026",
    description:
      "Uma aplicação Spring Boot com três cópias, chamadas de Pods, atrás de um endereço fixo.",
    complement:
      "Observe o Pod 2: ele cai, o tráfego continua nos outros e o Deployment cria um novo.",
    technologies: ["Kubernetes", "Docker", "Spring Boot", "Java"],
  },
  {
    stop: "spring-microservices",
    projectSlug: "todo-list-spring-cloud-microservices",
    title: "Microsserviços com Spring Cloud",
    tagline: "Lista de tarefas dividida em serviços",
    dateLabel: "Julho de 2026",
    description: "A configuração sai de um repositório Git e chega a cada serviço.",
    complement:
      "O Eureka informa onde cada um está, e o serviço de tarefas avisa o de notificações.",
    technologies: ["Java", "Spring Boot", "Spring Cloud", "OpenFeign"],
  },
  {
    stop: "safewallet",
    projectSlug: "safewallet-core",
    title: "SafeWallet Core",
    tagline: "Carteira digital educacional na AWS",
    dateLabel: "Maio a junho de 2026",
    description:
      "O site é entregue pelo CloudFront. As operações passam pelo balanceador até a API em Java.",
    complement:
      "Aplicação e banco de dados ficam em redes privadas, sem acesso direto pela internet.",
    technologies: ["Java", "Spring Security", "Next.js", "ECS Fargate", "RDS"],
  },
  {
    stop: "cityshield",
    projectSlug: "cityshield",
    title: "CityShield",
    tagline: "Proposta de segurança para cidades",
    dateLabel: "Trabalho final do AWS re/Start, em equipe",
    description: "Câmeras e registros de rede são analisados ao mesmo tempo.",
    complement:
      "Quando surge uma ameaça, a resposta é automática: avisar as equipes ou bloquear o ataque.",
    technologies: ["Rekognition", "GuardDuty", "Lambda", "WAF"],
  },
];
