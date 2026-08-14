/**
 * Klasifikace záznamů z Google Places na "je to posilovna/fitness?".
 *
 * Import z Google Places je hrubý - dotazy typu "{město} fitness" vrátí i
 * obchodní centra, supermarkety, masáže nebo jógová studia. Tenhle modul
 * rozhoduje, co se zobrazí ve výpisech.
 *
 * Rozsah je záměrné rozhodnutí (viz DOKUMENTACE.md > Klasifikace):
 *   ANO - posilovny, fitness centra, crossfit, sportovní haly a tělocvičny,
 *         bojová umění, venkovní posilovny
 *   NE  - jóga/pilates/tanec, wellness a spa, osobní trenéři bez provozovny,
 *         obchodní centra, supermarkety, masáže, bazény, úřady a podobně
 */

/** Název sám o sobě říká "posilovna/fitness" - má přednost před vším ostatním. */
const NAZEV_FITNESS = /fitness|fitko|posilov|crossfit|cross\s?fit|workout|kulturist|bodybuild|\bfit\b/i

/** "gym" jako podřetězec (ONEGYM, 247Gym, GymRoom), ale ne gymnázium/gymnastika. */
const NAZEV_GYM = /gym/i
const NAZEV_GYM_VYJIMKA = /gymn[áa]z|gymnasi|gymnastik/i

/** Název patří jasně do jiné kategorie. */
const NAZEV_JINA_KATEGORIE =
  /masáž|masaz|kosmetik|kadeřnic|kadernic|nehtov|manikúr|pedikúr|lázn|bazén|bazen|aquapark|sauna|tenis|squash|bowling|kuželn|kuzeln|golf|stadion|hřiště|hriste|úřad|urad|obchodní centrum|nákupní|supermarket|hypermarket|restaurac|kavárn|čajovn|hotel|penzion|základní škola|mateřsk|lékárn|ordinac|poliklinik|zubní|veterin|bazar|decathlon|tesco|kaufland|lidl|billa|albert|arena|aréna/i

/** Vyloučené kategorie, i když je Google označil jako gym. */
const NAZEV_JOGA_TANEC = /jóga|joga|yoga|pilates|tanec|dance|taneční|zumba|jógov/i
const NAZEV_WELLNESS = /wellness|\bspa\b|relaxační|regenerac/i

/**
 * Osobní trenéři bez provozovny a prodejny. Testuje se PŘED názvem s "fitness",
 * protože skoro všichni ho v názvu mají ("Fitness trenérka Karolína",
 * "Wallas Fitness Coach") - jinak by pravidlo pro fitness název vyhrálo.
 */
const NAZEV_TRENER =
  /osobn[íi]\s*(fitness\s*)?tren[ée]r|fitness\s*tren[ée]r|tren[ée]rka|personal\s*train|fitness\s*coach|\bcoach\b|sportovn[íi]\s*tren[ée]r/i
const NAZEV_PRODEJNA = /\bshop\b|\bstore\b|prodejn|e-?shop|brain\s*fitness/i

/** Google types, které z podniku dělají obchod, ne posilovnu. */
const TYPY_OBCHOD = new Set([
  'store', 'food', 'supermarket', 'grocery_or_supermarket', 'clothing_store',
  'home_goods_store', 'shoe_store', 'electronics_store', 'department_store',
])
/** ...pokud ale název říká tohle, jde o posilovnu s obchůdkem, ne o obchod. */
const NAZEV_JASNA_POSILOVNA = /posilov|fitko|\bgym\b|fitness\s*(centrum|centra|club|klub|studio)|crossfit/i

/** Zahrnuté kategorie, i když název neříká "fitness". */
const NAZEV_HALA = /sportovní hala|sportovni hala|tělocvičn|telocvicn|sokolovn|sportcentrum|sportovní centrum|sportovní areál|sportovní klub/i
const NAZEV_BOJOVE = /dojo|karate|judo|\bbox(?:ing|erský|erna)?\b|\bMMA\b|muay|thai|jiu[\s-]?jitsu|aikido|taekwondo|kickbox|bojov[éáý]/i

/** Google types, které samy o sobě znamenají jinou kategorii. */
const TYPY_JINA_KATEGORIE = new Set([
  'supermarket', 'grocery_or_supermarket', 'local_government_office', 'shopping_mall',
  'restaurant', 'cafe', 'bar', 'bakery', 'food', 'lodging', 'clothing_store',
  'home_goods_store', 'pet_store', 'shoe_store', 'electronics_store', 'jewelry_store',
  'department_store', 'movie_theater', 'car_repair', 'real_estate_agency', 'pharmacy',
  'bowling_alley', 'amusement_park', 'beauty_salon', 'hair_care', 'night_club',
  'tourist_attraction', 'park', 'parking', 'bicycle_store', 'school', 'doctor',
])

export type Klasifikace = { isGym: boolean; duvod: string }

function maFitnessNazev(name: string): boolean {
  if (NAZEV_GYM.test(name) && !NAZEV_GYM_VYJIMKA.test(name)) return true
  return NAZEV_FITNESS.test(name)
}

export function classifyGym(gym: { name: string; types: string[] }): Klasifikace {
  const { name, types } = gym

  // Tyhle tři testy musí být PŘED pravidlem pro fitness název, protože trenéři
  // i fitness prodejny mají "fitness" v názvu skoro vždycky.
  if (NAZEV_TRENER.test(name)) return { isGym: false, duvod: 'osobni-trener' }
  if (NAZEV_PRODEJNA.test(name)) return { isGym: false, duvod: 'prodejna' }
  if (types.some(t => TYPY_OBCHOD.has(t)) && !NAZEV_JASNA_POSILOVNA.test(name)) {
    return { isGym: false, duvod: 'google-type-obchod' }
  }

  // Název s "fitness"/"gym"/"posilovna" má přednost - i u "Flex Fitness & Solárium"
  // nebo "Fitness Centrum Golem - Posilovna, Solárium".
  if (maFitnessNazev(name)) return { isGym: true, duvod: 'nazev-fitness' }

  if (NAZEV_JINA_KATEGORIE.test(name)) return { isGym: false, duvod: 'nazev-jina-kategorie' }
  if (NAZEV_JOGA_TANEC.test(name)) return { isGym: false, duvod: 'joga-tanec' }
  if (NAZEV_WELLNESS.test(name)) return { isGym: false, duvod: 'wellness' }

  if (types.some(t => TYPY_JINA_KATEGORIE.has(t))) {
    return { isGym: false, duvod: 'google-type-jina-kategorie' }
  }

  if (NAZEV_HALA.test(name)) return { isGym: true, duvod: 'sportovni-hala' }
  if (NAZEV_BOJOVE.test(name)) return { isGym: true, duvod: 'bojova-umeni' }

  // Zbytek: Google to označil jako gym a nic nenasvědčuje opaku.
  if (types.includes('gym')) return { isGym: true, duvod: 'google-type-gym' }

  return { isGym: false, duvod: 'bez-signalu' }
}
