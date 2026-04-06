// Maps destination keywords to curated Unsplash photo IDs
// Photos are landscape travel shots that load reliably with CORS support

const DESTINATION_MAP: { keywords: string[]; photoId: string }[] = [
  { keywords: ['santorini', 'mykonos', 'greece', 'greek', 'athens', 'crete', 'rhodes'], photoId: '1613395877344-13d4a8e0d49e' },
  { keywords: ['tokyo', 'japan', 'kyoto', 'osaka', 'japanese'], photoId: '1540959733332-eab4deabeeaf' },
  { keywords: ['paris', 'france', 'french', 'lyon', 'nice', 'provence'], photoId: '1502602898657-3e91760cbb34' },
  { keywords: ['bali', 'indonesia', 'jakarta', 'lombok', 'indonesian'], photoId: '1537996194471-e657df975ab4' },
  { keywords: ['new york', 'manhattan', 'brooklyn', 'usa', 'america', 'united states', 'chicago', 'los angeles', 'miami'], photoId: '1534430480872-3498386e7856' },
  { keywords: ['london', 'england', 'uk', 'united kingdom', 'britain', 'british', 'scotland', 'edinburgh'], photoId: '1513635269975-59663e0ac1ad' },
  { keywords: ['rome', 'italy', 'italian', 'venice', 'milan', 'florence', 'naples', 'amalfi', 'sicily'], photoId: '1529260830199-42c24126f198' },
  { keywords: ['barcelona', 'madrid', 'spain', 'spanish', 'ibiza', 'mallorca', 'seville'], photoId: '1539037116277-4db20889f2d4' },
  { keywords: ['amsterdam', 'netherlands', 'dutch', 'holland'], photoId: '1512470876302-972faa2aa9a4' },
  { keywords: ['dubai', 'uae', 'abu dhabi', 'emirates'], photoId: '1512453979798-5ea266f8880c' },
  { keywords: ['maldives', 'maldivian'], photoId: '1514282401047-d79a71a590e8' },
  { keywords: ['thailand', 'thai', 'bangkok', 'phuket', 'chiang mai', 'koh samui'], photoId: '1528360983277-13d401cdc186' },
  { keywords: ['switzerland', 'swiss', 'zurich', 'geneva', 'alps', 'interlaken'], photoId: '1531366936337-7c912a4589a7' },
  { keywords: ['portugal', 'lisbon', 'porto', 'portuguese', 'algarve'], photoId: '1555881400-74d7acaacd8b' },
  { keywords: ['turkey', 'turkish', 'istanbul', 'cappadocia', 'antalya'], photoId: '1524231757912-21f4fe3a7200' },
  { keywords: ['croatia', 'dubrovnik', 'split', 'croatian'], photoId: '1555990538-1d0bd1399f7a' },
  { keywords: ['morocco', 'marrakech', 'casablanca', 'moroccan', 'fez'], photoId: '1489749798305-4fea3ae63d43' },
  { keywords: ['egypt', 'cairo', 'pyramids', 'egyptian'], photoId: '1553913861-c0fdec29d7d4' },
  { keywords: ['mexico', 'cancun', 'mexico city', 'tulum', 'playa del carmen'], photoId: '1518638150340-f706e86654de' },
  { keywords: ['brazil', 'rio', 'sao paulo', 'brazilian'], photoId: '1483729558449-99ef09a8c325' },
  { keywords: ['australia', 'sydney', 'melbourne', 'australian', 'queensland'], photoId: '1506905925346-21bda4d32df4' },
  { keywords: ['new zealand', 'auckland', 'queenstown'], photoId: '1469521669194-babb45599def' },
  { keywords: ['canada', 'toronto', 'vancouver', 'montreal', 'canadian'], photoId: '1517935706615-2717063c2225' },
  { keywords: ['iceland', 'reykjavik', 'icelandic'], photoId: '1531366936337-7c912a4589a7' },
  { keywords: ['norway', 'oslo', 'bergen', 'fjord', 'norwegian'], photoId: '1531366936337-7c912a4589a7' },
  { keywords: ['vienna', 'austria', 'austrian', 'salzburg', 'innsbruck', 'graz', 'klagenfurt'], photoId: '1516550893923-42d28e5677af' },
  { keywords: ['prague', 'czech', 'czechia', 'bohemia'], photoId: '1541849546-216549ae216d' },
  { keywords: ['budapest', 'hungary', 'hungarian'], photoId: '1577344718665-3e7c46f7c262' },
  { keywords: ['berlin', 'germany', 'german', 'munich', 'hamburg', 'frankfurt'], photoId: '1560969184-10fe8719e047' },
  { keywords: ['singapore'], photoId: '1525625293386-89d7004e3d94' },
  { keywords: ['hong kong'], photoId: '1506970845246-18f21d533b20' },
  { keywords: ['south africa', 'cape town', 'johannesburg', 'safari'], photoId: '1516026672322-375f4fb22b16' },
  { keywords: ['kenya', 'nairobi', 'safari', 'masai mara'], photoId: '1516026672322-375f4fb22b16' },
  { keywords: ['india', 'mumbai', 'delhi', 'rajasthan', 'goa', 'indian'], photoId: '1524492412935-b483fd47d8e2' },
  { keywords: ['peru', 'lima', 'machu picchu', 'cusco'], photoId: '1526392060635-9d6019884377' },
  { keywords: ['argentina', 'buenos aires', 'patagonia'], photoId: '1483729558449-99ef09a8c325' },
  { keywords: ['colombia', 'cartagena', 'bogota', 'medellin'], photoId: '1518638150340-f706e86654de' },
];

const FALLBACK_PHOTO_ID = '1488085061387-422e29b40080'; // generic travel/world map

export function getDestinationImage(destinationName: string, country?: string): string {
  const search = `${destinationName} ${country ?? ''}`.toLowerCase();

  for (const entry of DESTINATION_MAP) {
    if (entry.keywords.some(kw => search.includes(kw))) {
      return `https://images.unsplash.com/photo-${entry.photoId}?w=800&h=400&fit=crop&auto=format`;
    }
  }

  return `https://images.unsplash.com/photo-${FALLBACK_PHOTO_ID}?w=800&h=400&fit=crop&auto=format`;
}
