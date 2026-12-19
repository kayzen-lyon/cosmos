/**
 * Repères fixes de la Lune, vérifiés le 2026-12-19.
 * Sites d'alunissage : coordonnées LROC (Lunar Reconnaissance Orbiter Camera, repère ME) quand l'engin a été retrouvé
 * sur les images de LRO, sinon NSSDC (NASA). Longitudes comptées vers l'est, de -180 à 180.
 */
export interface SiteAlunissage {
  mission: string
  agence: string
  pays: string
  date: string
  lat: number
  lon: number
  note?: string
}

export const SITES_ALUNISSAGE: SiteAlunissage[] = [
  { mission: "Luna 9", agence: "URSS", pays: "URSS", date: "1966-02-03", lat: 7.08, lon: -64.37, note: "Premier atterrissage en douceur. Position estimée : l'engin n'a pas été retrouvé sur les images de LRO." },
  { mission: "Surveyor 1", agence: "NASA", pays: "États-Unis", date: "1966-06-02", lat: -2.47, lon: -43.34 },
  { mission: "Luna 13", agence: "URSS", pays: "URSS", date: "1966-12-24", lat: 18.87, lon: -62.05, note: "Position estimée : l'engin n'a pas été retrouvé sur les images de LRO." },
  { mission: "Surveyor 3", agence: "NASA", pays: "États-Unis", date: "1967-04-20", lat: -3.02, lon: -23.42, note: "Apollo 12 s'est posé à 180 m et a rapporté des pièces de la sonde." },
  { mission: "Surveyor 5", agence: "NASA", pays: "États-Unis", date: "1967-09-11", lat: 1.46, lon: 23.19 },
  { mission: "Surveyor 6", agence: "NASA", pays: "États-Unis", date: "1967-11-10", lat: 0.47, lon: -1.43 },
  { mission: "Surveyor 7", agence: "NASA", pays: "États-Unis", date: "1968-01-10", lat: -40.98, lon: -11.51, note: "Près du cratère Tycho." },
  { mission: "Apollo 11", agence: "NASA", pays: "États-Unis", date: "1969-07-20", lat: 0.67, lon: 23.47, note: "Premiers pas humains : Neil Armstrong et Buzz Aldrin." },
  { mission: "Apollo 12", agence: "NASA", pays: "États-Unis", date: "1969-11-19", lat: -3.01, lon: -23.42 },
  { mission: "Luna 16", agence: "URSS", pays: "URSS", date: "1970-09-20", lat: -0.51, lon: 56.36, note: "Premier retour automatique d'échantillons." },
  { mission: "Luna 17 · Lunokhod 1", agence: "URSS", pays: "URSS", date: "1970-11-17", lat: 38.24, lon: -35.0, note: "Premier robot mobile sur un autre astre." },
  { mission: "Apollo 14", agence: "NASA", pays: "États-Unis", date: "1971-02-05", lat: -3.65, lon: -17.47 },
  { mission: "Apollo 15", agence: "NASA", pays: "États-Unis", date: "1971-07-30", lat: 26.13, lon: 3.63, note: "Première jeep lunaire." },
  { mission: "Luna 20", agence: "URSS", pays: "URSS", date: "1972-02-21", lat: 3.79, lon: 56.62 },
  { mission: "Apollo 16", agence: "NASA", pays: "États-Unis", date: "1972-04-21", lat: -8.97, lon: 15.5 },
  { mission: "Apollo 17", agence: "NASA", pays: "États-Unis", date: "1972-12-11", lat: 20.19, lon: 30.77, note: "Dernière mission habitée à ce jour." },
  { mission: "Luna 21 · Lunokhod 2", agence: "URSS", pays: "URSS", date: "1973-01-15", lat: 26.0, lon: 30.41 },
  { mission: "Luna 23", agence: "URSS", pays: "URSS", date: "1974-11-06", lat: 12.67, lon: 62.15, note: "Endommagée à l'atterrissage : aucun échantillon." },
  { mission: "Luna 24", agence: "URSS", pays: "URSS", date: "1976-08-18", lat: 12.71, lon: 62.21 },
  { mission: "Chang'e 3 · Yutu", agence: "CNSA", pays: "Chine", date: "2013-12-14", lat: 44.12, lon: -19.51 },
  { mission: "Chang'e 4 · Yutu 2", agence: "CNSA", pays: "Chine", date: "2019-01-03", lat: -45.46, lon: 177.59, note: "Premier atterrissage sur la face cachée, dans le cratère Von Kármán." },
  { mission: "Chang'e 5", agence: "CNSA", pays: "Chine", date: "2020-12-01", lat: 43.06, lon: -51.92, note: "Retour de 1,7 kg d'échantillons." },
  { mission: "Chandrayaan-3 · Vikram", agence: "ISRO", pays: "Inde", date: "2023-08-23", lat: -69.37, lon: 32.32, note: "Premier atterrissage près du pôle Sud." },
  { mission: "SLIM", agence: "JAXA", pays: "Japon", date: "2024-01-19", lat: -13.32, lon: 25.25, note: "Posé à moins de 100 m de sa cible, mais renversé." },
  { mission: "IM-1 · Odysseus", agence: "Intuitive Machines (NASA CLPS)", pays: "États-Unis", date: "2024-02-22", lat: -80.13, lon: 1.44, note: "Premier atterrisseur privé, couché sur le flanc." },
  { mission: "Chang'e 6", agence: "CNSA", pays: "Chine", date: "2024-06-01", lat: -41.64, lon: -153.99, note: "Premiers échantillons de la face cachée." },
  { mission: "Blue Ghost 1", agence: "Firefly (NASA CLPS)", pays: "États-Unis", date: "2025-03-02", lat: 18.56, lon: 61.81 },
  { mission: "IM-2 · Athena", agence: "Intuitive Machines (NASA CLPS)", pays: "États-Unis", date: "2025-03-06", lat: -84.79, lon: 29.2, note: "Couché dans un cratère, mission écourtée." },
]

