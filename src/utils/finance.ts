import { Expense, Goal, Income } from "../services/storage";

export function calculateTotalIncome(income: Income[]) {
  return income.reduce((total, item) => total + item.amount, 0);
}

export function calculateTotalExpenses(expenses: Expense[]) {
  return expenses.reduce((total, item) => total + item.amount, 0);
}

export function calculateBalance(
  income: Income[],
  expenses: Expense[]
) {
  return (
    calculateTotalIncome(income) -
    calculateTotalExpenses(expenses)
  );
}

export function calculateSavingsRate(
  income: Income[],
  expenses: Expense[]
) {
  const totalIncome = calculateTotalIncome(income);

  if (totalIncome === 0) return 0;

  return Math.max(
    (calculateBalance(income, expenses) / totalIncome) * 100,
    0
  );
}

export function calculateGoalProgress(goals: Goal[]) {
  const target = goals.reduce(
    (sum, goal) => sum + goal.targetAmount,
    0
  );

  const saved = goals.reduce(
    (sum, goal) => sum + goal.currentAmount,
    0
  );

  if (target === 0) return 0;

  return Math.min((saved / target) * 100, 100);
}

export type FinancialHealthRating =
  | "Excellent"
  | "Good"
  | "Needs Improvement"
  | "High Risk";

export type FinancialHealthResult = {
  score: number;
  rating: FinancialHealthRating;
  savingsRateScore: number;
  spendingScore: number;
  goalScore: number;
  balanceScore: number;
};

export function calculateFinancialHealth(
  income: Income[],
  expenses: Expense[],
  goals: Goal[]
): FinancialHealthResult {
  const totalIncome = calculateTotalIncome(income);
  const totalExpenses = calculateTotalExpenses(expenses);
  const balance = calculateBalance(income, expenses);
  const savingsRate = calculateSavingsRate(income, expenses);
  const goalProgress = calculateGoalProgress(goals);

  if (totalIncome <= 0) {
    return {
      score: 0,
      rating: "High Risk",
      savingsRateScore: 0,
      spendingScore: 0,
      goalScore: 0,
      balanceScore: 0,
    };
  }

  // Savings rate contributes up to 35 points.
  // A savings rate of 20% or more earns the full score.
  const savingsRateScore = Math.min((savingsRate / 20) * 35, 35);

  // Spending control contributes up to 20 points.
  // Spending 70% or less of income earns the full score.
  const expenseRatio = totalExpenses / totalIncome;

  let spendingScore = 0;

  if (expenseRatio <= 0.7) {
    spendingScore = 20;
  } else if (expenseRatio < 1) {
    spendingScore = ((1 - expenseRatio) / 0.3) * 20;
  }

  // Goal progress contributes up to 25 points.
  const goalScore = Math.min((goalProgress / 100) * 25, 25);

  // A positive balance contributes 20 points.
  const balanceScore = balance > 0 ? 20 : 0;

  const score = Math.round(
    savingsRateScore +
      spendingScore +
      goalScore +
      balanceScore
  );

  let rating: FinancialHealthRating;

  if (score >= 85) {
    rating = "Excellent";
  } else if (score >= 70) {
    rating = "Good";
  } else if (score >= 50) {
    rating = "Needs Improvement";
  } else {
    rating = "High Risk";
  }

  return {
    score,
    rating,
    savingsRateScore: Math.round(savingsRateScore),
    spendingScore: Math.round(spendingScore),
    goalScore: Math.round(goalScore),
    balanceScore,
  };
}

export type ExpenseCategoryTotal = {
  category: string;
  amount: number;
  percentage: number;
};

export function calculateExpensesByCategory(
  expenses: Expense[]
): ExpenseCategoryTotal[] {
  const totals: Record<string, number> = {};

  expenses.forEach((expense) => {
    const category = expense.category.trim() || "Other";

    totals[category] = (totals[category] || 0) + expense.amount;
  });

  const totalExpenses = calculateTotalExpenses(expenses);

  return Object.entries(totals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage:
        totalExpenses > 0
          ? (amount / totalExpenses) * 100
          : 0,
    }))
    .sort((first, second) => second.amount - first.amount);
} 	