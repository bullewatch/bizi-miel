/* ==========================================================================
   Données complètes — Maison Apicole BIZI (Haute-Provence)
   ========================================================================== */

window.BIZI_DATA = {
  honeys: [
    {
      id: 'lavande-fine',
      name: 'Miel de Lavande Fine',
      shortNote: 'Floral & soyeux',
      category: 'doux',
      badge: 'Best-seller',
      origin: 'Plateau de Valensole • 650 m',
      harvest: 'Juillet 2026',
      texture: 'Finement crémeux',
      intensity: 2,
      price250: 12.9,
      price500: 21.5,
      image: './assets/images/miel-lavande.jpg',
      description:
        'Notre récolte emblématique, butinée au cœur des champs violets du plateau de Valensole. Un miel lumineux aux notes florales délicates, sans aucune amertume, qui fond instantanément en bouche.',
      tastingNotes: ['Fleur de lavande', 'Abricot sec', 'Vanille douce'],
      pairings: 'Parfait sur une brioche tiède, un yaourt fermier, une chèvre frais ou dans des madeleines maison.'
    },
    {
      id: 'acacia-dore',
      name: 'Miel d’Acacia Doré',
      shortNote: 'Liquide & cristallin',
      category: 'doux',
      badge: 'Récolte Printemps',
      origin: 'Vallée de la Durance',
      harvest: 'Mai 2026',
      texture: 'Très liquide',
      intensity: 1,
      price250: 13.5,
      price500: 22.9,
      image: './assets/images/miel-acacia.jpg',
      description:
        'D’une limpidité cristalline et naturellement riche en fructose, le miel d’acacia reste fluide toute l’année. Sa douceur subtile sucre vos boissons chaudes et pâtisseries sans jamais masquer leurs arômes.',
      tastingNotes: ['Fleur blanche', 'Amande fraîche', 'Sucre doux'],
      pairings: 'Idéal dans le thé vert, le café filtre, les salades de fruits d’été et les vinaigrettes légères.'
    },
    {
      id: 'garrigue-provence',
      name: 'Fleurs de Garrigue',
      shortNote: 'Solaire & aromatique',
      category: 'aromatique',
      badge: 'Coup de cœur',
      origin: 'Collines du Verdon',
      harvest: 'Juin 2026',
      texture: 'Nappant & doré',
      intensity: 3,
      price250: 11.9,
      price500: 19.9,
      image: './assets/images/miel-garrigue.jpg',
      description:
        'Un véritable bouquet de Provence en pot : romarin, sarriette, ciste et serpolet s’entremêlent dans un miel ambré et chaleureux qui évoque une promenade ensoleillée sur les sentiers calcaires.',
      tastingNotes: ['Romarin', 'Écorce d’orange', 'Herbes sèches'],
      pairings: 'Sublime un camembert rôti au four, un magret laqué ou une simple tartine de pain au levain.'
    },
    {
      id: 'chataignier-boise',
      name: 'Miel de Châtaignier',
      shortNote: 'Corsé & boisé',
      category: 'corse',
      badge: 'Caractère',
      origin: 'Contreforts du Luberon',
      harvest: 'Juillet 2026',
      texture: 'Ambré profond',
      intensity: 5,
      price250: 13.9,
      price500: 23.5,
      image: './assets/images/miel-chataignier.jpg',
      description:
        'Un miel de caractère à la robe cuivrée, riche en oligo-éléments. Sa puissance tannique et sa légère pointe d’amertume finale séduisent les amateurs de saveurs franches et boisées.',
      tastingNotes: ['Bois chaud', 'Caramel brun', 'Châtaigne grillée'],
      pairings: 'L’accord rêvé avec les fromages affinés (Comté 24 mois, Roquefort, brebis basque) et le pain d’épices.'
    },
    {
      id: 'thym-sauvage',
      name: 'Miel de Thym Sauvage',
      shortNote: 'Intense & bienfaisant',
      category: 'aromatique',
      badge: 'Trésor d’hiver',
      origin: 'Crêtes du Mont Ventoux',
      harvest: 'Juin 2026',
      texture: 'Onctueux & ambré',
      intensity: 4,
      price250: 14.9,
      price500: 25.5,
      image: './assets/images/miel-thym.jpg',
      description:
        'Récolté en petite quantité sur les pentes rocailleuses du Ventoux, ce miel précieux est reconnu depuis l’Antiquité pour sa richesse aromatique et ses vertus apaisantes pour la gorge.',
      tastingNotes: ['Thym frais', 'Poivre doux', 'Résine'],
      pairings: 'À savourer à la cuillère, dans une infusion thym-citron ou sur des figues rôties.'
    },
    {
      id: 'tilleul-cremeux',
      name: 'Tilleul Crémeux',
      shortNote: 'Mentholé & velouté',
      category: 'doux',
      badge: 'Nouveauté',
      origin: 'Haute-Provence • 800 m',
      harvest: 'Juin 2026',
      texture: 'Crème nacrée',
      intensity: 2,
      price250: 13.2,
      price500: 22.0,
      image: './assets/images/miel-tilleul.jpg',
      description:
        'Brassé lentement à froid pour obtenir une texture veloutée digne d’une crème pâtissière, ce miel de tilleul révèle une fraîcheur délicatement mentholée très apaisante en fin de journée.',
      tastingNotes: ['Menthe douce', 'Fleur de tilleul', 'Citronnelle'],
      pairings: 'Un délice dans une tisane du soir, sur des crêpes chaudes ou tout simplement à la cuillère.'
    }
  ],

  gifts: [
    {
      id: 'coffret-trio',
      name: 'Coffret Dégustation « Trio Provence »',
      subtitle: '3 pots de 250 g + cuillère en bois d’olivier offerte',
      price: 39.9,
      image: './assets/images/coffret-degustation.jpg',
      badge: 'Le plus offert',
      contents: 'Miel de Lavande Fine, Miel d’Acacia Doré et Miel de Châtaignier dans un écrin en bois naturel gravé BIZI.'
    },
    {
      id: 'coffret-matin',
      name: 'Coffret « Douceurs du Matin »',
      subtitle: '2 pots de 250 g + infusion de tilleul bio',
      price: 29.5,
      image: './assets/images/miel-lavande.jpg',
      badge: 'Idée cadeau',
      contents: 'Miel de Lavande Fine, Tilleul Crémeux et un sachet de fleurs de tilleul récoltées à la main.'
    },
    {
      id: 'coffret-gastronome',
      name: 'Coffret « Accords & Fromages »',
      subtitle: '3 pots de caractère + livret d’accords du chef',
      price: 42.9,
      image: './assets/images/miel-chataignier.jpg',
      badge: 'Gastronomie',
      contents: 'Miel de Châtaignier, Fleurs de Garrigue et Thym Sauvage pour sublimer tous vos plateaux de fromages.'
    }
  ],

  apiarySpots: [
    {
      id: 'miellerie',
      name: 'Miellerie & Boutique BIZI',
      tag: 'Visite & dégustation',
      x: 196,
      y: 112,
      address: 'Chemin des Lavandes, 04210 Valensole',
      altitude: '590 m',
      honeys: 'Boutique complète + extraction visible',
      info: 'Notre atelier familial ouvert toute l’année : dégustation libre des 6 crus et vue sur la salle d’extraction à froid.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Valensole+04210+France'
    },
    {
      id: 'valensole',
      name: 'Rucher du Plateau de Valensole',
      tag: '70 ruches • Juillet',
      x: 248,
      y: 86,
      address: 'Plateau de Valensole Est',
      altitude: '650 m',
      honeys: 'Lavande Fine & Fleurs d’été',
      info: 'Installé en lisière de champs de lavande fine non traitée, bercé par le mistral et le chant des cigales.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Plateau+de+Valensole+France'
    },
    {
      id: 'verdon',
      name: 'Rucher des Collines du Verdon',
      tag: '55 ruches • Juin',
      x: 316,
      y: 138,
      address: 'Crêtes de Moustiers-Sainte-Marie',
      altitude: '720 m',
      honeys: 'Fleurs de Garrigue & Romarin',
      info: 'Un terroir sauvage et préservé où nos abeilles butinent romarin, sarriette et ciste blanc.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Moustiers-Sainte-Marie+France'
    },
    {
      id: 'luberon',
      name: 'Rucher des Bois du Luberon',
      tag: '55 ruches • Mai–Juillet',
      x: 92,
      y: 128,
      address: 'Versant Nord du Luberon',
      altitude: '540 m',
      honeys: 'Acacia Doré & Châtaignier',
      info: 'Niché au creux des châtaigneraies centenaires et des vallons d’acacias pour des miels contrastés.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Parc+naturel+regional+du+Luberon+France'
    }
  ],

  faqs: [
    {
      q: 'Pourquoi mon miel BIZI cristallise-t-il au fil des mois ?',
      a: 'La cristallisation est un phénomène 100 % naturel qui prouve que votre miel est pur et n’a jamais été surchauffé ni pasteurisé. Pour le retrouver plus fluide, placez simplement le pot au bain-marie tiède (sous 40 °C) quelques minutes.'
    },
    {
      q: 'Vos miels sont-ils récoltés et mis en pot en France ?',
      a: 'Oui, à 100 %. Chaque pot BIZI provient exclusivement de nos 180 ruches en Haute-Provence, sans aucun mélange de miels importés. L’extraction se fait à froid dans notre miellerie de Valensole.'
    },
    {
      q: 'Quels sont les délais et frais de livraison ?',
      a: 'Nous expédions sous 24 à 48 h ouvrées dans un emballage anti-casse en carton alvéolé sans plastique. La livraison est offerte dès 45 € d’achat (sinon 4,90 € en point relais ou 6,50 € à domicile).'
    },
    {
      q: 'Comment conserver au mieux mes pots de miel ?',
      a: 'Conservez vos pots bien fermés à l’abri de la lumière directe et de l’humidité, à température ambiante (18 à 22 °C). Évitez le réfrigérateur qui accélère la cristallisation.'
    },
    {
      q: 'Peut-on visiter la miellerie et déguster sur place ?',
      a: 'Avec grand plaisir ! Notre boutique de Valensole est ouverte du lundi au dimanche matin avec dégustation gratuite. Des visites guidées de la salle d’extraction ont lieu chaque mercredi et samedi à 15 h.'
    }
  ],

  honeyFinder: [
    {
      id: 'matin',
      title: 'Douceur matinale',
      subtitle: 'Tartines, yaourts & thé',
      honeyId: 'lavande-fine',
      reason: 'Sa texture finement crémeuse et son parfum floral subtil enchantent les petits-déjeuners.'
    },
    {
      id: 'fromage',
      title: 'Fromages & caractère',
      subtitle: 'Notes boisées & intenses',
      honeyId: 'chataignier-boise',
      reason: 'Sa richesse tannique et sa pointe d’amertume créent un équilibre magique avec les fromages affinés.'
    },
    {
      id: 'gorge',
      title: 'Gorge & infusions',
      subtitle: 'Bien-être & saison fraîche',
      honeyId: 'thym-sauvage',
      reason: 'Concentré en arômes de thym sauvage du Ventoux, l’allié naturel de vos tisanes.'
    },
    {
      id: 'cuisine',
      title: 'Cuisine & pâtisserie',
      subtitle: 'Fluide & facile à doser',
      honeyId: 'acacia-dore',
      reason: 'Toujours liquide et délicat, il sucre vos gâteaux, granolas et marinades sans dénaturer les recettes.'
    }
  ],

  recipes: [
    {
      title: 'Madeleines dorées au Miel de Lavande',
      honeyId: 'lavande-fine',
      honeyName: 'Miel de Lavande Fine',
      time: '25 min',
      level: 'Facile',
      summary: 'Des madeleines bien bossues, croustillantes sur les bords et incroyablement moelleuses au cœur floral.',
      ingredients: [
        '2 œufs fermiers & 80 g de sucre roux',
        '2 belles cuillères à soupe de Miel de Lavande BIZI',
        '110 g de farine T55 & 1/2 sachet de levure',
        '100 g de beurre noisette tiédi & 1 zeste de citron bio'
      ],
      steps:
        'Fouettez les œufs, le sucre et le miel jusqu’à blanchir. Incorporez la farine, la levure, le zeste puis le beurre noisette. Laissez reposer 30 min au frais, puis enfournez 10 min à 210 °C.'
    },
    {
      title: 'Camembert rôti au Miel de Garrigue & Romarin',
      honeyId: 'garrigue-provence',
      honeyName: 'Fleurs de Garrigue',
      time: '20 min',
      level: 'Ultra rapide',
      summary: 'Un apéritif chaleureux à partager, où le fromage coulant rencontre la chaleur aromatique de la garrigue.',
      ingredients: [
        '1 camembert fermier au lait cru dans sa boîte en bois',
        '3 cuillères à soupe de Miel Fleurs de Garrigue BIZI',
        '2 brins de romarin frais & 1 poignée de noix concassées',
        'Pain de campagne grillé au levain'
      ],
      steps:
        'Quadrillez la croûte du camembert, glissez-y le romarin et les noix, arrosez généreusement de miel. Enfournez 15 min à 190 °C dans la boîte en bois sans le papier et dégustez brûlant.'
    },
    {
      title: 'Élixir doré Thym, Citron & Gingembre',
      honeyId: 'thym-sauvage',
      honeyName: 'Miel de Thym Sauvage',
      time: '10 min',
      level: 'Bien-être',
      summary: 'L’infusion réconfortante des apiculteurs pour apaiser la gorge et réchauffer les soirées fraîches.',
      ingredients: [
        '1 tasse d’eau frémissante (refroidie à 55 °C)',
        '1 grosse cuillère de Miel de Thym Sauvage BIZI',
        '3 rondelles de gingembre frais & jus d’1/2 citron jaune',
        '1 pincée de curcuma doux'
      ],
      steps:
        'Faites infuser le gingembre et le curcuma 6 min. Ajoutez le jus de citron puis le miel hors du feu afin de préserver toutes ses enzymes naturelles.'
    },
    {
      title: 'Granola croustillant au Miel d’Acacia & Noisettes',
      honeyId: 'acacia-dore',
      honeyName: 'Miel d’Acacia Doré',
      time: '30 min',
      level: 'Facile',
      summary: 'Des pépites dorées d’avoine et d’oléagineux torréfiés, liées par la douceur limpide de l’acacia.',
      ingredients: [
        '250 g de gros flocons d’avoine',
        '100 g de noisettes et amandes grossièrement hachées',
        '90 g de Miel d’Acacia Doré BIZI',
        '3 cuillères à soupe d’huile d’olive douce & 1 pincée de fleur de sel'
      ],
      steps:
        'Mélangez tous les ingrédients, étalez sur une plaque et faites dorer 22 min à 160 °C en remuant à mi-cuisson. Laissez refroidir sans toucher pour former de beaux éclats croquants.'
    }
  ],

  reviews: [
    {
      author: 'Camille R. — Aix-en-Provence',
      text: 'Le miel de lavande a un parfum incroyable, on retrouve vraiment le goût authentique de notre enfance. Les pots avec leur couvercle en bois sont superbes sur la table !'
    },
    {
      author: 'Julien M. — Lyon',
      text: 'Commandé le coffret Trio Provence pour Noël : colis reçu en 48 h, emballage zéro plastique très soigné, et le châtaignier avec du Comté est une merveille.'
    },
    {
      author: 'Hélène D. — Marseille',
      text: 'Visite adorable à la miellerie de Valensole cet été. On sent la vraie passion pour les abeilles. Depuis, on ne jure que par le tilleul crémeux du soir !'
    }
  ],

  timeline: [
    {
      year: '1984',
      title: 'Les 12 premières ruches',
      text: 'Henri installe ses premières ruches en bois de pin sur les hauteurs de Valensole, guidé par l’amour de la nature provençale.'
    },
    {
      year: '2003',
      title: 'La miellerie à froid',
      text: 'Construction de notre atelier d’extraction douce, garantissant des miels bruts jamais chauffés au-delà de la température de la ruche.'
    },
    {
      year: '2018',
      title: 'Naissance de BIZI',
      text: 'Clara & Thomas reprennent le flambeau familial et baptisent la maison « BIZI » — clin d’œil au bourdonnement vivant des abeilles.'
    },
    {
      year: '2026',
      title: '180 ruches & biodiversité',
      text: '4 terroirs préservés, un programme de parrainage de ruches et une plantation annuelle de 2 hectares de jachères mellifères.'
    }
  ]
};
