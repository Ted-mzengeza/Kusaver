import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import Colors from "../theme/colors";
import Radius from "../theme/radius";
import Shadows from "../theme/shadows";
import Spacing from "../theme/spacing";
import Typography from "../theme/typography";

type TransactionCardProps = {
  title: string;
  amount: number;
  date?: string;
  type: "income" | "expense";
  subtitle?: string;
  onEdit?: () => void;
  onDelete?: () => void;
};

export default function TransactionCard({
  title,
  amount,
  date,
  type,
  subtitle,
  onEdit,
  onDelete,
}: TransactionCardProps) {
  const isIncome = type === "income";

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.iconAndDetails}>
          <View
            style={[
              styles.iconContainer,
              isIncome ? styles.incomeIcon : styles.expenseIcon,
            ]}
          >
            <Ionicons
              name={isIncome ? "arrow-down" : "arrow-up"}
              size={20}
              color={isIncome ? Colors.success : Colors.danger}
            />
          </View>

          <View style={styles.details}>
            <Text style={styles.title}>{title}</Text>

            {subtitle ? (
              <Text style={styles.subtitle}>{subtitle}</Text>
            ) : null}

            {date ? <Text style={styles.date}>{date}</Text> : null}
          </View>
        </View>

        <Text
          style={[
            styles.amount,
            isIncome ? styles.incomeAmount : styles.expenseAmount,
          ]}
        >
          {isIncome ? "+" : "-"} MWK {amount.toLocaleString()}
        </Text>
      </View>

      {(onEdit || onDelete) && (
        <View style={styles.actions}>
          {onEdit ? (
            <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
              <Ionicons name="create-outline" size={18} color={Colors.info} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          ) : null}

          {onDelete ? (
            <TouchableOpacity style={styles.actionButton} onPress={onDelete}>
              <Ionicons name="trash-outline" size={18} color={Colors.danger} />
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  iconAndDetails: {
    flexDirection: "row",
    flex: 1,
    paddingRight: Spacing.md,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: Radius.round,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  incomeIcon: {
    backgroundColor: Colors.primaryLight,
  },
  expenseIcon: {
    backgroundColor: "#FEE2E2",
  },
  details: {
    flex: 1,
  },
  title: {
    fontSize: Typography.body,
    fontWeight: Typography.semiBold,
    color: Colors.text,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  date: {
    color: Colors.textMuted,
    fontSize: Typography.small,
    marginTop: Spacing.xs,
  },
  amount: {
    fontWeight: Typography.bold,
    textAlign: "right",
  },
  incomeAmount: {
    color: Colors.success,
  },
  expenseAmount: {
    color: Colors.danger,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.surface,
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  editText: {
    color: Colors.info,
    fontWeight: Typography.semiBold,
  },
  deleteText: {
    color: Colors.danger,
    fontWeight: Typography.semiBold,
  },
});