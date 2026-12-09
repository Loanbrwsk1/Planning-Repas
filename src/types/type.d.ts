// types métier, disponibles partout sans import
declare global {
  interface Meal {
    id: string;
    nom: string;
    // renseignés seulement si le plat vient de l'API
    image?: string;
    categorie?: string;
    // id de la recette chez TheMealDB, pour retrouver sa fiche
    apiId?: string;
  }

  type Moment = "midi" | "soir";

  // clé d'un créneau, par exemple "0-midi" (lundi midi) -> id du plat
  type Planning = Record<string, string>;
}

export {};
