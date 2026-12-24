import { profile } from "@/modules/about";
import { contactChannels } from "@/modules/contact";
import { SITE_ADDRESS } from "@/shared/site/site-address";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.fullName,
  alternateName: profile.displayName,
  jobTitle: "Desenvolvedor Backend Java",
  url: SITE_ADDRESS,
  sameAs: contactChannels.map(({ url }) => url).filter((url) => url.startsWith("https://")),
};

/** Diz aos buscadores de quem é o portfólio e quais são os perfis oficiais. */
export function PersonStructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
    />
  );
}
