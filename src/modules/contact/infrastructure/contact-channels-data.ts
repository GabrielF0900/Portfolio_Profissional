import type { ContactChannel } from "../domain/contact-channel";

export const contactChannelsData: readonly ContactChannel[] = [
  {
    id: "email",
    name: "E-mail",
    value: "falcaocruz.tech@gmail.com",
    url: "mailto:falcaocruz.tech@gmail.com",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    value: "/in/gabrielfalcaodev",
    url: "https://www.linkedin.com/in/gabrielfalcaodev/",
  },
  {
    id: "github",
    name: "GitHub",
    value: "GabrielF0900",
    url: "https://github.com/GabrielF0900",
  },
];
