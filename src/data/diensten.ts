import type { Kop } from './koppen';

/**
 * All services: the pages, the menu, the footer, the breadcrumbs and the sitemap are made from this list.
 * Only services that Bakx confirms or has on the current website. Facts to confirm per page are in README.md.
 */
export interface Dienst {
  /** '' = overview page of the group */
  slug: string;
  /** Name in the menu, footer and breadcrumbs */
  label: string;
  /** One line in lists of services */
  kort: string;
  title: string;
  description: string;
  eyebrow: string;
  /** Page title. <em> gives the accent colour */
  heading: string;
  intro: string;
  kop: Kop;
  /** 'project-slug/photo-name' next to the list */
  photo?: string;
  includesTitle: string;
  text: string;
  includes: string[];
  sections: { title: string; paragraphs: string[] }[];
  faq: { q: string; a: string }[];
}
export interface Groep { slug: string; label: string; overzicht: Dienst; diensten: Dienst[] }

const kosten = (wat: string) => ({
  q: `Wat kost ${wat}?`,
  a: 'Dat hangt af van de grootte, de materialen en de staat van wat er nu is. We noemen daarom geen vaste prijs op de website. Na een kosteloos bezoek krijg je binnen 3 werkdagen een offerte die per onderdeel is uitgewerkt.',
});
const btw = (wat: string) => ({
  q: `Welk btw-tarief geldt voor ${wat}?`,
  a: `Voor ${wat} aan een woning die ouder is dan 2 jaar geldt meestal het lage btw-tarief van 9%. Is je woning nieuwer, dan is het 21%. In de offerte zie je welk tarief we rekenen.`,
});

