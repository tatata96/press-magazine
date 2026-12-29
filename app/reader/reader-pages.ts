export type MagazinePage = {
  src: string;
  alt: string;
};

// Temporary prototype pages: the cover and campaign photography already in the project.
export const MAGAZINE_PAGES: MagazinePage[] = [
  {src: "/images/cover-no1.jpeg", alt: "Cover of Press No1"},
  ...Array.from({length: 13}, (_, index) => ({
    src: `/images/newsletter/newsletter-${index + 1}.jpg`,
    alt: `Page ${index + 2}`,
  })),
];
