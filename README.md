# Portfólio Profissional — Gabriel Falcão

![Banner do portfólio](.github/assets/portfolio-banner.jpg)

Portfólio de Desenvolvedor Backend Java, com projetos em Spring Boot, sistemas distribuídos, arquitetura Cloud-Native e AWS.

## Tecnologias

- Next.js 14.2.35 e React 18.3.1
- TypeScript e Tailwind CSS
- Three.js e shaders GLSL
- pnpm 9

## Arquitetura

Monólito modular em camadas. Cada módulo cuida de um assunto e só pode ser usado pela sua entrada pública. O ESLint recusa importações que furam essas regras.

```text
src/
  app/                 página, fontes e estilos globais
  modules/
    journey/           condução da viagem: câmera, etapas, menu e versão em texto
    opening/           código que forma o nome e tela de carregamento
    guide/             Nimba: falas, legendas e forma
    space/             planeta, céu, Lua, Sol, cometas e satélites
    black-hole/        buraco negro de “Explorar”: luz curvada, disco de matéria e corpos em queda
    about/             seção Sobre: textos e a cena de Salvador, com o Farol da Barra
    experience/        seção Experiência: textos, rota de luz e estações em órbita
    certifications/    seção Certificações: credenciais, satélites em órbita e telescópio
    projects/          seção Projetos: arquiteturas em funcionamento, índice e miniaturas 3D
    technologies/      seção Tecnologias e Skills: chegada a São Paulo, datacenter, racks e núcleo de skills
    contact/           seção Contato: planeta conectado, quatro caminhos em 3D e despedida
  shared/              peças sem regra de negócio: áudio, estado, matemática, 3D e interface
                       (`three/reduced-resolution` calcula o planeta em menos pontos e devolve a nitidez)
```

Dentro de um módulo:

- `domain/`: tipos e regras, sem React, Next.js ou Three.js.
- `application/`: casos de uso. Depende só do domínio.
- `infrastructure/`: dados e repositórios.
- `presentation/`: componentes React, cenas 3D e shaders.
- `index.ts` e `scene.ts`: entradas públicas. A segunda reúne o que depende do Three.js e só é baixada junto com a viagem.

## Desenvolvimento

Requer Node.js 20 ou superior e pnpm via Corepack.

```bash
corepack enable
pnpm install
pnpm dev
```

Validações e build:

```bash
pnpm typecheck
pnpm lint
pnpm build
pnpm check
pnpm start
```

## Otimização de imagens

As imagens ativas ficam organizadas em `public/images/`. Para recriar os WebP quando os arquivos-fonte definidos no script estiverem disponíveis:

```bash
pnpm optimize:images
```

O script usa Sharp, limita as dimensões ao tamanho necessário na interface e não amplia imagens menores.

## Atualização, commit e push

```bash
pnpm run push -- "chore: mensagem do commit"
```

Esse comando atualiza `src/shared/site/last-update.ts` com o horário de Brasília, adiciona o arquivo ao Git, cria o commit com a mensagem informada e executa o push. Revise o diretório de trabalho antes de utilizá-lo.

## Links

- [Portfólio](https://www.gabrielfalcaodacruz.tech/)
- [GitHub](https://github.com/GabrielF0900)
- [LinkedIn](https://www.linkedin.com/in/gabrielfalcaodev/)