export const groepen: Groep[] = [
  {
    slug: 'renovatie', label: 'Renovatie',
    overzicht: {
      slug: '', label: 'Renovatie', kort: 'Van één ruimte tot je hele huis',
      title: 'Renovatie in Breda en Oosterhout',
      description: 'Je huis renoveren in Breda, Oosterhout of omgeving? Badkamer, stucwerk, schilderwerk en timmerwerk met één aanspreekpunt. Kosteloos bezoek op locatie.',
      eyebrow: 'Renovatie in Breda, Oosterhout en omgeving',
      heading: 'Je huis renoveren, <em>van klein tot compleet</em>.',
      intro: 'Een badkamer die aan vernieuwing toe is, of een huis dat van binnen en buiten een nieuwe start verdient. We kijken wat er nodig is en voeren het uit in één traject.',
      kop: 'woonkamer', photo: 'houten-veranda/overdag',
      includesTitle: 'Wat we voor je doen',
      text: 'Elke renovatie begint met een kosteloos bezoek op locatie. Binnen 3 werkdagen heb je een offerte die per onderdeel is uitgewerkt.',
      includes: ['Badkamer- en toiletrenovatie', 'Stucwerk en wanden', 'Schilderwerk binnen en buiten', 'Binnentimmerwerk: wanden, kasten, aftimmeren', 'Deuren en kozijnen afhangen en herstellen', 'Onderhoud en reparaties', 'De tuin: terras, groen, overkapping en schutting'],
      sections: [
        { title: 'Eén ruimte of het hele huis', paragraphs: [
          'Je kunt ons vragen voor één klus, zoals een toilet of een muur die gestuct moet worden. Vernieuw je meer tegelijk, dan stemmen we de volgorde op elkaar af: eerst het sloop- en timmerwerk, dan het stucwerk en daarna het schilderwerk.',
          'Ook de tuin kan in hetzelfde plan mee. Zo hoef je niet met verschillende partijen af te stemmen wie wanneer kan beginnen.',
        ] },
      ],
      faq: [
        kosten('een renovatie'),
        { q: 'In welke volgorde renoveer je een huis?', a: 'Meestal van ruw naar fijn: eerst slopen en herstellen, dan timmerwerk en leidingen, daarna stucwerk, schilderwerk en als laatste de vloer en afwerking. De tuin komt vaak pas aan de beurt als het zware werk aan het huis klaar is.' },
        { q: 'Waar moet ik op letten bij een ouder huis?', a: 'In bouwmaterialen van vóór 1994 kan asbest zitten, bijvoorbeeld in oude vloerbedekking of plaatmateriaal. Laat dat bij twijfel onderzoeken voordat er iets wordt gesloopt. We bespreken dit bij het bezoek.' },
        { q: 'In welke regio werken jullie?', a: 'We werken vanuit Oosterhout, vooral in Breda, Tilburg en de rest van Noord-Brabant.' },
      ],
    },
    diensten: [
      {
        slug: 'badkamer', label: 'Badkamer en toilet', kort: 'Een oude badkamer of toilet vernieuwen',
        title: 'Badkamer renoveren in Breda en omgeving',
        description: 'Je badkamer of toilet laten renoveren in Breda, Oosterhout of omgeving? We bekijken de ruimte kosteloos en sturen binnen 3 werkdagen een uitgewerkte offerte.',
        eyebrow: 'Badkamer- en toiletrenovatie',
        heading: 'Een badkamer die <em>klopt met je huis</em>.',
        intro: 'We vernieuwen badkamers en toiletten in Oosterhout, Breda en omgeving. Je bespreekt vooraf wat je wilt behouden, wat eruit gaat en hoe het moet worden.',
        kop: 'moderne-badkamer',
        includesTitle: 'Wat we vernieuwen',
        text: 'Je kunt ons vragen voor een complete badkamer, alleen het toilet of een deel van de ruimte.',
        includes: ['Renovatie van een complete badkamer', 'Toilet vernieuwen', 'Stuc- en afwerkwerk in natte ruimtes', 'Schilderwerk van plafond, deur en kozijn', 'Aftimmeren en kasten op maat'],
        sections: [
          { title: 'Wat de renovatie bepaalt', paragraphs: [
            'Blijven het toilet en de douche op dezelfde plek, dan is het werk meestal eenvoudiger dan wanneer leidingen en afvoer moeten worden verlegd. Ook de ondergrond telt mee: tegels en stucwerk hebben een vlakke, droge basis nodig.',
            'Goede ventilatie voorkomt vocht en schimmel. Neem dat mee in het plan, want achteraf aanpassen is lastiger.',
          ] },
          { title: 'Zo bereid je het bezoek voor', paragraphs: [
            "Meet de ruimte globaal op en verzamel een paar foto's van badkamers die je mooi vindt. Bedenk ook of je een tweede toilet of douche hebt om te gebruiken tijdens het werk.",
          ] },
        ],
        faq: [
          kosten('een badkamer renoveren'),
          { q: 'Kan ik mijn badkamer gebruiken tijdens de renovatie?', a: 'Bij een complete renovatie niet. In de planning zie je hoe lang de ruimte buiten gebruik is, zodat je op tijd iets kunt regelen.' },
          { q: 'Kunnen jullie alleen het toilet vernieuwen?', a: 'Ja, een los toilet is ook mogelijk.' },
        ],
      },
      {
        slug: 'stucwerk', label: 'Stucwerk en wanden', kort: 'Wanden en plafonds glad en strak',
        title: 'Stucwerk in Breda en Oosterhout',
        description: 'Wanden of plafonds laten stucen in Breda, Oosterhout of omgeving? Stuc- en afwerkwerk, ook als onderdeel van een renovatie. Vraag een offerte aan.',
        eyebrow: 'Stucwerk en wanden',
        heading: 'Stucwerk voor <em>strakke wanden</em>.',
        intro: 'Oude wanden met scheuren, een kamer na een verbouwing of een plafond dat niet meer mooi is. We stucen en werken af, klaar voor de volgende stap.',
        kop: 'wand-stucen',
        includesTitle: 'Wat we doen',
        text: 'Stucwerk kan los, of als onderdeel van een grotere renovatie.',
        includes: ['Wanden en plafonds stucen', 'Beschadigingen en scheuren herstellen', 'Wanden herstellen na een verbouwing', 'Afwerken tot de wand klaar is voor verf of behang'],
        sections: [
          { title: 'De ondergrond bepaalt het resultaat', paragraphs: [
            'Een stuclaag hecht alleen goed op een schone, droge en stevige ondergrond. Losse delen en oud behang gaan er daarom eerst af. Bij het bezoek kijken we wat er onder de huidige afwerking zit.',
            'Na het stucen moet de wand drogen. Hoe lang dat duurt, hangt af van de dikte van de laag, de temperatuur en de ventilatie. Daarna kan er geschilderd worden.',
          ] },
        ],
        faq: [
          btw('stucwerk'),
          { q: 'Wat is het verschil tussen sausklaar en behangklaar?', a: 'Sausklaar stucwerk is glad genoeg om direct te schilderen. Behangklaar is iets minder glad, omdat er nog behang overheen komt.' },
          { q: 'Moet de kamer leeg zijn?', a: 'Het liefst wel. Stucen geeft vocht en stof. We spreken vooraf af wat je zelf weghaalt en wat we afdekken.' },
        ],
      },
      {
        slug: 'schilderwerk', label: 'Schilderwerk', kort: 'Binnen en buiten, met goed voorwerk',
        title: 'Schilderwerk in Breda en Oosterhout',
        description: 'Binnen- of buitenschilderwerk laten doen in Breda, Oosterhout of omgeving? Van voorbereiden en herstellen tot aflakken. Kosteloos bezoek en offerte.',
        eyebrow: 'Schilderwerk binnen en buiten',
        heading: 'Schilderwerk dat <em>begint bij de basis</em>.',
        intro: 'We schilderen binnen en buiten: van een muur of trap tot kozijnen en deuren. Eerst herstellen we de ondergrond, daarna komt de kleur.',
        kop: 'kwast-en-kleuren',
        includesTitle: 'Wat we schilderen',
        text: 'Je kunt ons vragen voor een losse klus of voor het schilderwerk van je hele huis.',
        includes: ['Muren en plafonds', 'Deuren, trappen en plinten', 'Kozijnen en ander houtwerk buiten', 'Ondergrond schuren, plamuren en gronden', 'Kleine beschadigingen herstellen'],
        sections: [
          { title: 'Buitenschilderwerk op tijd laten doen', paragraphs: [
            'Verf beschermt hout tegen regen en zon. Zie je scheurtjes, blaren of kaal hout, wacht dan niet te lang. Onder kapotte verf kan vocht in het hout trekken en ontstaat houtrot.',
            'Buiten schilderen doe je bij droog weer en niet bij vorst. Plan het daarom ruim van tevoren.',
          ] },
        ],
        faq: [
          btw('schilderwerk'),
          { q: 'Wat gebeurt er als er houtrot in het kozijn zit?', a: 'Dan herstellen we dat eerst. Over rot hout schilderen heeft geen zin, want het hout gaat onder de verf verder achteruit.' },
          { q: 'Moet ik nieuw stucwerk eerst laten drogen?', a: 'Ja. Als je te vroeg schildert, kan de verf loslaten of vlekken geven. We controleren of de wand droog is voordat we beginnen.' },
        ],
      },
      {
        slug: 'binnentimmerwerk', label: 'Binnentimmerwerk', kort: 'Kasten, wanden en aftimmeren op maat',
        title: 'Binnentimmerwerk op maat in Breda',
        description: 'Kast op maat, nieuwe wand of aftimmerwerk in Breda, Oosterhout of omgeving? We meten kosteloos op en sturen binnen 3 werkdagen een offerte.',
        eyebrow: 'Binnentimmerwerk op maat',
        heading: 'Timmerwerk voor <em>precies deze plek</em>.',
        intro: 'Een kast die de hele wand vult, een wand die een kamer in tweeën deelt of plinten die netjes aansluiten. We maken het op maat voor jouw huis.',
        kop: 'hout-aftekenen',
        includesTitle: 'Wat we maken',
        text: 'Los timmerwerk of als onderdeel van een renovatie.',
        includes: ['Kasten en planken op maat', 'Binnenwanden plaatsen', 'Aftimmeren van ramen, deuren en leidingen', 'Plinten en lijstwerk', 'Herstel van houtwerk in huis'],
        sections: [
          { title: 'Maatwerk of een standaardkast?', paragraphs: [
            'Een standaardkast is voordeliger en snel geplaatst. Maatwerk is handig bij een schuine wand, een nis of een ruimte waar een gewone kast plek verspilt. Bij het bezoek bekijken we wat er past.',
          ] },
          { title: 'Eerst timmeren, dan stucen en schilderen', paragraphs: [
            'Timmerwerk komt meestal vóór het stucwerk en het schilderwerk. Laat je meer doen, dan plannen we de onderdelen in de goede volgorde.',
          ] },
        ],
        faq: [
          kosten('timmerwerk op maat'),
          { q: 'Welk materiaal is geschikt voor een kast op maat?', a: 'Vaak wordt MDF of multiplex gebruikt, omdat het vlak blijft en goed te schilderen is. Massief hout heeft een eigen tekening, maar werkt meer bij wisselende vochtigheid.' },
          { q: 'Kan een nieuwe binnenwand overal komen?', a: 'Meestal wel. Let op licht, ventilatie, stopcontacten en verwarming in de nieuwe ruimte. Wil je juist een wand weghalen, laat dan eerst nagaan of die draagt.' },
        ],
      },
      {
        slug: 'deuren-en-kozijnen', label: 'Deuren en kozijnen', kort: 'Afhangen, herstellen en houtrot aanpakken',
        title: 'Deuren en kozijnen herstellen in Breda',
        description: 'Klemmende deur of houtrot in je kozijn? We hangen deuren af en herstellen kozijnen in Breda, Oosterhout en omgeving. Plan een kosteloos bezoek.',
        eyebrow: 'Deuren en kozijnen',
        heading: 'Deuren die sluiten, <em>kozijnen zonder rot</em>.',
        intro: 'Een deur die klemt of tocht, of een kozijn met zachte plekken. We hangen deuren af en herstellen houten kozijnen, binnen en buiten.',
        kop: 'kozijn-afkitten',
        includesTitle: 'Wat we voor je doen',
        text: 'Van één klemmende deur tot alle kozijnen van je huis.',
        includes: ['Deuren afhangen en afstellen', 'Houten kozijnen herstellen', 'Houtrot verwijderen en herstellen', 'Aftimmeren rond deuren en ramen', 'Schilderwerk na het herstel'],
        sections: [
          { title: 'Herstellen of vervangen?', paragraphs: [
            'Een klemmende deur of een plek met houtrot betekent niet altijd dat alles nieuw moet. Is de schade beperkt, dan is herstellen vaak mogelijk. Is het hout over een groot deel aangetast, dan is vervangen verstandiger. We laten bij het bezoek zien wat we aantreffen.',
          ] },
        ],
        faq: [
          { q: 'Hoe herken ik houtrot?', a: 'Het hout voelt zacht of brokkelig, de verf bladdert en er zijn vaak donkere plekken. Kijk vooral onderaan kozijnen en deuren, waar water blijft staan.' },
          { q: 'Waarom klemt mijn deur?', a: 'Hout zet uit als het vochtig is. Ook verzakte scharnieren of te veel verflagen kunnen de oorzaak zijn. Soms is afstellen genoeg, soms moet er iets van de deur af.' },
          kosten('een kozijn laten herstellen'),
        ],
      },
      {
        slug: 'onderhoud', label: 'Onderhoud en reparaties', kort: 'Kleine klussen en herstelwerk in huis',
        title: 'Klussen en onderhoud aan huis in Breda',
        description: 'Kleine reparaties, montage en onderhoud aan je huis in Breda, Oosterhout of omgeving. Verzamel je klussen in één lijst en plan een kosteloos bezoek.',
        eyebrow: 'Onderhoud en reparaties',
        heading: 'De klussen die <em>blijven liggen</em>.',
        intro: 'Een deur die klemt, een plank die los zit of een beschadigde wand. We pakken onderhoud en kleine reparaties in en om het huis op.',
        kop: 'gereedschap',
        includesTitle: 'Waar je ons voor kunt vragen',
        text: 'Heb je meer klussen? Zet ze op een lijst, dan bekijken we ze in één bezoek.',
        includes: ['Klein onderhoud in en om het huis', 'Reparatie en herstel van houtwerk', 'Montage en ophangen', 'Wanden en schilderwerk bijwerken', 'Bestrating en schutting herstellen'],
        sections: [
          { title: 'Klein onderhoud voorkomt grote schade', paragraphs: [
            'Een kapotte kitvoeg, bladderende verf of een verzakte tegel lijkt klein. Komt er water bij, dan wordt herstellen al snel meer werk. Loop daarom elk jaar na de winter een ronde om je huis.',
          ] },
        ],
        faq: [
          { q: 'Komen jullie ook voor een kleine klus?', a: "Vraag het gerust. Beschrijf de klus in het formulier en voeg een foto toe, dan laten we weten of het past." },
          { q: 'Kan ik meer klussen combineren?', a: 'Ja, dat is juist handig. We bekijken de hele lijst bij één bezoek en zetten alles in één offerte.' },
        ],
      },
    ],
  },
  {
    slug: 'tuin', label: 'Tuin',
    overzicht: {
      slug: '', label: 'Tuin', kort: 'Van terras tot complete tuin',
      title: 'Tuin, terras en overkapping in Breda',
      description: 'Alles voor je tuin in Breda, Oosterhout en omgeving: tuinaanleg, terras, overkapping, schutting en gazon. Los of samen, met één vast aanspreekpunt.',
      eyebrow: 'Je tuin in Breda, Oosterhout en omgeving',
      heading: 'Buiten wonen, <em>tot in detail</em>.',
      intro: 'Een nieuw terras, een overkapping of de hele tuin in één keer. We bekijken wat er bij je huis past en voeren het uit, met één vast aanspreekpunt.',
      kop: 'achtertuin-met-verlichting', photo: 'tuin-met-zwembad/zwembad',
      includesTitle: 'Wat we voor je tuin doen',
      text: 'Je kunt ons vragen voor één onderdeel of voor het geheel. Elk project begint met een kosteloos bezoek op locatie.',
      includes: ['Complete tuinaanleg', 'Terrassen, paden en opritten', "Overkappingen en veranda's", 'Schuttingen en poorten', 'Gazon en kunstgras', 'Maatwerk in hout: vlonders, bankjes en plantenbakken'],
      sections: [
        { title: 'Alles tegelijk of stap voor stap', paragraphs: [
          'Pak je de hele tuin aan, dan sluiten hoogtes, afwatering en materialen vanaf het begin op elkaar aan. Wil je het spreiden, begin dan met wat onder de grond zit: afwatering en kabels voor verlichting. Daarna volgen de bestrating, de bouw en als laatste het groen.',
        ] },
      ],
      faq: [
        { q: 'Wat komt eerst, het terras of de overkapping?', a: 'De fundering van de overkapping komt eerst, daarna de bestrating eromheen. Zo hoef je geen tegels meer open te halen.' },
        { q: 'Kunnen jullie huis en tuin samen aanpakken?', a: 'Ja. We doen ook renovaties. Dan plannen we het zware werk aan het huis eerst en de tuin daarna, zodat nieuw werk niet beschadigt.' },
        { q: 'In welke regio werken jullie?', a: 'We werken vanuit Oosterhout, vooral in Breda, Tilburg en de rest van Noord-Brabant.' },
      ],
    },
    diensten: [
      {
        slug: 'tuinaanleg', label: 'Tuinaanleg', kort: 'Complete tuinaanleg in één traject',
        title: 'Tuinaanleg in Breda en Oosterhout',
        description: 'Tuin laten aanleggen in Breda, Oosterhout of omgeving? Van grondwerk en terras tot gazon, beplanting en overkapping. Eén aanspreekpunt en een kosteloos bezoek.',
        eyebrow: 'Tuinaanleg in Breda, Oosterhout en omgeving',
        heading: 'Een complete tuin, <em>in één traject</em>.',
        intro: "Van een stadstuin tot de tuin van een villa: we realiseren het geheel, van grondwerk en afwatering tot terras, groen en verlichting. Alles op elkaar afgestemd, met één vast aanspreekpunt.",
        kop: 'tuinpad-langs-gazon', photo: 'tuin-met-vijver/overdag',
        includesTitle: 'Wat we voor je realiseren',
        text: 'Een goede tuin vraagt om voorbereiding. Daarom beginnen we met een bezoek op locatie. Binnen 3 werkdagen heb je een offerte die per onderdeel is uitgewerkt, met een realistische planning.',
        includes: ['Meedenken over indeling, materialen en budget', 'Grondwerk, egaliseren en afwatering', 'Terrassen, paden en opritten', 'Gazon of kunstgras', 'Beplanting en borders', 'Tuinverlichting', "Overkappingen, veranda's en schuttingen", 'Maatwerk in hout: bankjes, plantenbakken, bergingen'],
        sections: [
          { title: 'Eerst het plan, dan de schep', paragraphs: [
            'We kijken waar de zon staat, waar je wilt zitten en waar regenwater naartoe kan. Daarna kies je materialen en groen die bij je huis en je onderhoud passen. Zo weet je vooraf wat je krijgt en hoef je tijdens het werk minder te wijzigen.',
          ] },
        ],
        faq: [
          kosten('een tuin laten aanleggen'),
          { q: 'Wat is een goed moment om een tuin aan te leggen?', a: 'Bestrating, overkappingen en schuttingen kunnen bijna het hele jaar, behalve bij vorst. Voor gazon en beplanting zijn het voor- en najaar het gunstigst.' },
          { q: 'Kan ik mijn tuin in delen laten aanleggen?', a: 'Ja. Maak dan wel eerst een plan voor het geheel. Dan liggen afwatering en kabels voor verlichting er al op de goede plek voor de volgende stap.' },
          { q: 'In welke regio leggen jullie tuinen aan?', a: 'We werken vanuit Oosterhout, vooral in Breda, Tilburg en de rest van Noord-Brabant.' },
        ],
      },
      {
        slug: 'bestrating', label: 'Terras en bestrating', kort: 'Terrassen, opritten en paden',
        title: 'Terras en bestrating in Breda en Oosterhout',
        description: 'Terras, oprit of tuinpad laten aanleggen in Breda, Oosterhout of omgeving? Bestrating op een stevige fundering, met goede afwatering. Kosteloos bezoek.',
        eyebrow: 'Terras en bestrating',
        heading: 'Een terras dat <em>blijft liggen</em>.',
        intro: 'Een mooi terras begint onder de grond. We leggen terrassen, opritten en paden op een fundering die is afgestemd op het gebruik, met strakke voegen en nette aansluitingen.',
        kop: 'terras-met-verlichting', photo: 'tuin-met-zwembad/terras',
        includesTitle: 'Wat we voor je leggen',
        text: 'Twijfel je over het materiaal? Tijdens het bezoek op locatie bespreken we de mogelijkheden, passend bij de uitstraling van je huis en je budget.',
        includes: ['Terrassen in natuursteen, keramiek of betontegels', "Opritten die berekend zijn op auto's", 'Tuinpaden, stapstenen en traptreden', 'Verhoogde terrassen en opsluitingen', 'Afwatering en drainage', 'Herstraten van bestaande bestrating'],
        sections: [
          { title: 'Keramiek, natuursteen of beton', paragraphs: [
            'Keramische tegels nemen nauwelijks vocht op en zijn makkelijk schoon te houden. Natuursteen heeft een eigen tekening, zodat geen tegel gelijk is. Betontegels zijn vaak voordeliger en er is veel keuze in maat en kleur.',
          ] },
        ],
        faq: [
          kosten('een terras laten aanleggen'),
          { q: 'Waarom verzakt bestrating?', a: 'Meestal door een te dunne of slecht verdichte ondergrond, of door water dat niet weg kan. Bij herstraten pakken we daarom eerst de basis aan.' },
          { q: 'Moet een terras aflopen?', a: 'Ja, een klein beetje en altijd van het huis af. Zo loopt regenwater naar het groen of een afvoer.' },
        ],
      },
      {
        slug: 'overkapping', label: 'Overkapping en veranda', kort: 'Aan het huis of vrijstaand, op maat',
        title: 'Overkapping of veranda op maat in Breda',
        description: "Overkapping of veranda op maat in Breda, Oosterhout of omgeving. Aan de woning of vrijstaand, passend bij je huis. Plan een kosteloos bezoek op locatie.",
        eyebrow: "Overkappingen en veranda's",
        heading: 'Een overkapping <em>voor elk seizoen</em>.',
        intro: 'Onder een overkapping zit je droog en uit de felle zon. We bouwen op maat, aan de woning of vrij in de tuin, passend bij de stijl van je huis.',
        kop: 'houten-veranda-avond', photo: 'houten-veranda/avond',
        includesTitle: 'Wat we bouwen',
        text: 'Je kiest zelf de maat, de plek en de afwerking. Bij het bezoek kijken we ook naar de zon, de inkijk en de afwatering.',
        includes: ["Overkappingen en veranda's aan de woning", 'Vrijstaande overkappingen', 'Tuinhuizen en bergingen op maat', 'Zijwanden en lamellen tegen wind en inkijk', 'Verlichting onder het dak'],
        sections: [
          { title: 'Heb je een vergunning nodig?', paragraphs: [
            'Dat hangt af van de afmetingen, de plek en je gemeente. Vaak mag een overkapping in de achtertuin zonder vergunning, maar niet altijd. Doe daarom eerst de vergunningcheck op het Omgevingsloket. We bekijken dit samen voordat we beginnen.',
          ] },
        ],
        faq: [
          kosten('een overkapping'),
          { q: 'Is een overkapping aan huis beter dan vrijstaand?', a: 'Aan huis loop je droog van binnen naar buiten, maar er komt minder licht in de kamer erachter. Vrijstaand kies je zelf de plek met de meeste zon of schaduw.' },
          { q: 'Kan er verlichting in de overkapping?', a: 'Ja. Geef het op tijd aan, dan werken we de kabels weg in de constructie.' },
        ],
      },
      {
        slug: 'schutting', label: 'Schutting en erfafscheiding', kort: 'Rust, privacy en een nette erfgrens',
        title: 'Schutting laten plaatsen in Breda',
        description: 'Schutting of poort laten plaatsen in Breda, Oosterhout of omgeving? In hout, hout-beton of composiet. Lees ook wanneer je een vergunning nodig hebt.',
        eyebrow: 'Schuttingen en erfafscheidingen',
        heading: 'Een schutting die <em>recht blijft staan</em>.',
        intro: 'Een goede erfafscheiding geeft rust en privacy. We plaatsen schuttingen en poorten die bij je tuin passen en stevig in de grond staan.',
        kop: 'tuin-met-schutting', photo: 'stadstuin-met-overkapping/gazon',
        includesTitle: 'Wat we plaatsen',
        text: 'Ook een bestaande schutting vervangen of herstellen kan.',
        includes: ['Schuttingen in hout, hout-beton of composiet', 'Poorten en tuindeuren', 'Erfafscheidingen op maat', 'Oude schutting weghalen', 'Fundering en plaatsing'],
        sections: [
          { title: 'Hout, hout-beton of composiet', paragraphs: [
            'Een houten schutting heeft een warme uitstraling en vraagt af en toe onderhoud. Bij hout-beton staan de palen van beton in de grond, waardoor ze niet kunnen rotten. Composiet heeft weinig onderhoud nodig en is er in verschillende kleuren.',
          ] },
        ],
        faq: [
          { q: 'Hoe hoog mag een schutting zijn zonder vergunning?', a: 'Tot 1 meter mag meestal zonder vergunning. Een schutting van 1 tot 2 meter mag vaak achter het huis, maar niet altijd aan de voorkant of de straatkant. Hoger dan 2 meter heb je een vergunning nodig. Gemeenten kunnen eigen regels hebben, dus doe altijd de vergunningcheck op het Omgevingsloket.' },
          { q: 'Moet ik overleggen met mijn buren?', a: 'Dat raden we aan. Komt de schutting op de erfgrens, dan is hij van jullie samen en maak je er vooraf afspraken over. Spreek ook af wie wat betaalt.' },
          kosten('een schutting laten plaatsen'),
        ],
      },
      {
        slug: 'gazon', label: 'Gazon en kunstgras', kort: 'Graszoden of kunstgras op een goede basis',
        title: 'Gazon of kunstgras aanleggen in Breda',
        description: 'Graszoden of kunstgras laten leggen in Breda, Oosterhout of omgeving? Op een vlakke ondergrond met goede afwatering. Vraag een uitgewerkte offerte aan.',
        eyebrow: 'Gazon en kunstgras',
        heading: 'Een gazon met <em>een goede basis</em>.',
        intro: 'Of je nu kiest voor echt gras of kunstgras: het resultaat staat of valt met de ondergrond. We bereiden die zorgvuldig voor, zodat je gazon vlak blijft en goed afwatert.',
        kop: 'gazon-met-vlonder', photo: 'stadstuin-met-overkapping/overzicht',
        includesTitle: 'Wat we voor je doen',
        text: 'Alleen een nieuw gazon, of als onderdeel van een complete tuin.',
        includes: ['Oude grasmat en grond verwijderen', 'Egaliseren en ondergrond voorbereiden', 'Graszoden leggen', 'Kunstgras op een stabiele, waterdoorlatende onderlaag', 'Afwatering en drainage', 'Strakke randen en opsluitingen'],
        sections: [
          { title: 'Echt gras of kunstgras', paragraphs: [
            'Echt gras blijft koeler in de zon, neemt water op en is beter voor het bodemleven. Je moet wel maaien, bemesten en bij droogte water geven. Kunstgras hoef je niet te maaien en blijft het hele jaar groen, maar het wordt in de volle zon warm en gaat niet eeuwig mee.',
          ] },
        ],
        faq: [
          { q: 'Wanneer kun je graszoden leggen?', a: 'Het beste in het voorjaar of najaar, als het niet vriest en de grond niet te droog is. In de zomer kan het ook, maar dan moet je veel water geven.' },
          { q: 'Hoe snel kan ik op nieuwe graszoden lopen?', a: 'Reken op ongeveer twee tot drie weken voordat de zoden vastzitten. Loop er tot die tijd zo min mogelijk op.' },
          kosten('een gazon of kunstgras laten aanleggen'),
        ],
      },
    ],
  },
];

export const pad = (g: Groep, d: Dienst) => (d.slug ? `/${g.slug}/${d.slug}/` : `/${g.slug}/`);
/** Every service page with its address */
export const alle = groepen.flatMap((g) => [g.overzicht, ...g.diensten].map((d) => ({ groep: g, dienst: d, href: pad(g, d) })));
