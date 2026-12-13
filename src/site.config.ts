export const site = {
  name: 'Bakx Renovaties',
  legalName: 'Bakx Renovaties', // TODO: official name from KvK
  url: 'https://bakxrenovaties.nl',
  locale: 'nl_NL',
  lang: 'nl',
  description:
    'Tuinen op maat voor villa\'s en grote woningen in Noord-Brabant. Terrassen in natuursteen, overkappingen en maatwerk in hout, uitgevoerd door ons eigen team.',
  defaultOgImage: '/images/og-default.jpg',

  business: {
    type: 'HomeAndConstructionBusiness',
    phone: '06 13 39 36 75',
    phoneHref: '+31613393675',
    email: 'info@bakxrenovaties.nl',
    kvk: '', // TODO from client
    btw: '', // TODO from client
    region: 'Noord-Brabant',
    city: 'Oosterhout',
    address: null as null | { street: string; postalCode: string; city: string }, // TODO: which address may be shown
    areaServed: ['Noord-Brabant'],
    openingHours: ['Mo-Fr 07:30-17:00'], // TODO confirm
  },

  socials: [] as string[], // TODO: Facebook / Instagram URLs from current site

  nav: [
    { label: 'Tuinaanleg', href: '/tuinaanleg/' },
    { label: 'Maatwerk in hout', href: '/timmerwerk/' },
    { label: 'Projecten', href: '/projecten/' },
    { label: 'Werkwijze', href: '/werkwijze/' },
    { label: 'Over ons', href: '/over-ons/' },
  ],

  analytics: null as null | { scriptSrc: string; domain: string; origin: string },
};
