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
};
