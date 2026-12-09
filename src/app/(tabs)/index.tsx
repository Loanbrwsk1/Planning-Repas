import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddMealModal from "@/components/AddMealModal";
import MealItem from "@/components/MealItem";
import { useMeals } from "@/context/MealsContext";

type Filtre = "tous" | "dispo";

export default function MesPlats() {
  const insets = useSafeAreaInsets();
  const { meals, usedIds, loaded, addMeal, removeMeal } = useMeals();

  const [modalVisible, setModalVisible] = useState(false);
  const [filtre, setFiltre] = useState<Filtre>("tous");

  const affiches =
    filtre === "dispo" ? meals.filter((m) => !usedIds.includes(m.id)) : meals;

  const confirmerSuppression = (meal: Meal) => {
    Alert.alert(
      "Supprimer ce plat ?",
      `« ${meal.nom} » sera aussi retiré du calendrier.`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => removeMeal(meal.id),
        },
      ]
    );
  };

  if (!loaded) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#D9531E" />
        <Text className="text-base text-muted mt-3">Chargement...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background px-5" style={{ paddingTop: insets.top + 12 }}>
      <Text className="text-3xl font-bold text-primary">Mes plats</Text>
      <Text className="text-base text-muted mb-4">
        {meals.length} plat{meals.length > 1 ? "s" : ""} enregistré
        {meals.length > 1 ? "s" : ""}
      </Text>

      // filtre : le style change selon le filtre actif
      <View className="flex-row mb-4">
        {(["tous", "dispo"] as Filtre[]).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFiltre(f)}
            className={`px-5 py-3 rounded-full mr-2 active:opacity-60 ${
              filtre === f ? "bg-primary" : "bg-white"
            }`}
          >
            <Text
              className={`text-base font-semibold ${
                filtre === f ? "text-white" : "text-primary"
              }`}
            >
              {f === "tous" ? "Tous" : "Disponibles"}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={affiches}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MealItem
            meal={item}
            used={usedIds.includes(item.id)}
            onDelete={() => confirmerSuppression(item)}
          />
        )}
        contentContainerStyle={{ paddingBottom: 110 }}
        ListEmptyComponent={
          <View className="items-center py-16">
            <Text className="text-lg text-primary font-semibold text-center">
              {meals.length === 0 ? "Aucun plat pour l’instant" : "Tous tes plats sont planifiés"}
            </Text>
            <Text className="text-base text-muted text-center mt-2">
              {meals.length === 0 ? "Appuie sur + pour ajouter ton premier plat." : "Retire un plat du calendrier pour le rendre disponible."}
            </Text>
          </View>
        }
      />

      <Pressable
        onPress={() => setModalVisible(true)}
        accessibilityLabel="Ajouter un plat"
        className="absolute right-5 bottom-6 w-16 h-16 rounded-full bg-accent items-center justify-center active:opacity-70"
      >
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>

      <AddMealModal

        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={addMeal}
      />
    </View>
  );
}
