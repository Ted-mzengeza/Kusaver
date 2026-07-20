import { StyleSheet, Text, View } from "react-native";

import { ExpenseCategoryTotal } from "../utils/finance";
import Colors from "../theme/colors";
import Radius from "../theme/radius";
import Shadows from "../theme/shadows";
import Spacing from "../theme/spacing";
import Typography from "../theme/typography";

type Props = {
  categories: ExpenseCategoryTotal[];
};

export default function ExpenseBreakdownCard({
  categories,
}: Props) {
  if (categories.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.emptyText}>
          Add expenses to see your spending breakdown.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {categories.map((item) => (
        <View key={item.category} style={styles.category}>
          <View style={styles.categoryHeader}>
            <Text style={styles.categoryName}>
              {item.category}
            </Text>

            <Text style={styles.categoryAmount}>
              MWK {item.amount.toLocaleString()}
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(
                    item.percentage,
                    100
                  )}%`,
                },
              ]}
            />
          </View>

          <Text style={styles.percentage}>
            {item.percentage.toFixed(0)}% of expenses
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  category: {
    marginBottom: Spacing.lg,
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  categoryName: {
    flex: 1,
    color: Colors.text,
    fontSize: Typography.body,
    fontWeight: Typography.semiBold,
  },
  categoryAmount: {
    color: Colors.text,
    fontWeight: Typography.bold,
  },
  progressBackground: {
    height: 10,
    backgroundColor: Colors.surface,
    borderRadius: Radius.round,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.danger,
    borderRadius: Radius.round,
  },
  percentage: {
    marginTop: Spacing.sm,
    color: Colors.textSecondary,
    fontSize: Typography.small,
  },
  emptyText: {
    color: Colors.textSecondary,
    textAlign: "center",
  },
});