import { StyleSheet, Text, View } from "react-native";

import Colors from "../theme/colors";
import Radius from "../theme/radius";
import Shadows from "../theme/shadows";
import Spacing from "../theme/spacing";
import Typography from "../theme/typography";

type Props = {
  name: string;
  current: number;
  target: number;
};

export default function GoalProgressCard({
  name,
  current,
  target,
}: Props) {
  const progress =
    target > 0
      ? Math.min((current / target) * 100, 100)
      : 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>🎯 {name}</Text>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            { width: `${progress}%` },
          ]}
        />
      </View>

      <Text style={styles.percent}>
        {progress.toFixed(0)}%
      </Text>

      <Text style={styles.amount}>
        MWK {current.toLocaleString()} / MWK{" "}
        {target.toLocaleString()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },

  title: {
    fontSize: Typography.subheading,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },

  progressBackground: {
    height: 14,
    borderRadius: Radius.round,
    backgroundColor: Colors.surface,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: Colors.primary,
  },

  percent: {
    marginTop: Spacing.md,
    fontWeight: Typography.bold,
    color: Colors.primaryDark,
    fontSize: Typography.heading,
  },

  amount: {
    marginTop: Spacing.sm,
    color: Colors.textSecondary,
  },
});