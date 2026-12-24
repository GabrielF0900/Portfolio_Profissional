import { Journey, TextVersion } from "@/modules/journey";

export default function HomePage() {
  return (
    <>
      <noscript>
        <style>{".journey { display: none; }"}</style>
      </noscript>
      <Journey>
        <TextVersion />
      </Journey>
    </>
  );
}
