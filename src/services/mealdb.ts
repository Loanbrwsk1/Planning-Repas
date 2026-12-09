const BASE = "https://www.themealdb.com/api/json/v1/1";

export type Suggestion = {
  id: string;
  nom: string;
  image: string;
  categorie: string;
};

export type Details = {
  zone: string;
  instructions: string;
  ingredients: { nom: string; mesure: string }[];
};

// cherche des recettes par nom ; renvoie [] si rien n'est trouvé
export async function searchMeals(
  query: string,
  signal?: AbortSignal
): Promise<Suggestion[]> {
  const res = await fetch(`${BASE}/search.php?s=${encodeURIComponent(query)}`, {
    signal,
  });
  if (!res.ok) throw new Error("Erreur serveur");

  const data = await res.json();
  // l'API renvoie { meals: null } quand il n'y a aucun résultat
  if (!data.meals) return [];

  return data.meals.map((m: any) => ({
    id: m.idMeal,
    nom: m.strMeal,
    image: m.strMealThumb,
    categorie: m.strCategory,
  }));
}

// récupère la fiche complète d'une recette à partir de son id
export async function getMealDetails(
  apiId: string,
  signal?: AbortSignal
): Promise<Details> {
  const res = await fetch(`${BASE}/lookup.php?i=${encodeURIComponent(apiId)}`, {
    signal,
  });
  if (!res.ok) throw new Error("Erreur serveur");

  const data = await res.json();
  const m = data.meals?.[0];
  if (!m) throw new Error("Recette introuvable");

  // l'API fournit strIngredient1..20 et strMeasure1..20
  const ingredients: Details["ingredients"] = [];
  for (let i = 1; i <= 20; i++) {
    const nom = m[`strIngredient${i}`];
    if (nom && nom.trim() !== "") {
      ingredients.push({ nom: nom.trim(), mesure: (m[`strMeasure${i}`] ?? "").trim() });
    }
  }

  return {
    zone: m.strArea ?? "",
    instructions: m.strInstructions ?? "",
    ingredients,
  };
}
