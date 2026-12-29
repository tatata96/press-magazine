import {getImageProps} from "next/image";
import type {MagazinePage} from "./reader-pages";

/** Points an image element at the optimised page file that suits the given display width. */
export function setPageImageSource(
  image: HTMLImageElement,
  page: MagazinePage,
  displayWidth: number,
) {
  const {props} = getImageProps({
    src: page.src,
    alt: page.alt,
    width: 2400,
    height: 3272,
    sizes: `${Math.ceil(displayWidth)}px`,
  });

  image.sizes = props.sizes ?? "";
  image.srcset = props.srcSet ?? "";
  image.src = props.src;
}
