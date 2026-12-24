import Image from "next/image";
import { DetailSheet, type DetailSheetControls } from "@/shared/ui/DetailSheet";
import { DownloadLink } from "@/shared/ui/DownloadLink";
import { HighlightedList } from "@/shared/ui/HighlightedList";
import { recommendationLetterData } from "../infrastructure/recommendation-letter-data";

/** Carta de recomendação que a Plataforma Rumo rendeu. */
export function LetterDetailSheet(controls: DetailSheetControls) {
  const { title, institution, dateLabel, quote, notes, firstPage } = recommendationLetterData;

  return (
    <DetailSheet
      {...controls}
      layout="document"
      title={title}
      subtitle={institution}
      dateLabel={dateLabel}
      figure={
        <Image
          {...firstPage}
          alt={firstPage.alt}
          unoptimized
          className="h-[min(600px,74vh)] w-auto narrow:h-[250px] narrow:w-full narrow:object-cover narrow:object-top"
        />
      }
    >
      <blockquote>{quote}</blockquote>
      <HighlightedList items={notes} />
      <div className="pt-2">
        <LetterDownloadLink />
      </div>
    </DetailSheet>
  );
}

export function LetterDownloadLink() {
  const { url, fileName } = recommendationLetterData.document;
  return (
    <DownloadLink href={url} fileName={fileName} analyticsEvent="download_carta_recomendacao">
      Baixar carta
    </DownloadLink>
  );
}
