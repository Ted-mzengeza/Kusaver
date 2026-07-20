import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import IncomeExpenseChart from "../../components/IncomeExpenseChart";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import ExpenseBreakdownCard from "../../components/ExpenseBreakdownCard";
import GoalProgressCard from "../../components/GoalProgressCard";
import SummaryCard from "../../components/SummaryCard";
import TransactionCard from "../../components/TransactionCard";

import {
  Expense,
  getExpenses,
  getGoals,
  getIncome,
  Goal,
  Income,
} from "../../services/storage";

import {
  calculateExpensesByCategory,
  calculateFinancialHealth,
  calculateGoalProgress,
  calculateTotalExpenses,
  calculateTotalIncome,
  ExpenseCategoryTotal,
  FinancialHealthResult,
} from "../../utils/finance";

import Colors from "../../theme/colors";
import Radius from "../../theme/radius";
import Shadows from "../../theme/shadows";
import Spacing from "../../theme/spacing";
import Typography from "../../theme/typography";

type RecentTransaction = {
  id: string;
  title: string;
  amount: number;
  date: string;
  type: "income" | "expense";
  subtitle?: string;
};

export default function DashboardScreen() {
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [goalProgress, setGoalProgress] = useState(0);
  const [featuredGoal, setFeaturedGoal] = useState<Goal | null>(null);

  const [expenseBreakdown, setExpenseBreakdown] = useState<
    ExpenseCategoryTotal[]
  >([]);

  const [financialHealth, setFinancialHealth] =
    useState<FinancialHealthResult>({
      score: 0,
      rating: "High Risk",
      savingsRateScore: 0,
      spendingScore: 0,
      goalScore: 0,
      balanceScore: 0,
    });

  const [recentTransactions, setRecentTransactions] = useState<
    RecentTransaction[]
  >([]);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  async function loadDashboardData() {
    try {
      const income = await getIncome();
      const expenses = await getExpenses();
      const goals = await getGoals();

      const incomeTotal = calculateTotalIncome(income);
      const expenseTotal = calculateTotalExpenses(expenses);
      const progress = calculateGoalProgress(goals);

      const health = calculateFinancialHealth(
        income,
        expenses,
        goals
      );

      const breakdown = calculateExpensesByCategory(expenses);

      const selectedGoal =
        goals
          .filter((goal) => goal.targetAmount > 0)
          .sort((first, second) => {
            const firstProgress =
              first.currentAmount / first.targetAmount;

            const secondProgress =
              second.currentAmount / second.targetAmount;

            return secondProgress - firstProgress;
          })[0] ?? null;

      const incomeTransactions: RecentTransaction[] = income.map(
        (item: Income) => ({
          id: `income-${item.id}`,
          title: item.source,
          amount: item.amount,
          date: item.date,
          type: "income",
        })
      );

      const expenseTransactions: RecentTransaction[] = expenses.map(
        (item: Expense) => ({
          id: `expense-${item.id}`,
          title: item.category,
          subtitle: item.note || undefined,
          amount: item.amount,
          date: item.date,
          type: "expense",
        })
      );

      const combinedTransactions = [
        ...incomeTransactions,
        ...expenseTransactions,
      ]
        .sort(
          (first, second) =>
            new Date(second.date).getTime() -
            new Date(first.date).getTime()
        )
        .slice(0, 5);

      setTotalIncome(incomeTotal);
      setTotalExpenses(expenseTotal);
      setGoalProgress(progress);
      setFinancialHealth(health);
      setFeaturedGoal(selectedGoal);
      setExpenseBreakdown(breakdown);
      setRecentTransactions(combinedTransactions);
    } catch (error) {
      console.log("Dashboard loading error:", error);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const balance = totalIncome - totalExpenses;

  const savingsRate =
    totalIncome > 0
      ? Math.max(
          ((totalIncome - totalExpenses) / totalIncome) * 100,
          0
        )
      : 0;

  function getInsight() {
    if (totalIncome === 0) {
      return "Add income and expenses so KuSaver can begin analysing your finances.";
    }

    if (totalExpenses > totalIncome) {
      return "Warning: your expenses are higher than your income. Review non-essential spending immediately.";
    }

    if (savingsRate < 10) {
      return "Your savings rate is low. Look for flexible expenses you can reduce this month.";
    }

    if (savingsRate < 20) {
      return "You are saving money, but there is room to improve. Aim for 20% when possible.";
    }

    return "Your savings rate looks healthy. Keep working toward your financial goals.";
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.greeting}>Hello, Ted 👋</Text>

      <Text style={styles.subtitle}>
        Here is your KuSaver financial overview.
      </Text>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>

        <Text
          style={[
            styles.balance,
            balance < 0 && styles.negativeBalance,
          ]}
        >
          MWK {balance.toLocaleString()}
        </Text>

        <Text style={styles.balanceNote}>
          Savings rate: {savingsRate.toFixed(0)}%
        </Text>
      </View>

      <View style={styles.healthCard}>
        <View>
          <Text style={styles.healthLabel}>
            Financial Health
          </Text>

          <Text style={styles.healthRating}>
            {financialHealth.rating}
          </Text>
        </View>

        <View style={styles.scoreCircle}>
          <Text style={styles.score}>
            {financialHealth.score}
          </Text>

          <Text style={styles.scoreTotal}>/100</Text>
        </View>
      </View>

      <View style={styles.row}>
        <SummaryCard
          label="Income"
          value={`MWK ${totalIncome.toLocaleString()}`}
        />

        <SummaryCard
          label="Expenses"
          value={`MWK ${totalExpenses.toLocaleString()}`}
        />
      </View>

      <View style={styles.row}>
        <SummaryCard
          label="Balance"
          value={`MWK ${balance.toLocaleString()}`}
        />

        <SummaryCard
          label="Goal Progress"
          value={`${goalProgress.toFixed(0)}%`}
        />
      </View>

      {featuredGoal ? (
        <>
          <Text style={styles.sectionTitle}>Featured Goal</Text>

          <GoalProgressCard
            name={featuredGoal.name}
            current={featuredGoal.currentAmount}
            target={featuredGoal.targetAmount}
          />
        </>
      ) : null}

      <Text style={styles.sectionTitle}>
        Income vs Expenses
      </Text>

      <IncomeExpenseChart
        income={totalIncome}
        expenses={totalExpenses}
      />

      <Text style={styles.sectionTitle}>
        Expense Breakdown
      </Text>

      <ExpenseBreakdownCard categories={expenseBreakdown} />

      <View style={styles.aiCard}>
        <Text style={styles.aiTitle}>KuSaver Insight</Text>
        <Text style={styles.aiText}>{getInsight()}</Text>
      </View>

      <Text style={styles.sectionTitle}>Recent Activity</Text>

      {recentTransactions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Your newest income and expenses will appear here.
          </Text>
        </View>
      ) : (
        recentTransactions.map((transaction) => (
          <TransactionCard
            key={transaction.id}
            title={transaction.title}
            subtitle={transaction.subtitle}
            amount={transaction.amount}
            date={formatDate(transaction.date)}
            type={transaction.type}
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
  greeting: {
    fontSize: 28,
    fontWeight: Typography.bold,
    color: Colors.text,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  balanceCard: {
    backgroundColor: Colors.darkCard,
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  balanceLabel: {
    color: Colors.textMuted,
    fontSize: Typography.caption,
  },
  balance: {
    color: Colors.card,
    fontSize: 34,
    fontWeight: Typography.bold,
    marginTop: Spacing.sm,
  },
  negativeBalance: {
    color: Colors.danger,
  },
  balanceNote: {
    color: Colors.primary,
    fontWeight: Typography.semiBold,
    marginTop: Spacing.sm,
  },
  healthCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    ...Shadows.card,
  },
  healthLabel: {
    color: Colors.textSecondary,
    fontSize: Typography.caption,
  },
  healthRating: {
    color: Colors.text,
    fontSize: Typography.heading,
    fontWeight: Typography.bold,
    marginTop: Spacing.xs,
  },
  scoreCircle: {
    width: 78,
    height: 78,
    borderRadius: Radius.round,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  score: {
    color: Colors.success,
    fontSize: 26,
    fontWeight: Typography.bold,
  },
  scoreTotal: {
    color: Colors.textSecondary,
    fontSize: Typography.small,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  aiCard: {
    backgroundColor: Colors.aiCard,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  aiTitle: {
    fontSize: 18,
    fontWeight: Typography.bold,
    color: Colors.aiText,
    marginBottom: Spacing.sm,
  },
  aiText: {
    color: Colors.aiText,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: Typography.subheading,
    fontWeight: Typography.bold,
    color: Colors.text,
    marginTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  emptyCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
  },
  emptyText: {
    color: Colors.textSecondary,
    textAlign: "center",
  },
});