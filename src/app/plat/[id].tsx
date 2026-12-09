import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { JOURS } from "@/constants/planning";
import { useMeals } from "@/context/MealsContext";
import { Details, getMealDetails } from "@/services/mealdb";

export default function FichePlat() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // id vaut l'id local du plat, pris dans l'URL /plat/[id]
  const { id } = useLocalSearchParams<{ id: string }>();
  const { meals, planning } = useMeals();

  const meal = meals.find((m) => m.id === id);

  const [details, setDetails] = useState<Details | null>(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  // incrémenté par le bouton « Réessayer » pour relancer l'effet
  const [essai, setEssai] = useState(0);

  // On va chercher la fiche complète seulement si le plat vient de l'API.
  // L'effet se rejoue si l'id API change ou si on clique sur « Réessayer ».
  const apiId = meal?.apiId;
  useEffect(() => {
    if (!apiId) return;

    const controller = new AbortController();
    setChargement(true);
    setErreur(null);

    getMealDetails(apiId, controller.signal)
      .then((d) => setDetails(d))
      .catch((e) => {
        if (e.name === "AbortError") return;
        setErreur("Impossible de charger la recette. Vérifie ta connexion.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setChargement(false);
      });

    return () => controller.abort();
  }, [apiId, essai]);

  // où ce plat est-il planifié ? ex : "Mercredi soir"
  const slot = Object.keys(planning).find((s) => planning[s] === id);
  let creneau: string | null = null;
  if (slot) {
    const [jour, moment] = slot.split("-");
    creneau = `${JOURS[Number(jour)]} ${moment}`;
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 20,
        }}
      >
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          className="flex-row items-center self-start py-2 pr-4 mb-3 active:opacity-60"
        >
          <Ionicons name="arrow-back" size={24} color="#1F2A24" />
          <Text className="text-base text-primary ml-2">Retour</Text>
        </Pressable>

        {!meal ? (
          <Text className="text-lg text-primary">Ce plat n’existe plus.</Text>
        ) : (
          <>
            {meal.image && (
              <Image
                source={{ uri: meal.image }}
                className="w-full h-56 rounded-2xl mb-4 bg-sage"
              />
            )}

            <Text className="text-3xl font-bold text-primary">{meal.nom}</Text>
            <Text className="text-base text-muted mt-1">
              {[meal.categorie, details?.zone].filter(Boolean).join(" · ") ||
                "Plat personnel"}
            </Text>

            <View
              className={`self-start rounded-full px-4 py-2 mt-4 ${
                creneau ? "bg-sage" : "bg-white"
              }`}
            >
              <Text className="text-base font-semibold text-primary">
                {creneau ? `Planifié : ${creneau}` : "Disponible"}
              </Text>
            </View>

            {!meal.apiId && (
              <Text className="text-base text-muted mt-6">
                Ce plat a été saisi à la main : il n’a pas de fiche recette.
              </Text>
            )}

            {chargement && (
              <View className="flex-row items-center mt-6">
                <ActivityIndicator color="#D9531E" />
                <Text className="text-base text-muted ml-3">
                  Chargement de la recette...
                </Text>
              </View>
            )}

            {erreur && (
              <View className="mt-6">
                <Text className="text-base text-accent">{erreur}</Text>
                <Pressable
                  onPress={() => setEssai((n) => n + 1)}
                  className="btn-primary mt-3 active:opacity-70"
                >
                  <Text className="btn-primary-text">Réessayer</Text>
                </Pressable>
              </View>
            )}

            {details && (
              <>
                <Text className="card-title mt-6 mb-2">Ingrédients</Text>
                <View className="card">
                  {details.ingredients.map((ing, i) => (
                    <View
                      key={`${ing.nom}-${i}`}
                      className="flex-row justify-between py-2"
                    >
                      <Text className="text-base text-primary flex-1 pr-3">
                        {ing.nom}
                      </Text>
                      <Text className="text-base text-muted">{ing.mesure}</Text>
                    </View>
                  ))}
                </View>

                <Text className="card-title mt-6 mb-2">Préparation</Text>
                <View className="card">
                  <Text className="text-base text-primary leading-6">
                    {details.instructions}
                  </Text>
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
