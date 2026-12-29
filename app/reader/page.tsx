import BookReader from "./BookReader";
import {MAGAZINE_PAGES} from "./reader-pages";

export default function ReaderPage() {
  return <BookReader pages={MAGAZINE_PAGES} />;
}
