import { StyleSheet, Text, View } from "react-native";

import Colors from "../theme/colors";
import Radius from "../theme/radius";
import Shadows from "../theme/shadows";
import Spacing from "../theme/spacing";
import Typography from "../theme/typography";

type IncomeExpenseChartProps = {
  income: number;
  expenses: number;
};

export default function IncomeExpenseChart({
  income,
  expenses,
}: IncomeExpenseChartProps) {
  const maximumValue = Math.max(income, expenses, 1);

  const incomePercentage = Math.min(
    (income / maximumValue) * 100,
    100
  );

  const expensePercentage = Math.min(
    (expenses / maximumValue) * 100,
    100
  );

  return (
    <View style={styles.card}>
      <View style={styles.chartRow}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>Income</Text>

          <Text style={styles.incomeAmount}>
            MWK {income.toLocaleString()}
          </Text>
        </View>

        <View style={styles.barBackground}>
          <View
            style={[
              styles.bar,
              styles.incomeBar,
              { width: `${incomePercentage}%` },
            ]}
          />
        </View>
      </View>

      <View style={styles.chartRow}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>Expenses</Text>

          <Text style={styles.expenseAmount}>
            MWK {expenses.toLocaleString()}
          </Text>
        </View>

        <View style={styles.barBackground}>
          <View
            style={[
              styles.bar,
              styles.expenseBar,
              { width: `${expensePercentage}%` },
            ]}
          />
        </View>
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>
          Difference
        </Text>

        <Text
          style={[
            styles.summaryAmount,
            income - expenses < 0
              ? styles.negativeAmount
              : styles.positiveAmount,
          ]}
        >
          MWK {(income - expenses).toLocaleString()}
        </Text>
      </View>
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
  chartRow: {
    marginBottom: Spacing.lg,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  label: {
    color: Colors.text,
    fontSize: Typography.body,
    fontWeight: Typography.semiBold,
  },
  incomeAmount: {
    color: Colors.success,
    fontWeight: Typography.bold,
  },
  expenseAmount: {
    color: Colors.danger,
    fontWeight: Typography.bold,
  },
  barBackground: {
    height: 18,
    backgroundColor: Colors.surface,
    borderRadius: Radius.round,
    overflow: "hidden",
  },
  bar: {
    height: "100%",
    borderRadius: Radius.round,
  },
  incomeBar: {
    backgroundColor: Colors.primary,
  },
  expenseBar: {
    backgroundColor: Colors.danger,
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  summaryLabel: {
    color: Colors.textSecondary,
    fontWeight: Typography.semiBold,
  },
  summaryAmount: {
    fontWeight: Typography.bold,
  },
  positiveAmount: {
    color: Colors.success,
  },
  negativeAmount: {
    color: Colors.danger,
  },
});