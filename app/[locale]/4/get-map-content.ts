import {getTranslations} from "next-intl/server";
import type {MapContent} from "./map-content";

export async function getMapContent(): Promise<MapContent> {
  const [header, home, t] = await Promise.all([
    getTranslations("Header"),
    getTranslations("HomeStage"),
    getTranslations("LandingMap"),
  ]);

  return {
    phrases: [0, 1, 2, 3].map((index) => t(`headline.${index}`)),
    notes: {issue: home("issue"), intro: home("about")},
    cityNames: {
      istanbul: t("cities.istanbul"),
      paris: t("cities.paris"),
      milan: t("cities.milan"),
      london: t("cities.london"),
      berlin: t("cities.berlin"),
      newYork: t("cities.newYork"),
    },
    pageNames: {
      about: header("about"),
      newsletter: header("newsletter"),
      shop: header("subscribe"),
    },
    shopButtonLabel: t("shopButton"),
  };
}
