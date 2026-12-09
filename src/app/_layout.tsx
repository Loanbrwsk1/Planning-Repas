import "../global.css";
import { Stack } from "expo-router";
import { MealsProvider } from "@/context/MealsContext";

export default function RootLayout() {
  // le provider enveloppe tous les écrans : ils partagent les mêmes données
  return (
    <MealsProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </MealsProvider>
  );
}
