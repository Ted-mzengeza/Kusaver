import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { getGoals, saveGoal, updateGoals } from "../../services/storage";

type Goal = {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  date: string;
};

export default function SavingsScreen() {
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [contribution, setContribution] = useState("");
  const [selectedGoalId, setSelectedGoalId] = useState("");
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);

  useEffect(() => {
    loadGoals();
  }, []);

  async function loadGoals() {
    try {
      const data = await getGoals();

      const sortedGoals = [...data].sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setGoals(sortedGoals);
    } catch (error) {
      console.log("Load goals error:", error);
      showMessage("Unable to load your savings goals.");
    }
  }

  function showMessage(message: string) {
    if (Platform.OS === "web") {
      window.alert(message);
    } else {
      Alert.alert("KuSaver", message);
    }
  }

  function resetGoalForm() {
    setName("");
    setTargetAmount("");
    setEditingGoal(null);
  }

  async function handleSaveGoal() {
    const cleanName = name.trim();
    const numericTarget = Number(targetAmount.replace(/,/g, ""));

    if (!cleanName || !targetAmount.trim()) {
      showMessage("Please enter the goal name and target amount.");
      return;
    }

    if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
      showMessage("Please enter a valid target amount greater than zero.");
      return;
    }

    try {
      if (editingGoal) {
        if (numericTarget < editingGoal.currentAmount) {
          showMessage(
            `The target amount cannot be lower than the current savings of MWK ${editingGoal.currentAmount.toLocaleString()}.`
          );
          return;
        }

        const updatedGoals = goals.map((goal) =>
          goal.id === editingGoal.id
            ? {
                ...goal,
                name: cleanName,
                targetAmount: numericTarget,
              }
            : goal
        );

        await updateGoals(updatedGoals);
        setGoals(updatedGoals);
        showMessage("Goal updated successfully.");
      } else {
        await saveGoal({
          id: Date.now().toString(),
          name: cleanName,
          targetAmount: numericTarget,
          currentAmount: 0,
          date: new Date().toISOString(),
        });

        await loadGoals();
        showMessage("Goal saved successfully.");
      }

      resetGoalForm();
    } catch (error) {
      console.log("Save goal error:", error);

      showMessage(
        editingGoal
          ? "Something went wrong while updating the goal."
          : "Something went wrong while saving the goal."
      );
    }
  }

  function handleEditGoal(goal: Goal) {
    setEditingGoal(goal);
    setName(goal.name);
    setTargetAmount(goal.targetAmount.toString());
  }

  async function deleteGoalRecord(id: string) {
    try {
      const updatedGoals = goals.filter((goal) => goal.id !== id);

      await updateGoals(updatedGoals);
      setGoals(updatedGoals);

      if (editingGoal?.id === id) {
        resetGoalForm();
      }

      if (selectedGoalId === id) {
        setSelectedGoalId("");
        setContribution("");
      }

      showMessage("Goal deleted successfully.");
    } catch (error) {
      console.log("Delete goal error:", error);
      showMessage("Something went wrong while deleting the goal.");
    }
  }

  function handleDeleteGoal(id: string) {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        "Are you sure you want to delete this savings goal?"
      );

      if (confirmed) {
        void deleteGoalRecord(id);
      }

      return;
    }

    Alert.alert(
      "Delete savings goal",
      "This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => void deleteGoalRecord(id),
        },
      ]
    );
  }

  async function handleContribution() {
    const numericContribution = Number(contribution.replace(/,/g, ""));

    if (!selectedGoalId || !contribution.trim()) {
      showMessage("Select a goal and enter a contribution amount.");
      return;
    }

    if (
      !Number.isFinite(numericContribution) ||
      numericContribution <= 0
    ) {
      showMessage("Please enter a valid contribution greater than zero.");
      return;
    }

    const selectedGoal = goals.find(
      (goal) => goal.id === selectedGoalId
    );

    if (!selectedGoal) {
      showMessage("The selected goal could not be found.");
      return;
    }

    try {
      const updatedGoals = goals.map((goal) => {
        if (goal.id === selectedGoalId) {
          return {
            ...goal,
            currentAmount: goal.currentAmount + numericContribution,
          };
        }

        return goal;
      });

      await updateGoals(updatedGoals);
      setGoals(updatedGoals);
      setContribution("");
      setSelectedGoalId("");

      showMessage("Contribution added successfully.");
    } catch (error) {
      console.log("Contribution error:", error);
      showMessage("Something went wrong while adding the contribution.");
    }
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
        {editingGoal ? "Edit Savings Goal" : "Savings Goals"}
      </Text>

      <Text style={styles.subtitle}>
        {editingGoal
          ? "Update the selected goal's name or target amount."
          : "Create goals and track your savings progress."}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Goal name e.g. Emergency Fund"
        placeholderTextColor="#94A3B8"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Target amount in MWK"
        placeholderTextColor="#94A3B8"
        keyboardType="numeric"
        value={targetAmount}
        onChangeText={setTargetAmount}
      />

      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.8}
        onPress={handleSaveGoal}
      >
        <Text style={styles.buttonText}>
          {editingGoal ? "Update Goal" : "Save Goal"}
        </Text>
      </TouchableOpacity>

      {editingGoal ? (
        <TouchableOpacity
          style={styles.cancelButton}
          activeOpacity={0.8}
          onPress={resetGoalForm}
        >
          <Text style={styles.cancelButtonText}>Cancel Editing</Text>
        </TouchableOpacity>
      ) : null}

      <Text style={styles.sectionTitle}>Add Contribution</Text>

      {goals.length === 0 ? (
        <Text style={styles.emptyText}>
          Create a savings goal before adding contributions.
        </Text>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Contribution amount in MWK"
            placeholderTextColor="#94A3B8"
            keyboardType="numeric"
            value={contribution}
            onChangeText={setContribution}
          />

          {goals.map((goal) => (
            <TouchableOpacity
              key={goal.id}
              style={[
                styles.goalSelector,
                selectedGoalId === goal.id && styles.selectedGoal,
              ]}
              activeOpacity={0.8}
              onPress={() => setSelectedGoalId(goal.id)}
            >
              <View style={styles.goalSelectorContent}>
                <Text style={styles.goalSelectorText}>{goal.name}</Text>

                <Text style={styles.goalSelectorAmount}>
                  MWK {goal.currentAmount.toLocaleString()}
                </Text>
              </View>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={styles.contributeButton}
            activeOpacity={0.8}
            onPress={handleContribution}
          >
            <Text style={styles.buttonText}>Add Contribution</Text>
          </TouchableOpacity>
        </>
      )}

      <Text style={styles.sectionTitle}>Your Goals</Text>

      {goals.length === 0 ? (
        <Text style={styles.emptyText}>
          You have not created any savings goals yet.
        </Text>
      ) : (
        goals.map((goal) => {
          const progress =
            goal.targetAmount > 0
              ? Math.min(
                  (goal.currentAmount / goal.targetAmount) * 100,
                  100
                )
              : 0;

          const remainingAmount = Math.max(
            goal.targetAmount - goal.currentAmount,
            0
          );

          return (
            <View key={goal.id} style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <View style={styles.goalTitleContainer}>
                  <Text style={styles.goalTitle}>{goal.name}</Text>

                  <Text style={styles.goalDate}>
                    Created {formatDate(goal.date)}
                  </Text>
                </View>

                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.editButton}
                    activeOpacity={0.8}
                    onPress={() => handleEditGoal(goal)}
                  >
                    <Text style={styles.editButtonText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteButton}
                    activeOpacity={0.8}
                    onPress={() => handleDeleteGoal(goal.id)}
                  >
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.goalAmount}>
                MWK {goal.currentAmount.toLocaleString()} / MWK{" "}
                {goal.targetAmount.toLocaleString()}
              </Text>

              <View style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${progress}%` },
                  ]}
                />
              </View>

              <View style={styles.progressDetails}>
                <Text style={styles.progressText}>
                  {progress.toFixed(0)}% Complete
                </Text>

                <Text style={styles.remainingText}>
                  MWK {remainingAmount.toLocaleString()} remaining
                </Text>
              </View>

              {progress >= 100 ? (
                <View style={styles.completedBadge}>
                  <Text style={styles.completedBadgeText}>
                    Goal completed
                  </Text>
                </View>
              ) : null}
            </View>
          );
        })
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
    marginBottom: 24,
    lineHeight: 21,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    color: "#0F172A",
    fontSize: 15,
  },
  button: {
    backgroundColor: "#22C55E",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginTop: 10,
  },
  cancelButtonText: {
    color: "#64748B",
    fontWeight: "800",
    fontSize: 15,
  },
  contributeButton: {
    backgroundColor: "#0F172A",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 12,
    marginBottom: 28,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 30,
    marginBottom: 12,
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
  goalSelector: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  selectedGoal: {
    borderColor: "#22C55E",
    backgroundColor: "#DCFCE7",
  },
  goalSelectorContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  goalSelectorText: {
    flex: 1,
    fontWeight: "800",
    color: "#0F172A",
    marginRight: 12,
  },
  goalSelectorAmount: {
    color: "#16A34A",
    fontWeight: "800",
  },
  goalCard: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  goalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  goalTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  goalTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
  },
  goalDate: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 5,
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  editButton: {
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginRight: 6,
  },
  editButtonText: {
    color: "#2563EB",
    fontWeight: "800",
    fontSize: 12,
  },
  deleteButton: {
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  deleteButtonText: {
    color: "#DC2626",
    fontWeight: "800",
    fontSize: 12,
  },
  goalAmount: {
    color: "#16A34A",
    fontWeight: "800",
    marginTop: 18,
    marginBottom: 14,
  },
  progressBackground: {
    height: 12,
    backgroundColor: "#E2E8F0",
    borderRadius: 10,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#22C55E",
    borderRadius: 10,
  },
  progressDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  progressText: {
    color: "#64748B",
    fontWeight: "700",
    fontSize: 13,
  },
  remainingText: {
    color: "#64748B",
    fontWeight: "700",
    fontSize: 13,
    textAlign: "right",
  },
  completedBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    marginTop: 14,
  },
  completedBadgeText: {
    color: "#15803D",
    fontWeight: "800",
    fontSize: 12,
  },
});