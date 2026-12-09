import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";

type Props = {
  meal: Meal;
  used: boolean;
  onDelete: () => void;
};

export default function MealItem({ meal, used, onDelete }: Props) {
  const router = useRouter();

  return (
    // toucher la carte ouvre la fiche du plat (route dynamique /plat/[id])
    <Pressable
      onPress={() => router.push(`/plat/${meal.id}`)}
      className={`flex-row items-center rounded-2xl p-4 mb-3 active:opacity-70 ${
        used ? "bg-sage/60" : "bg-white"
      }`}
    >
      {meal.image && (
        <Image
          source={{ uri: meal.image }}
          className={`w-14 h-14 rounded-xl mr-3 ${used ? "opacity-50" : ""}`}
        />
      )}

      <View className="flex-1 pr-3">
        <Text
          className={`text-lg font-semibold ${
            used ? "text-muted line-through" : "text-primary"
          }`}
        >
          {meal.nom}
        </Text>
        <Text className="text-base text-muted">
          {used
            ? "Déjà planifié cette semaine"
            : meal.categorie ?? "Disponible"}
        </Text>
      </View>

      <Pressable
        onPress={onDelete}
        hitSlop={8}
        accessibilityLabel={`Supprimer ${meal.nom}`}
        className="w-12 h-12 rounded-full items-center justify-center bg-background active:bg-accent/30"
      >
        <Ionicons name="trash-outline" size={22} color="#D9531E" />
      </Pressable>
    </Pressable>
  );
}
