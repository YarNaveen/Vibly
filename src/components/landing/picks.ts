/** Hand-picked Pexels photos for the landing page: the strongest image for each kind of business. */
export const PICK = {
  "home-interiors": "1571460",
  furniture: "1866149",
  "health-clinic": "18870282",
  portfolio: "19613670",
  restaurant: "958545",
  cafe: "3670580",
  fashion: "37851044",
  sareeGreen: "39317604",
  latteArt: "35667656",
  diningRoom: "776538",
} as const;
export type PickKey = keyof typeof PICK;

/** Photos for the sample posters in the showcase, matched to each poster's offer. */
export const POSTER_PICK: Record<string, string> = {
  "home-interiors": "1643383",
  furniture: "1866149",
  "health-clinic": "5998443",
  portfolio: "7516554",
  restaurant: "958545",
  cafe: "33217892",
  fashion: "37851044",
};
