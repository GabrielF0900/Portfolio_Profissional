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
};
