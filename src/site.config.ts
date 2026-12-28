export const site = {
  name: 'Bakx Renovaties',
  legalName: 'Bakx Renovaties', // TODO: official name from KvK
  url: 'https://bakxrenovaties.nl',
  locale: 'nl_NL',
  lang: 'nl',
  description:
    'Bakx Renovaties uit Oosterhout: renovatie en tuinaanleg in Breda, Tilburg en omgeving. Van badkamer tot complete tuin. Kosteloos bezoek op locatie.',
  defaultOgImage: '/images/og-default.jpg',
  /** Photo of the company in the structured data: Bakx's own work, not stock */
  projectPhoto: '/images/projecten/tuin-met-zwembad/tuin-met-zwembad-overzicht-1200.webp',

  business: {
    type: 'HomeAndConstructionBusiness',
    phone: '06 13 39 36 75',
    phoneHref: '+31613393675',
    email: 'info@bakxrenovaties.nl',
    kvk: '', // TODO from client
    btw: '', // TODO from client
    region: 'Noord-Brabant',
    owner: 'Matthijs Bakx',
    city: 'Oosterhout',
    address: null as null | { street: string; postalCode: string; city: string }, // TODO: which address may be shown
    cities: ['Oosterhout', 'Breda', 'Tilburg'],
    openingHours: [] as string[], // TODO from client, for example ['Mo-Fr 07:30-17:00']
  },

  // From the current website (25 December 2026)
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/bakxrenovaties' },
    { label: 'Facebook', href: 'https://www.facebook.com/share/1FJ51JY2AH/' }, // TODO: the page's own address instead of the share link
  ],

  analytics: null as null | { scriptSrc: string; domain: string; origin: string },
};
