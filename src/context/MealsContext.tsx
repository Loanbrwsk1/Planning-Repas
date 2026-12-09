import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

const STORAGE_KEY = "planning-repas:v1";

type MealsContextType = {
  meals: Meal[];
  planning: Planning;
  loaded: boolean;
  usedIds: string[];
  addMeal: (nom: string, extra?: Pick<Meal, "image" | "categorie" | "apiId">) => string | null;
  removeMeal: (id: string) => void;
  assignMeal: (slot: string, mealId: string) => void;
  clearSlot: (slot: string) => void;
  resetPlanning: () => void;
};

const MealsContext = createContext<MealsContextType | null>(null);

export function MealsProvider({ children }: { children: ReactNode }) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [planning, setPlanning] = useState<Planning>({});
  const [loaded, setLoaded] = useState(false);

  // 1) Au lancement : on relit ce qui a été sauvegardé.
  // [] = une seule fois, au montage du composant.
  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          setMeals(data.meals ?? []);
          setPlanning(data.planning ?? {});
        }
      } catch (e) {
        console.warn("Lecture impossible", e);
      } finally {
        setLoaded(true);
      }
    };
    load();
  }, []);

  // 2) À chaque changement des plats ou du planning : on sauvegarde.
  // On attend `loaded`, sinon on écraserait les données avec du vide.
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ meals, planning })).catch(
      (e) => console.warn("Sauvegarde impossible", e)
    );
  }, [meals, planning, loaded]);

  // un plat est indisponible s'il est déjà placé dans un créneau
  const usedIds = Object.values(planning);

  // renvoie un message d'erreur, ou null si tout va bien
  const addMeal = (
    nom: string,
    extra?: Pick<Meal, "image" | "categorie" | "apiId">
  ) => {
    const propre = nom.trim();
    if (propre === "") return "Écris le nom du plat.";
    const existe = meals.some(
      (m) => m.nom.toLowerCase() === propre.toLowerCase()
    );
    if (existe) return "Ce plat existe déjà.";

    const meal: Meal = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      nom: propre,
      ...extra,
    };
    setMeals((prev) => [meal, ...prev]);
    return null;
  };

  // supprimer un plat le retire aussi du calendrier
  const removeMeal = (id: string) => {
    setMeals((prev) => prev.filter((m) => m.id !== id));
    setPlanning((prev) => {
      const next: Planning = {};
      for (const [slot, mealId] of Object.entries(prev)) {
        if (mealId !== id) next[slot] = mealId;
      }
      return next;
    });
  };

  const assignMeal = (slot: string, mealId: string) => {
    // sécurité : un plat déjà placé ailleurs ne peut pas être reposé
    if (Object.values(planning).includes(mealId)) return;
    setPlanning((prev) => ({ ...prev, [slot]: mealId }));
  };

  // retirer un plat d'un créneau le rend de nouveau disponible
  const clearSlot = (slot: string) => {
    setPlanning((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  };

  const resetPlanning = () => setPlanning({});

  return (
    <MealsContext.Provider
      value={{
        meals,
        planning,
        loaded,
        usedIds,
        addMeal,
        removeMeal,
        assignMeal,
        clearSlot,
        resetPlanning,
      }}
    >
      {children}
    </MealsContext.Provider>
  );
}

export function useMeals() {
  const ctx = useContext(MealsContext);
  if (!ctx) throw new Error("useMeals doit être utilisé dans MealsProvider");
  return ctx;
}
