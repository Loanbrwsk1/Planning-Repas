import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PickMealModal from "@/components/PickMealModal";
import SlotCard from "@/components/SlotCard";
import {
  JOURS,
  MOMENTS,
  slotKey,
  TOTAL_CRENEAUX,
} from "@/constants/planning";
import { useMeals } from "@/context/MealsContext";

export default function Semaine() {
  const insets = useSafeAreaInsets();
  const { meals, planning, usedIds, assignMeal, clearSlot, resetPlanning } =
    useMeals();

  // créneau en cours de modification ("0-midi"), ou null si la modale est fermée
  const [slotActif, setSlotActif] = useState<string | null>(null);

  const nomDuPlat = (id?: string) => meals.find((m) => m.id === id)?.nom;
  const remplis = Object.keys(planning).length;

  const disponibles = meals.filter((m) => !usedIds.includes(m.id));

  // texte du titre de la modale : "Mercredi soir"
  let titre = "";
  if (slotActif) {
    const [jour, moment] = slotActif.split("-");
    titre = `${JOURS[Number(jour)]} ${moment}`;
  }
  const actuel = slotActif
    ? meals.find((m) => m.id === planning[slotActif])
    : undefined;

  const choisir = (mealId: string) => {
    if (!slotActif) return;
    assignMeal(slotActif, mealId);
    setSlotActif(null);
  };

  const retirer = () => {
    if (!slotActif) return;
    clearSlot(slotActif);
    setSlotActif(null);
  };

  const confirmerReset = () => {
    Alert.alert("Vider la semaine ?", "Tous les plats redeviendront disponibles.", [
      { text: "Annuler", style: "cancel" },
      { text: "Vider", style: "destructive", onPress: resetPlanning },
    ]);
  };

  return (
    <View className="flex-1 bg-background px-5" style={{ paddingTop: insets.top + 12 }}>
      <View className="flex-row items-end justify-between mb-4">
        <View>
          <Text className="text-3xl font-bold text-primary">Ma semaine</Text>
          <Text className="text-base text-muted">
            {remplis}/{TOTAL_CRENEAUX} repas planifiés
          </Text>
        </View>

        {remplis > 0 && (
          <Pressable onPress={confirmerReset} className="px-4 py-3 rounded-full bg-white active:opacity-60">
            <Text className="text-base text-accent font-semibold">Vider</Text>
          </Pressable>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        {JOURS.map((jour, i) => (
          <View key={jour} className="card mb-3">
            <Text className="card-title mb-3">{jour}</Text>
            <View className="flex-row gap-3">
              {MOMENTS.map((moment) => {
                const slot = slotKey(i, moment);
                return (
                  <SlotCard
                    key={slot}
                    moment={moment}
                    mealName={nomDuPlat(planning[slot])}
                    onPress={() => setSlotActif(slot)}
                  />
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>

      <PickMealModal
        visible={slotActif !== null}
        titre={titre}
        disponibles={disponibles}
        actuel={actuel}
        onPick={choisir}
        onClear={retirer}
        onClose={() => setSlotActif(null)}
      />
    </View>
  );
}