export type TypeEclipse = "penombre" | "partielle" | "totale" | "annulaire"

export interface Eclipse {
  astre: "lune" | "soleil"
  type: TypeEclipse
  /** Maximum de l'éclipse, en temps universel (NASA, converti du temps dynamique). */
  maximum: string
  /** Ce qu'on en voit depuis Lyon ; hauteurs vérifiées avec les éphémérides de l'IMCCE. */
  lyon: string
  visibleLyon: boolean
}

/** Éclipses du 2026-12-19 à fin 2028, d'après le catalogue de la NASA (F. Espenak, GSFC). */
export const ECLIPSES: Eclipse[] = [
  { astre: "soleil", type: "annulaire", maximum: "2027-02-06T15:59:31Z", lyon: "Invisible : Amérique du Sud, Antarctique, ouest et sud de l'Afrique.", visibleLyon: false },
  { astre: "lune", type: "penombre", maximum: "2027-02-20T23:12:50Z", lyon: "Visible en entier, Lune haute. Assombrissement léger, difficile à remarquer.", visibleLyon: true },
  { astre: "lune", type: "penombre", maximum: "2027-07-18T16:02:53Z", lyon: "Invisible : finie avant le lever de la Lune, et trop faible pour être vue.", visibleLyon: false },
  { astre: "soleil", type: "totale", maximum: "2027-08-02T10:06:33Z", lyon: "Partielle depuis Lyon, Soleil haut. Totale dans le sud de l'Espagne, au Maroc et en Égypte.", visibleLyon: true },
  { astre: "lune", type: "penombre", maximum: "2027-08-17T07:13:43Z", lyon: "Invisible : la Lune est couchée.", visibleLyon: false },
  { astre: "lune", type: "partielle", maximum: "2028-01-12T04:12:57Z", lyon: "Visible en entier avant l'aube : une petite encoche au bord de la Lune.", visibleLyon: true },
  { astre: "soleil", type: "annulaire", maximum: "2028-01-26T15:07:42Z", lyon: "Annulaire au Portugal et en Espagne ; depuis Lyon, au mieux partielle et très basse, au coucher du Soleil.", visibleLyon: false },
  { astre: "lune", type: "partielle", maximum: "2028-07-06T18:19:40Z", lyon: "Seule la fin de la pénombre est visible, Lune au ras de l'horizon.", visibleLyon: false },
  { astre: "soleil", type: "totale", maximum: "2028-07-22T02:55:22Z", lyon: "Invisible : Australie, Nouvelle-Zélande, Asie du Sud-Est.", visibleLyon: false },
  { astre: "lune", type: "totale", maximum: "2028-12-31T16:51:58Z", lyon: "La Lune se lève déjà éclipsée, basse au nord-est : la totalité dure jusque vers 18 h 28.", visibleLyon: true },
]

export const NOM_ECLIPSE: Record<TypeEclipse, string> = {
  penombre: "par la pénombre",
  partielle: "partielle",
  totale: "totale",
  annulaire: "annulaire",
}
