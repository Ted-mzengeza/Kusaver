import { StyleSheet, Text, View } from "react-native";

import Colors from "../theme/colors";
import Radius from "../theme/radius";
import Shadows from "../theme/shadows";
import Spacing from "../theme/spacing";
import Typography from "../theme/typography";

type SummaryCardProps = {
  label: string;
  value: string;
};

export default function SummaryCard({
  label,
  value,
}: SummaryCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: Typography.caption,
  },
  value: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: Typography.bold,
    marginTop: Spacing.sm,
  },
});