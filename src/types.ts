export type Expense = {
  id: string
  title: string
  category: string
  amount: number
  date: string
}

export type Preferences = {
  name: string
  currency: string
  income: number
  familyMembers: number
  foodBudgetPerPerson: number
  needs: number
  wants: number
  savings: number
}

export type AppData = {
  preferences: Preferences
  expenses: Expense[]
}

export const categories = {
  Needs: ['House rent', 'Groceries', 'Electricity bills', 'Water bills', 'Transportation', 'Healthcare', 'Education', 'Essential household expenses'],
  Wants: ['Shopping', 'Entertainment', 'Restaurants', 'Travel', 'Personal expenses', 'Subscriptions'],
  Savings: ['Emergency fund', 'Monthly savings', 'Future education', 'Retirement savings', 'Investments', 'Debt repayment'],
} as const

export const categoryGroup = (category: string): 'Needs' | 'Wants' | 'Savings' => {
  if ((categories.Needs as readonly string[]).includes(category)) return 'Needs'
  if ((categories.Wants as readonly string[]).includes(category)) return 'Wants'
  return 'Savings'
}
