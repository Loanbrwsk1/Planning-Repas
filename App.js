import { ExpoRoot } from "expo-router";

// Point d'entrée de l'application.
// Expo Router lit tous les fichiers de src/app et en fait les écrans.
const ctx = require.context("./src/app");

export default function App() {
  return <ExpoRoot context={ctx} />;
}
