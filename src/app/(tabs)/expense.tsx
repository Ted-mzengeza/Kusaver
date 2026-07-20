import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";

import InputField from "../../components/InputField";
import PrimaryButton from "../../components/PrimaryButton";
import TransactionCard from "../../components/TransactionCard";

import {
  deleteExpense,
  Expense,
  getExpenses,
  saveExpense,
  updateExpense,
} from "../../services/storage";

export default function ExpenseScreen() {
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [expenseList, setExpenseList] = useState<Expense[]>([]);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  useEffect(() => {
    loadExpenses();
  }, []);

  async function loadExpenses() {
    try {
      const data = await getExpenses();

      const sortedExpenses = [...data].sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setExpenseList(sortedExpenses);
    } catch (error) {
      console.log("Load expenses error:", error);
      showMessage("Unable to load saved expenses.");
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
    setCategory("");
    setAmount("");
    setNote("");
    setEditingExpense(null);
  }

  async function handleSave() {
    const cleanCategory = category.trim();
    const cleanNote = note.trim();
    const numericAmount = Number(amount.replace(/,/g, ""));

    if (!cleanCategory || !amount.trim()) {
      showMessage("Please enter the expense category and amount.");
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      showMessage("Please enter a valid amount greater than zero.");
      return;
    }

    try {
      if (editingExpense) {
        await updateExpense({
          ...editingExpense,
          category: cleanCategory,
          amount: numericAmount,
          note: cleanNote,
        });

        showMessage("Expense updated successfully.");
      } else {
        await saveExpense({
          id: Date.now().toString(),
          category: cleanCategory,
          amount: numericAmount,
          note: cleanNote,
          date: new Date().toISOString(),
        });

        showMessage("Expense saved successfully.");
      }

      resetForm();
      await loadExpenses();
    } catch (error) {
      console.log("Save expense error:", error);

      showMessage(
        editingExpense
          ? "Something went wrong while updating the expense."
          : "Something went wrong while saving the expense."
      );
    }
  }

  function handleEdit(item: Expense) {
    setEditingExpense(item);
    setCategory(item.category);
    setAmount(item.amount.toString());
    setNote(item.note || "");
  }

  async function deleteExpenseRecord(id: string) {
    try {
      await deleteExpense(id);

      if (editingExpense?.id === id) {
        resetForm();
      }

      await loadExpenses();
      showMessage("Expense deleted successfully.");
    } catch (error) {
      console.log("Delete expense error:", error);
      showMessage("Something went wrong while deleting the expense.");
    }
  }

  function handleDelete(id: string) {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to delete this expense?"
      );

      if (confirmed) {
        void deleteExpenseRecord(id);
      }

      return;
    }

    Alert.alert(
      "Delete expense",
      "This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => void deleteExpenseRecord(id),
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
        {editingExpense ? "Edit Expense" : "Expenses"}
      </Text>

      <Text style={styles.subtitle}>
        {editingExpense
          ? "Update the selected expense record."
          : "Track where your money goes and identify unnecessary spending."}
      </Text>

      <InputField
        label="Category"
        placeholder="Example: Food"
        value={category}
        onChangeText={setCategory}
      />

      <InputField
        label="Amount"
        placeholder="Enter amount in MWK"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
      />

      <InputField
        label="Note"
        placeholder="Example: Groceries"
        value={note}
        onChangeText={setNote}
      />

      <PrimaryButton
        title={editingExpense ? "Update Expense" : "Save Expense"}
        onPress={handleSave}
        color="#EF4444"
      />

      {editingExpense ? (
        <TouchableOpacity
          style={styles.cancelButton}
          activeOpacity={0.8}
          onPress={resetForm}
        >
          <Text style={styles.cancelButtonText}>Cancel Editing</Text>
        </TouchableOpacity>
      ) : null}

      <Text style={styles.sectionTitle}>Expense History</Text>

      {expenseList.length === 0 ? (
        <Text style={styles.emptyText}>
          No expenses have been recorded yet.
        </Text>
      ) : (
        expenseList.map((item) => (
          <TransactionCard
            key={item.id}
            title={item.category}
            subtitle={item.note || undefined}
            amount={item.amount}
            date={formatDate(item.date)}
            type="expense"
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
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 120,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#0F172A",
  },
  subtitle: {
    color: "#64748B",
    marginTop: 8,
    marginBottom: 28,
    lineHeight: 21,
  },
  cancelButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  cancelButtonText: {
    color: "#64748B",
    fontSize: 15,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 32,
    marginBottom: 14,
  },
  emptyText: {
    color: "#64748B",
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    textAlign: "center",
  },
});