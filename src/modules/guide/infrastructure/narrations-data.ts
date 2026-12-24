import type { Narration, NarrationId } from "../domain/narration";

function createNarration(id: NarrationId, text: string): Narration {
  return { text, audioUrl: `/audio/narration/${id}.mp3` };
}

/** Falas da Nimba. O texto é a legenda exata de cada gravação. */
export const narrationsData: Readonly<Record<NarrationId, Narration>> = {
  greeting: createNarration(
    "greeting",
    "Olá, boas-vindas. Eu sou a Nimba, a agente de inteligência artificial deste portfólio.",
  ),
  "name-meaning": createNarration(
    "name-meaning",
    "O meu nome é uma junção: nimbus, que em latim significa nuvem, com o A, de agente.",
  ),
  "halo-meaning": createNarration(
    "halo-meaning",
    "Nimbus também é o nome que se dá a um halo de luz. Por isso eu tenho esta forma.",
  ),
  purpose: createNarration(
    "purpose",
    "A nuvem é onde o Gabriel constrói. Ele trabalha com engenharia de software, arquitetura cloud e inteligência artificial aplicada.",
  ),
  "tour-choice": createNarration(
    "tour-choice",
    "E eu estou aqui para apresentar esse trabalho. Você gostaria de fazer uma visita guiada comigo, ou prefere explorar por conta própria?",
  ),
  "tour-accepted": createNarration(
    "tour-accepted",
    "Ótimo, eu te acompanho. A nossa primeira parada é Salvador, na Bahia.",
  ),
  "free-exploration": createNarration(
    "free-exploration",
    "Combinado, o planeta é seu. Se precisar de mim, é só me chamar.",
  ),
  acknowledgement: createNarration("acknowledgement", "Estou aqui."),
  "magnetic-field": createNarration(
    "magnetic-field",
    "O Sol lança plasma no espaço o tempo todo. O campo magnético da Terra desvia essas partículas e protege o planeta. Perto dos polos, elas acendem as auroras.",
  ),
  "moon-phases": createNarration(
    "moon-phases",
    "Daqui você também acompanha as fases da Lua, da Lua nova até a Lua de sangue. Escolha uma delas, se quiser.",
  ),
  "black-hole": createNarration(
    "black-hole",
    "Este é um buraco negro. Do centro escuro, o horizonte de eventos, nem a luz escapa. Em volta, a matéria gira, e a gravidade curva a luz dela.",
  ),
  "falling-star": createNarration(
    "falling-star",
    "Agora repare na estrela. A gravidade puxa um lado mais do que o outro, e ela se estica em um fio de gás, até desaparecer.",
  ),
  "salvador-arrival": createNarration(
    "salvador-arrival",
    "Chegamos a Salvador. O Farol da Barra ilumina a chegada, e é aqui que você conhece quem está por trás de tudo isso.",
  ),
  "about-gabriel": createNarration(
    "about-gabriel",
    "Este é Gabriel Falcão. O trabalho é construir sistemas backend robustos, seguros e escaláveis, com Java e Spring Boot, e com a arquitetura da nuvem presente desde a primeira linha de código.",
  ),
  "cloud-vision": createNarration(
    "cloud-vision",
    "Três pontos definem esse trabalho. O primeiro é a visão de nuvem, com duas certificações da Amazon: arquitetura de soluções e fundamentos de cloud.",
  ),
  "attention-to-detail": createNarration(
    "attention-to-detail",
    "O segundo é a atenção aos detalhes. O autismo se transforma em hiperfoco analítico, com rigor para revisar código e encontrar vulnerabilidades.",
  ),
  "agile-culture": createNarration(
    "agile-culture",
    "O terceiro é a cultura ágil, com Scrum, Kanban e uma documentação clara, que facilita a manutenção.",
  ),
  "career-goal": createNarration(
    "career-goal",
    "O objetivo agora é a primeira posição em desenvolvimento backend com Java. O currículo completo está aqui, pronto para baixar.",
  ),
  "experience-routes": createNarration(
    "experience-routes",
    "De Salvador saem as rotas de luz. Cada uma leva a uma etapa da experiência de Gabriel.",
  ),
  "neukox-team": createNarration(
    "neukox-team",
    "A primeira parada é a Neukox, uma iniciativa educacional de desenvolvimento colaborativo. Gabriel fundou e liderou a equipe por um ano, na entrega de três sistemas.",
  ),
  "automated-deploy": createNarration(
    "automated-deploy",
    "Na Neukox, o código seguia um caminho automático: desenvolvimento, GitHub Actions, Docker e deploy. Assim, toda entrega passava pelo mesmo processo.",
  ),
  "team-leadership": createNarration(
    "team-leadership",
    "Liderar também foi organizar pessoas: definir a arquitetura, escolher prioridades e revisar o código. Com isso, a equipe ganhou velocidade, produtividade e qualidade.",
  ),
  "rumo-platform": createNarration(
    "rumo-platform",
    "Em 2026 veio a Rumo, uma plataforma educacional criada na extensão universitária, com setenta guias em seis áreas. O projeto rendeu a Gabriel uma carta de recomendação, com o selo do Governo da Bahia.",
  ),
  "certifications-in-orbit": createNarration(
    "certifications-in-orbit",
    "Em volta do planeta estão as certificações de Gabriel. Cada satélite guarda uma credencial, e basta clicar para abrir.",
  ),
  "solutions-architect-associate": createNarration(
    "solutions-architect-associate",
    "A principal é a AWS Certified Solutions Architect, nível Associate, conquistada em março de 2026. Ela comprova o conhecimento para projetar soluções na nuvem.",
  ),
  "cloud-practitioner": createNarration(
    "cloud-practitioner",
    "Um mês antes veio a Cloud Practitioner, que comprova os fundamentos da nuvem da Amazon.",
  ),
  "aws-restart-program": createNarration(
    "aws-restart-program",
    "A formação prática veio do programa AWS re/Start, com a Escola da Nuvem: são 270 horas de nuvem, inteligência artificial e No Code.",
  ),
  "certifications-in-progress": createNarration(
    "certifications-in-progress",
    "E as próximas já estão em construção. Gabriel estuda para a Developer, nível Associate, e para a Solutions Architect, nível Professional.",
  ),
  "other-certificates": createNarration(
    "other-certificates",
    "Além dessas, são mais catorze certificados, de Java a Docker e Linux. Todos estão nesta lista.",
  ),
  "projects-on-the-planet": createNarration(
    "projects-on-the-planet",
    "Cinco pontos se acendem no planeta. Cada um guarda um projeto de Gabriel, com a arquitetura em funcionamento.",
  ),
  "order-pipeline": createNarration(
    "order-pipeline",
    "O primeiro é um pipeline de pedidos na AWS. Os pedidos chegam por uma API ou por arquivos, passam pela mesma validação e viram eventos, que seguem até o banco de dados.",
  ),
  "kubernetes-lab": createNarration(
    "kubernetes-lab",
    "Este é um laboratório de Kubernetes. São três cópias da mesma aplicação. Quando uma cai, o Kubernetes cria outra no lugar, sem ninguém precisar intervir.",
  ),
  "spring-cloud-microservices": createNarration(
    "spring-cloud-microservices",
    "Aqui, uma lista de tarefas foi dividida em microsserviços, com Java e Spring Cloud. Eles recebem a configuração de um só lugar, se encontram pelo nome e trocam avisos entre si.",
  ),
  "safewallet-core": createNarration(
    "safewallet-core",
    "A SafeWallet é uma carteira digital educacional, com backend em Java. Na AWS, o site é público, mas a aplicação e o banco de dados ficam em redes privadas.",
  ),
  "cityshield": createNarration(
    "cityshield",
    "O CityShield é uma proposta de segurança para cidades, feita em equipe no trabalho final do AWS re/Start. Ele analisa câmeras e rede ao mesmo tempo, e responde de forma automática.",
  ),
  "other-projects": createNarration(
    "other-projects",
    "Os outros projetos estão neste índice, de nuvem, backend e full stack. Basta escolher um para ver os detalhes.",
  ),
  "sao-paulo-region": createNarration(
    "sao-paulo-region",
    "Agora vamos até São Paulo, onde a AWS mantém uma região de nuvem no Brasil.",
  ),
  "datacenter-arrival": createNarration(
    "datacenter-arrival",
    "Lá embaixo está o datacenter. É em lugares assim que a nuvem existe de verdade: servidores, energia, refrigeração e muita fibra óptica.",
  ),
  "server-corridor": createNarration(
    "server-corridor",
    "Entramos no datacenter. Cada rack guarda uma área das tecnologias que Gabriel usa.",
  ),
  "backend-java": createNarration(
    "backend-java",
    "O primeiro rack é o centro do trabalho: backend em Java, com Spring Boot, segurança e banco de dados.",
  ),
  "distributed-systems": createNarration(
    "distributed-systems",
    "Aqui ficam os sistemas distribuídos. São as peças que dividem uma aplicação em microsserviços, que se encontram e conversam entre si.",
  ),
  "cloud-infrastructure": createNarration(
    "cloud-infrastructure",
    "Neste rack está a nuvem. A AWS, o Docker e o Kubernetes colocam as aplicações no ar, e o Python aparece nas funções que rodam sem servidor.",
  ),
  "daily-tools": createNarration(
    "daily-tools",
    "Estas são as ferramentas do dia a dia, para versionar o código, testar e desenhar soluções.",
  ),
  "complementary-stack": createNarration(
    "complementary-stack",
    "O último rack traz o frontend e as tecnologias complementares, como TypeScript, Node e React.",
  ),
  "way-of-working": createNarration(
    "way-of-working",
    "E o que liga todos os racks é o modo de trabalhar. São oito habilidades, da comunicação ao aprendizado contínuo, que aproximam pessoas, processos e propósito.",
  ),
  "light-through-fiber": createNarration(
    "light-through-fiber",
    "Cada projeto que nasce aqui viaja em forma de luz. Pela fibra óptica, ele sai do datacenter e chega a qualquer lugar do mundo.",
  ),
  "connected-planet": createNarration(
    "connected-planet",
    "De volta ao espaço. De Salvador, as conexões alcançam o mundo inteiro, e Gabriel está disponível para trabalho remoto global.",
  ),
  "contact-paths": createNarration(
    "contact-paths",
    "Para conversar com Gabriel, escolha um caminho: e-mail, LinkedIn, GitHub ou o currículo completo.",
  ),
  farewell: createNarration(
    "farewell",
    "Foi um prazer guiar você até aqui. Obrigada pela visita. Quando quiser rever a viagem, é só me chamar.",
  ),
};
