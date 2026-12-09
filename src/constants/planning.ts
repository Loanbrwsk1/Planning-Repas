export const JOURS = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
];

export const MOMENTS: Moment[] = ["midi", "soir"];

// construit la clé d'un créneau : "2-soir" = mercredi soir
export const slotKey = (jourIndex: number, moment: Moment) =>
  `${jourIndex}-${moment}`;

export const TOTAL_CRENEAUX = JOURS.length * MOMENTS.length;
