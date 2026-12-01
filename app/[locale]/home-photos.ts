// The photos on the home page, from left to right, each with its own way of following the
// cursor: `share` is how much of the full vertical drift it takes (the sign is its
// direction) and `followSeconds` is how long it takes to catch up.
export const HOME_PHOTOS = [
  {number: 1, share: -0.85, followSeconds: 1.6},
  {number: 3, share: 0.7, followSeconds: 0.4},
  {number: 11, share: -0.45, followSeconds: 0.8},
  {number: 5, share: 1, followSeconds: 2},
  {number: 10, share: -0.65, followSeconds: 0.3},
  {number: 9, share: 0.5, followSeconds: 1},
].map(({number, ...motion}) => ({
  src: `/images/newsletter/newsletter-${number}.jpg`,
  ...motion,
}));
