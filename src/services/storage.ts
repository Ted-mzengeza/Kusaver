export type Income = {
  id: string;
  source: string;
  amount: number;
  date: string;
};

export type Expense = {
  id: string;
  category: string;
  amount: number;
  note: string;
  date: string;
};

export type Goal = {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  date: string;
};

const INCOME_KEY = "kusaver_income";
const EXPENSE_KEY = "kusaver_expenses";
const GOAL_KEY = "kusaver_goals";

export async function getIncome(): Promise<Income[]> {
  const data = localStorage.getItem(INCOME_KEY);
  return data ? JSON.parse(data) : [];
}

export async function saveIncome(income: Income) {
  const current = await getIncome();
  const updated = [income, ...current];
  localStorage.setItem(INCOME_KEY, JSON.stringify(updated));
}

export async function updateIncome(updatedIncome: Income) {
  const incomes = await getIncome();

  const updated = incomes.map((income) =>
    income.id === updatedIncome.id ? updatedIncome : income
  );

  localStorage.setItem(INCOME_KEY, JSON.stringify(updated));
}

export async function deleteIncome(id: string) {
  const incomes = await getIncome();

  const updated = incomes.filter((income) => income.id !== id);

  localStorage.setItem(INCOME_KEY, JSON.stringify(updated));
}

export async function getExpenses(): Promise<Expense[]> {
  const data = localStorage.getItem(EXPENSE_KEY);
  return data ? JSON.parse(data) : [];
}

export async function saveExpense(expense: Expense) {
  const current = await getExpenses();
  const updated = [expense, ...current];
  localStorage.setItem(EXPENSE_KEY, JSON.stringify(updated));
}

export async function getGoals(): Promise<Goal[]> {
  const data = localStorage.getItem(GOAL_KEY);
  return data ? JSON.parse(data) : [];
}

export async function saveGoal(goal: Goal) {
  const current = await getGoals();
  const updated = [goal, ...current];
  localStorage.setItem(GOAL_KEY, JSON.stringify(updated));
}

export async function updateGoals(goals: Goal[]) {
  localStorage.setItem(GOAL_KEY, JSON.stringify(goals));
}

export async function updateExpense(updatedExpense: Expense) {
  const expenses = await getExpenses();

  const updated = expenses.map((expense) =>
    expense.id === updatedExpense.id ? updatedExpense : expense
  );

  localStorage.setItem(EXPENSE_KEY, JSON.stringify(updated));
}

export async function deleteExpense(id: string) {
  const expenses = await getExpenses();

  const updated = expenses.filter((expense) => expense.id !== id);

  localStorage.setItem(EXPENSE_KEY, JSON.stringify(updated));
}