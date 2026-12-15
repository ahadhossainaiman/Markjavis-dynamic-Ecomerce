// Policy page copy, carried over from the original site's pages.
export type PolicyPage = {
  slug: string;
  seoTitle: string;
  description: string;
  eyebrow: string;
  title: string;
  intro: string;
  highlights: { title: string; body: string }[];
  sections: { heading: string; body: string[] }[];
  checklist?: { heading: string; items: string[] };
  footnote?: string;
  cta: { heading: string; body: string };
};

export const POLICIES: Record<string, PolicyPage> = {
  delivery: {
    slug: "delivery",
    seoTitle: "Free Delivery in South Africa | Afrimax Equipments",
    description: "Free delivery on all commercial catering and poultry equipment within South Africa. Delivery within 2 to 4 days.",
    eyebrow: "Delivery & collection care",
    title: "Delivery information",
    intro: "Commercial catering and poultry equipment, delivered to your business anywhere in South Africa.",
    highlights: [
      { title: "Free delivery", body: "On every product. No additional delivery charges." },
      { title: "2 to 4 days", body: "Delivery within 2 to 4 days." },
      { title: "Nationwide & beyond", body: "Delivery across South Africa and surrounding countries." },
    ],
    sections: [
      { heading: "Free delivery", body: ["All products include free delivery within South Africa. There are no additional delivery charges."] },
      { heading: "Delivery times", body: ["Delivery within 2 to 4 days."] },
      { heading: "Inspection on arrival", body: ["Please inspect equipment on arrival and report any transit damage to us immediately so that we can resolve it."] },
      { heading: "Confirm your delivery details", body: ["Provide your street address, suburb, city, province and postal code, together with a contact number for the person receiving the equipment."] },
      { heading: "Check access to your premises", body: ["Measure doorways and the intended equipment space. Let us know about stairs, narrow entrances or any site access restrictions when placing your order."] },
      { heading: "Arrange someone to receive it", body: ["Have someone available to receive and inspect the equipment at the delivery address."] },
      {
        heading: "When your equipment arrives",
        body: [
          "Check the packaging and equipment for visible damage, and compare the items received with your order details.",
          "If anything appears damaged, incorrect or missing, take clear photographs and contact us immediately. Keep the packaging and your order reference available so we can help resolve the issue.",
        ],
      },
      { heading: "Will I pay extra for delivery?", body: ["No. Every product includes free delivery within South Africa, with no additional delivery charges."] },
      { heading: "What if my address or access details change?", body: ["Contact us as soon as possible with your order reference and the updated details so we can assist with your delivery arrangements."] },
    ],
    cta: { heading: "Need help with your delivery?", body: "Contact Afrimax Equipments with your product or order reference." },
  },

  returns: {
    slug: "returns",
    seoTitle: "Returns & Refunds | Afrimax Equipments",
    description: "Afrimax Equipments returns policy: 14-day returns, eligibility and approved payment refunds processed within 7 days.",
    eyebrow: "Returns & customer care",
    title: "Returns & refunds",
    intro: "Clear guidance for returning equipment and receiving your refund, with support from Afrimax Equipments.",
    highlights: [
      { title: "14-day returns", body: "Request a return within the return window." },
      { title: "7-day refunds", body: "Approved refunds processed within 7 days." },
      { title: "Clear communication", body: "Return instructions and refund confirmation in writing." },
    ],
    sections: [
      { heading: "Return window", body: ["You may request a return within 14 days of receiving your order."] },
      { heading: "How to start a return", body: ["Contact us using sales@primeequipsolutions.co.za, quoting your order number, the product name and the reason for the return. We will confirm the return in writing and give you the return address before you send anything back."] },
      { heading: "Eligible products", body: ["Products returned within the 14-day window that are complete, unused where possible, and returned with all parts, accessories, manuals and original packaging."] },
      { heading: "Condition requirements", body: ["Products must be in a resaleable condition. Equipment that has been installed, modified, damaged in use or that is missing parts may not qualify for a full refund."] },
      {
        heading: "Return procedure",
        body: [
          "1. Contact us within 14 days and receive written confirmation.",
          "2. Pack the equipment securely, ideally in the original packaging.",
          "3. Send or deliver the equipment to the return address we provide.",
          "4. We inspect the equipment on arrival and confirm the outcome.",
        ],
      },
      { heading: "Refund procedure", body: ["Approved refunds are paid to the original payment method. We confirm the refund amount in writing before processing it."] },
      { heading: "Return shipping responsibility", body: ["Where the return is due to an error on our side or a defective product, we carry the return cost. Where the return is a change of mind, the return cost is carried by the customer."] },
      { heading: "Refund processing timeline", body: ["Approved payment refunds are processed within 7 days after the returned equipment has been received, inspected and the refund approved."] },
      { heading: "Exclusions", body: ["Any exclusions that apply are stated on the product page or on your invoice. We do not apply unstated fees or exclusions."] },
    ],
    checklist: {
      heading: "Keep these details handy",
      items: ["Your order number or invoice", "Product name and reason for return", "Photos if damaged or incorrect", "Secure packaging for your return"],
    },
    footnote: "Your rights under the Consumer Protection Act 68 of 2008 are not affected by this policy.",
    cta: { heading: "Ready to request a return?", body: "Our team will help you with the next steps." },
  },

  warranty: {
    slug: "warranty",
    seoTitle: "Business-backed Warranty | Afrimax Equipments",
    description: "Afrimax Equipments business-backed equipment warranties, qualifying repairs, warranty periods and how to make a claim.",
    eyebrow: "Equipment cover & care",
    title: "Warranty policy",
    intro: "Business-backed cover for your commercial catering and poultry equipment, with clear guidance when you need support.",
    highlights: [
      { title: "Business-backed cover", body: "Qualifying repairs covered by our business." },
      { title: "Equipment-specific warranty", body: "Your product page and invoice confirm your cover." },
      { title: "Clear claim process", body: "Repair arrangements confirmed in writing." },
    ],
    sections: [
      { heading: "Business-backed warranty cover", body: ["The warranty shown on each product page is supplied by our business. We cover qualifying repairs during that period, including after the manufacturer warranty ends. This is not a claim that the manufacturer provides the same extended cover. Warranty periods apply from the date of purchase and are confirmed on your invoice."] },
      { heading: "Warranty periods", body: ["Food preparation and cooking equipment: 3 years. Refrigeration, packaging, snack and beverage, dishwashing and cleaning, powered poultry equipment and powered retail displays: 2 years. Identified non-powered tables, stands, cages and cabinets: 5 years against manufacturing defects. Any longer warranty already stated on a product remains valid. The exact product-page warranty applies."] },
      { heading: "Making a claim", body: ["Contact us with your invoice number, product details and a description of the fault. We will confirm the next step and repair arrangements in writing. Ask us to confirm transport and on-site arrangements before sending equipment for repair."] },
      { heading: "Exclusions", body: ["Damage caused by incorrect installation, incorrect voltage or power supply, misuse, neglect, unauthorised repairs, or normal wear of consumable parts is excluded from this voluntary extended cover."] },
      { heading: "Your statutory rights", body: ["Nothing in this policy limits your rights under the Consumer Protection Act 68 of 2008."] },
    ],
    checklist: {
      heading: "Include these details",
      items: ["Invoice number and purchase details", "Product name, model and serial number, if available", "Description of the fault and any helpful photos"],
    },
    cta: { heading: "Need to make a warranty claim?", body: "Contact our team before sending equipment for repair." },
  },

  terms: {
    slug: "terms",
    seoTitle: "Terms & Conditions | Afrimax Equipments",
    description: "The terms that apply when you order commercial catering or poultry equipment from this website.",
    eyebrow: "Ordering & customer care",
    title: "Terms & conditions",
    intro: "The terms that apply when you order commercial catering and poultry equipment from Afrimax Equipments.",
    highlights: [
      { title: "Pricing & availability", body: "Terms for product prices and stock availability." },
      { title: "Orders & acceptance", body: "How your equipment order is confirmed." },
      { title: "Delivery & returns", body: "Information about delivery and after-sales care." },
    ],
    sections: [
      { heading: "About these terms", body: ["These terms apply to orders placed with Afrimax Equipments through this website."] },
      { heading: "Prices", body: ["All prices are shown in South African Rand (ZAR). The price shown on the product page is the price that applies to your order."] },
      { heading: "Availability", body: ["Availability shown on a product page reflects our records at the time you view it. If an item becomes unavailable after you order, we will tell you and offer a refund or an alternative."] },
      { heading: "Orders and acceptance", body: ["An order is accepted once we confirm it in writing. We may decline an order where a product is no longer available or where information is clearly incorrect."] },
      { heading: "Delivery", body: ["All products include free delivery within South Africa. Delivery within 2 to 4 days, with no additional delivery charges."] },
      { heading: "Returns", body: ["Our 14-day returns policy applies as published on the Returns & Refunds page."] },
      { heading: "Product information", body: ["We describe products as accurately as we can. Where a product is used or refurbished, that condition is stated. We do not claim manufacturer partnerships, certifications or approvals that we do not hold."] },
      { heading: "Liability", body: ["Nothing in these terms limits liability that cannot be limited by South African law, including under the Consumer Protection Act 68 of 2008."] },
      { heading: "Governing law", body: ["These terms are governed by the laws of the Republic of South Africa."] },
    ],
    cta: { heading: "Questions before placing an order?", body: "Speak to our team about equipment, your order or these terms." },
  },

  privacy: {
    slug: "privacy",
    seoTitle: "Privacy Policy | Afrimax Equipments",
    description: "How we collect, use and protect personal information provided through this website, under POPIA.",
    eyebrow: "Privacy & personal information",
    title: "Privacy policy",
    intro: "How Afrimax Equipments handles the personal information you share when enquiring about or ordering equipment.",
    highlights: [
      { title: "Your information", body: "Understand how your details are used." },
      { title: "Your privacy", body: "Read about information sharing and storage." },
      { title: "Your rights", body: "Request access, corrections or deletion." },
    ],
    sections: [
      { heading: "Our approach", body: ["Afrimax Equipments respects your privacy and processes personal information in line with the Protection of Personal Information Act 4 of 2013 (POPIA)."] },
      { heading: "Information we collect", body: ["Contact details you give us (name, email address, telephone number, delivery address) and order information such as the products you enquire about or buy."] },
      { heading: "Why we collect it", body: ["To respond to enquiries, quote on equipment and delivery, process and deliver orders, handle returns and warranty claims, and keep required business records."] },
      { heading: "Sharing", body: ["We share information only where it is needed to fulfil your order, for example with a delivery partner or our online store and payment provider, or where the law requires it. We do not sell personal information."] },
      { heading: "Storage and security", body: ["Information is stored securely and access is limited to staff who need it. The website is served over HTTPS."] },
      { heading: "Your rights", body: ["You may ask us what personal information we hold about you, ask for it to be corrected, or ask us to delete it where we are not required to keep it."] },
      { heading: "Contact", body: ["Send privacy requests to sales@primeequipsolutions.co.za or use the details on our Contact page."] },
    ],
    cta: { heading: "Have a privacy question?", body: "Contact our team about your personal information or a privacy request." },
  },

  "cookie-policy": {
    slug: "cookie-policy",
    seoTitle: "Cookie Policy | Afrimax Equipments",
    description: "How this website uses cookies and similar technologies, and how to control them.",
    eyebrow: "Cookies & browser storage",
    title: "Cookie policy",
    intro: "How cookies and browser storage are used when you browse our equipment catalogue and place an order.",
    highlights: [
      { title: "Essential storage", body: "What keeps your cart and checkout working." },
      { title: "Site services", body: "The services that run this website." },
      { title: "Browser controls", body: "How to manage cookies and site storage." },
    ],
    sections: [
      { heading: "Cookies and browser storage", body: ["Cookies are small files stored by your browser when you visit a website. Websites can also use local storage to remember information on your device."] },
      { heading: "Essential storage", body: ["Our online store runs on Wix. It uses essential cookies and browser storage to keep your shopping cart between pages, to run checkout and to protect the site against abuse. Without them the cart and checkout cannot work."] },
      { heading: "Site services", body: ["Wix, which hosts this website and our online store, may set its own cookies for security and site performance. Its privacy and cookie policies explain how it handles that data."] },
      { heading: "Fonts and external services", body: ["This site loads fonts from Google Fonts. Your browser sends Google the requests needed to download those fonts, including your IP address and browser request information. Following an external link takes you to a separate service with its own privacy and storage practices."] },
      { heading: "Managing browser storage", body: ["You can delete or block cookies and site storage in your browser settings. Clearing site storage will empty your shopping cart."] },
      { heading: "More information", body: ["Please read our Privacy Policy or contact our team with questions about your information."] },
    ],
    cta: { heading: "Questions about your information?", body: "Contact our team about browser storage or our privacy policies." },
  },
};
