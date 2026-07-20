import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import InputField from "../../components/InputField";
import PrimaryButton from "../../components/PrimaryButton";
import TransactionCard from "../../components/TransactionCard";

import {
  deleteIncome,
  getIncome,
  Income,
  saveIncome,
  updateIncome,
} from "../../services/storage";

import Colors from "../../theme/colors";
import Radius from "../../theme/radius";
import Spacing from "../../theme/spacing";
import Typography from "../../theme/typography";

export default function IncomeScreen() {
  const [source, setSource] = useState("");
  const [amount, setAmount] = useState("");
  const [incomeList, setIncomeList] = useState<Income[]>([]);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);

  useEffect(() => {
    loadIncome();
  }, []);

  async function loadIncome() {
    try {
      const data = await getIncome();
      setIncomeList(data);
    } catch (error) {
      console.log("Load income error:", error);
      showMessage("Unable to load saved income.");
    }
  }

  function showMessage(message: string) {
    if (Platform.OS === "web") {
      window.alert(message);
    } else {
      Alert.alert("KuSaver", message);
    }
  }

  function resetForm() {
    setSource("");
    setAmount("");
    setEditingIncome(null);
  }

  async function handleSave() {
    const cleanSource = source.trim();
    const numericAmount = Number(amount.replace(/,/g, ""));

    if (!cleanSource || !amount.trim()) {
      showMessage("Please enter the income source and amount.");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      showMessage("Please enter a valid amount greater than zero.");
      return;
    }

    try {
      if (editingIncome) {
        await updateIncome({
          ...editingIncome,
          source: cleanSource,
          amount: numericAmount,
        });

        showMessage("Income updated successfully.");
      } else {
        await saveIncome({
          id: Date.now().toString(),
          source: cleanSource,
          amount: numericAmount,
          date: new Date().toISOString(),
        });

        showMessage("Income saved successfully.");
      }

      resetForm();
      await loadIncome();
    } catch (error) {
      console.log("Save income error:", error);
      showMessage("Something went wrong while saving income.");
    }
  }

  function handleEdit(item: Income) {
    setEditingIncome(item);
    setSource(item.source);
    setAmount(item.amount.toString());
  }

  async function deleteIncomeRecord(id: string) {
    try {
      await deleteIncome(id);

      if (editingIncome?.id === id) {
        resetForm();
      }

      await loadIncome();
      showMessage("Income deleted successfully.");
    } catch (error) {
      console.log("Delete income error:", error);
      showMessage("Something went wrong while deleting income.");
    }
  }

  function handleDelete(id: string) {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to delete this income record?"
      );

      if (confirmed) {
        deleteIncomeRecord(id);
      }

      return;
    }

    Alert.alert(
      "Delete income",
      "This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteIncomeRecord(id),
        },
      ]
    );
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>
        {editingIncome ? "Edit Income" : "Income"}
      </Text>

      <Text style={styles.subtitle}>
        {editingIncome
          ? "Update the selected income record."
          : "Record your salary and other sources of money."}
      </Text>

      <InputField
        label="Income source"
        placeholder="Example: Salary"
        value={source}
        onChangeText={setSource}
      />

      <InputField
        label="Amount"
        placeholder="Enter amount in MWK"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
      />

      <PrimaryButton
        title={editingIncome ? "Update Income" : "Save Income"}
        onPress={handleSave}
      />

      {editingIncome ? (
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={resetForm}
        >
          <Text style={styles.cancelText}>Cancel Editing</Text>
        </TouchableOpacity>
      ) : null}

      <Text style={styles.sectionTitle}>Income History</Text>

      {incomeList.length === 0 ? (
        <Text style={styles.emptyText}>
          No income has been recorded yet.
        </Text>
      ) : (
        incomeList.map((item) => (
          <TransactionCard
            key={item.id}
            title={item.source}
            amount={item.amount}
            date={formatDate(item.date)}
            type="income"
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.id)}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    paddingTop: 60,
    paddingBottom: 120,
  },
  title: {
    fontSize: Typography.title,
    fontWeight: Typography.bold,
    color: Colors.text,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
    lineHeight: 21,
  },
  cancelButton: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: "center",
    marginTop: Spacing.sm,
  },
  cancelText: {
    color: Colors.textSecondary,
    fontWeight: Typography.semiBold,
  },
  sectionTitle: {
    fontSize: Typography.subheading,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  emptyText: {
    color: Colors.textSecondary,
    backgroundColor: Colors.card,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    textAlign: "center",
  },
});