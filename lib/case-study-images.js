import gb01 from "@/public/img/case-studies/graphic-builder/01.avif";
import gb01Phone from "@/public/img/case-studies/graphic-builder/01-phone.avif";
import gb02 from "@/public/img/case-studies/graphic-builder/02.avif";
import gb03 from "@/public/img/case-studies/graphic-builder/03.avif";
import bm01 from "@/public/img/case-studies/base-map/01.avif";
import bm02 from "@/public/img/case-studies/base-map/02.avif";
import bm03 from "@/public/img/case-studies/base-map/03.avif";
import bm04 from "@/public/img/case-studies/base-map/04.avif";
import bm05 from "@/public/img/case-studies/base-map/05.avif";
import bm06 from "@/public/img/case-studies/base-map/06.avif";
import bm07 from "@/public/img/case-studies/base-map/07.avif";
import bt01 from "@/public/img/case-studies/base-table/01.avif";
import bt02 from "@/public/img/case-studies/base-table/02.avif";
import bt03 from "@/public/img/case-studies/base-table/03.avif";
import bt04 from "@/public/img/case-studies/base-table/04.avif";
import bt05 from "@/public/img/case-studies/base-table/05.avif";
import bt06 from "@/public/img/case-studies/base-table/06.avif";
import bt07 from "@/public/img/case-studies/base-table/07.avif";
import bt08 from "@/public/img/case-studies/base-table/08.avif";

// Case-study screenshots, per slug, in slide order (the first is the hero). The single source for which
// files a study shows; each `id` is the profile item (CS-n.Ik) whose text is the image's alt, read from
// CaseStudies.items[].images in the locale files. Static imports give next/image the intrinsic size.
// `phoneSrc` (opt-in) is a tighter crop of the same shot for phone widths, where the full screenshot's
// detail is too small; same 16:9 shape and the same alt. A slug with no entry shows no gallery.
export const CASE_STUDY_IMAGES = {
  "base-map": [
    { id: "CS-1.I1", src: bm01 },
    { id: "CS-1.I2", src: bm02 },
    { id: "CS-1.I3", src: bm03 },
    { id: "CS-1.I4", src: bm04 },
    { id: "CS-1.I5", src: bm05 },
    { id: "CS-1.I6", src: bm06 },
    { id: "CS-1.I7", src: bm07 },
  ],
  "base-table": [
    { id: "CS-2.I1", src: bt01 },
    { id: "CS-2.I2", src: bt02 },
    { id: "CS-2.I3", src: bt03 },
    { id: "CS-2.I4", src: bt04 },
    { id: "CS-2.I5", src: bt05 },
    { id: "CS-2.I6", src: bt06 },
    { id: "CS-2.I7", src: bt07 },
    { id: "CS-2.I8", src: bt08 },
  ],
  "graphic-builder": [
    { id: "CS-3.I1", src: gb01, phoneSrc: gb01Phone },
    { id: "CS-3.I2", src: gb02 },
    { id: "CS-3.I3", src: gb03 },
  ],
};

// The study's slides: the files of `slug` joined by id with the locale's alt text and optional visible
// `note`. An image whose alt is missing from the locale is left out rather than shown without a text alternative.
export function caseStudySlides(slug, localeImages = []) {
  const byId = new Map(localeImages.map((image) => [image.id, image]));
  return (CASE_STUDY_IMAGES[slug] ?? [])
    .filter((image) => byId.get(image.id)?.alt)
    .map((image) => ({ ...image, alt: byId.get(image.id).alt, note: byId.get(image.id).note }));
}
