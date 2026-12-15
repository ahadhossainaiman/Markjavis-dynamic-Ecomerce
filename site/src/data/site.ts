// Business facts and fixed site structure, taken from the original site.
const MEDIA = "https://static.wixstatic.com/media/";

export const BUSINESS = {
  name: "Afrimax Equipments",
  address: "2 Turner Road, Industrial Area, Kimberley, Northern Cape, 8301, South Africa",
  addressLines: ["2 Turner Road", "Industrial Area", "Kimberley, 8301", "Northern Cape, South Africa"],
  phone: "053 004 0498",
  phoneHref: "+27530040498",
  email: "sales@primeequipsolutions.co.za",
};

export const LOGO_URL = "/brand/afrimax-logo-800.png";
export const ICON_URL = "/brand/favicon-64.png";
export const HERO_URL = MEDIA + "81bfa3_00107d5199b04c1db319cf75c011c5d6~mv2.jpg";

export const NAV = [
  { label: "Shop Equipment", href: "/shop" },
  { label: "Catering Equipment", href: "/catering-equipment" },
  { label: "Poultry Equipment", href: "/category/poultry-equipment" },
  { label: "Home & Hardware", href: "/category/home-hardware" },
  { label: "New Arrivals", href: "/category/new-arrivals" },
  { label: "Best Sellers", href: "/category/best-sellers" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** The seven home-page departments, with the photo uploaded to the site's Wix Media. */
export const HOME_DEPARTMENTS = [
  { slug: "food-preparation", name: "Food Preparation", blurb: "Mixers, food processors, slicers and dough equipment.", image: MEDIA + "81bfa3_9510c1eeb89a45e59c74fbcaa581f6d8~mv2.webp" },
  { slug: "cooking-equipment", name: "Cooking Equipment", blurb: "Stoves, fryers, grills, griddles and ovens.", image: MEDIA + "81bfa3_480755f2a57644698fbbe4dd815e7224~mv2.webp" },
  { slug: "refrigeration", name: "Refrigeration", blurb: "Fridges, freezers, prep counters and ice machines.", image: MEDIA + "81bfa3_195343b6890c4939baa4ab1e3cfff9dc~mv2.webp" },
  { slug: "packaging-equipment", name: "Packaging Equipment", blurb: "Vacuum packers, sealers and wrapping equipment.", image: MEDIA + "81bfa3_f94b0a5f56c64d87b06f41c4096f5d43~mv2.webp" },
  { slug: "snack-beverage-equipment", name: "Snack & Beverage", blurb: "Popcorn, ice cream, slush, juice and coffee equipment.", image: MEDIA + "81bfa3_63b788f8b5454daeb9e1569a7a53bc2b~mv2.webp" },
  { slug: "poultry-equipment", name: "Poultry Equipment", blurb: "Pluckers, scalders, processing and farm equipment.", image: MEDIA + "81bfa3_49dbff97f2a24fe4b09e9cdf73dbcf51~mv2.webp" },
  { slug: "home-hardware", name: "Home & Hardware", blurb: "Inverters, generators, electrical, lighting and tools.", image: MEDIA + "81bfa3_5f40f19261584ed9a31137ec77482935~mv2.webp" },
];

/** Departments grouped on the Catering Equipment landing page. */
export const CATERING_SLUGS = [
  "food-preparation",
  "cooking-equipment",
  "refrigeration",
  "retail-display-equipment",
  "snack-beverage-equipment",
  "packaging-equipment",
  "dishwashing-cleaning",
];

export const ASSURANCES = [
  { title: "Free delivery across South Africa", body: "Every product includes free delivery, within 2 to 4 days.", href: "/delivery", icon: "truck" },
  { title: "Business-backed warranty", body: "Cover for qualifying repairs, confirmed on your invoice.", href: "/warranty", icon: "shield" },
  { title: "14-day returns", body: "Request a return within 14 days under our published conditions.", href: "/returns", icon: "return" },
] as const;
