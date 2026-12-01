import type {Metadata} from "next";
import {getTranslations} from "next-intl/server";
import {getPageMetadata} from "@/lib/seo";
import MapDesign from "./MapDesign";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  const metadata = await getPageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/4",
    absoluteTitle: true,
  });

  // An alternative home page design under review, so it stays out of search results.
  return {...metadata, robots: {index: false, follow: false}};
}

// Alternative design: the map, with a sidebar for trying out its type and animation. It
// opens with the phrases in the Pressed typeface and lines drawn steadily outward from
// Istanbul.
export default function PressedMapPage() {
  return <MapDesign lineStyle="draw" headlineFont="pressed" hasControls />;
}
