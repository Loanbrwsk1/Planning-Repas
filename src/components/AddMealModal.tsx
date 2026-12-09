import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { searchMeals, Suggestion } from "@/services/mealdb";

type Props = {
  visible: boolean;
  onClose: () => void;
  // renvoie un message d'erreur, ou null si le plat est ajouté
  onAdd: (
    nom: string,
    extra?: Pick<Meal, "image" | "categorie" | "apiId">
  ) => string | null;
};

export default function AddMealModal({ visible, onClose, onAdd }: Props) {
  const [nom, setNom] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);

  // état de l'appel API
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [chargement, setChargement] = useState(false);
  const [erreurApi, setErreurApi] = useState<string | null>(null);

  // À chaque frappe, on relance la recherche (après 500 ms sans frappe).
  // Dépendance [nom] : l'effet se rejoue uniquement quand le texte change.
  useEffect(() => {
    const q = nom.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setErreurApi(null);
      setChargement(false);
      return;
    }

    const controller = new AbortController();
    setChargement(true);
    setErreurApi(null);

    const timer = setTimeout(async () => {
      try {
        const resultats = await searchMeals(q, controller.signal);
        setSuggestions(resultats);
      } catch (e: any) {
        if (e.name === "AbortError") return;
        setSuggestions([]);
        setErreurApi("Impossible de joindre TheMealDB. Vérifie ta connexion.");
      } finally {
        if (!controller.signal.aborted) setChargement(false);
      }
    }, 500);

    // nettoyage : on annule le minuteur et la requête devenue inutile
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [nom]);

  const fermer = () => {
    setNom("");
    setErreur(null);
    onClose();
  };

  const valider = (
    nomPlat: string,
    extra?: Pick<Meal, "image" | "categorie" | "apiId">
  ) => {
    const message = onAdd(nomPlat, extra);
    if (message) {
      setErreur(message);
    } else {
      fermer();
    }
  };

  const rechercheEnCours = nom.trim().length >= 2;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      // bouton retour d'Android
      onRequestClose={fermer}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 justify-end bg-black/40"
      >
        {/* toucher en dehors de la feuille ferme la modale (iOS et Android) */}
        <Pressable className="flex-1" onPress={fermer} />

        <View className="bg-background rounded-t-3xl p-5 pb-8 max-h-[85%]">
          <Text className="card-title mb-4">Nouveau plat</Text>

          <TextInput
            value={nom}
            onChangeText={(t) => {
              setNom(t);
              setErreur(null);
            }}
            placeholder="Cherche une recette ou écris ton plat"
            placeholderTextColor="#6B766F"
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => valider(nom)}
            className="bg-white rounded-xl px-4 py-4 text-lg text-primary"
          />

          {erreur && (
            <Text className="text-base text-accent mt-2">{erreur}</Text>
          )}

          {/* résultats de l'API : chargement, erreur, vide, ou liste */}
          {rechercheEnCours && (
            <View className="mt-3 flex-shrink">
              {chargement ? (
                <View className="flex-row items-center py-4">
                  <ActivityIndicator color="#D9531E" />
                  <Text className="text-base text-muted ml-3">
                    Recherche en cours...
                  </Text>
                </View>
              ) : erreurApi ? (
                <Text className="text-base text-accent py-3">{erreurApi}</Text>
              ) : suggestions.length === 0 ? (
                <Text className="text-base text-muted py-3">
                  Aucune recette trouvée. Tu peux quand même ajouter « {nom.trim()} ».
                </Text>
              ) : (
                <FlatList
                  data={suggestions}
                  keyExtractor={(item) => item.id}
                  keyboardShouldPersistTaps="handled"
                  style={{ maxHeight: 260 }}
                  renderItem={({ item }) => (
                    <Pressable
                      onPress={() =>
                        valider(item.nom, {
                          image: item.image,
                          categorie: item.categorie,
                          apiId: item.id,
                        })
                      }
                      className="flex-row items-center bg-white rounded-2xl p-3 mb-2 active:bg-sage"
                    >
                      <Image
                        source={{ uri: item.image }}
                        className="w-14 h-14 rounded-xl bg-sage"
                      />
                      <View className="flex-1 ml-3">
                        <Text className="text-base font-semibold text-primary" numberOfLines={2}>
                          {item.nom}
                        </Text>
                        <Text className="text-sm text-muted">{item.categorie}</Text>
                      </View>
                    </Pressable>
                  )}
                />
              )}
            </View>
          )}

          <Pressable
            onPress={() => valider(nom)}
            className="btn-primary mt-4 active:opacity-70"
          >
            <Text className="btn-primary-text">Ajouter « {nom.trim() || "..."} »</Text>
          </Pressable>

          <Pressable onPress={fermer} className="py-4 items-center active:opacity-60">
            <Text className="text-base text-muted">Annuler</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
