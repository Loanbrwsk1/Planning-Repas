import { Ionicons } from "@expo/vector-icons";
import { FlatList, Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  visible: boolean;
  titre: string;
  // uniquement les plats encore disponibles
  disponibles: Meal[];
  // plat déjà placé dans ce créneau, s'il y en a un
  actuel?: Meal;
  onPick: (mealId: string) => void;
  onClear: () => void;
  onClose: () => void;
};

export default function PickMealModal({
  visible,
  titre,
  disponibles,
  actuel,
  onPick,
  onClear,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/40">
        <Pressable className="flex-1" onPress={onClose} />

        <View
          className="bg-background rounded-t-3xl px-5 pt-5 max-h-[70%]"
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          <View className="flex-row items-center justify-between mb-3">
            <Text className="card-title">{titre}</Text>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityLabel="Fermer"
              className="w-12 h-12 items-center justify-center rounded-full active:bg-white"
            >
              <Ionicons name="close" size={26} color="#1F2A24" />
            </Pressable>
          </View>

          {actuel && (
            <Pressable
              onPress={onClear}
              className="flex-row items-center bg-white rounded-2xl p-4 mb-3 border border-accent active:opacity-60"
            >
              <Ionicons name="remove-circle-outline" size={22} color="#D9531E" />
              <Text className="text-base text-accent font-semibold ml-3 flex-1">
                Retirer « {actuel.nom} » de ce créneau
              </Text>
            </Pressable>
          )}

          <FlatList
            data={disponibles}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => onPick(item.id)}
                className="bg-white rounded-2xl p-4 mb-3 active:bg-sage"
              >
                <Text className="text-lg text-primary font-semibold">
                  {item.nom}
                </Text>
              </Pressable>
            )}
            ListEmptyComponent={
              <Text className="text-base text-muted text-center py-6">
                Aucun plat disponible. Ajoute-en dans l’onglet « Mes plats »
                ou retire un plat du calendrier.
              </Text>
            }
          />
        </View>
      </View>
    </Modal>
  );
}
