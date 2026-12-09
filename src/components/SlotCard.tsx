import { Pressable, Text } from "react-native";

type Props = {
  moment: Moment;
  mealName?: string;
  onPress: () => void;
};

export default function SlotCard({ moment, mealName, onPress }: Props) {
  const rempli = mealName !== undefined;

  return (
    <Pressable
      onPress={onPress}
      className={`flex-1 rounded-xl p-3 min-h-[72px] justify-center active:opacity-60 ${
        rempli ? "bg-sage" : "bg-white border border-dashed border-muted/50"
      }`}
    >
      <Text className="text-sm text-muted capitalize">{moment}</Text>
      <Text
        numberOfLines={2}
        className={`text-base ${
          rempli ? "font-semibold text-primary" : "text-muted"
        }`}
      >
        {rempli ? mealName : "+ Choisir"}
      </Text>
    </Pressable>
  );
}
