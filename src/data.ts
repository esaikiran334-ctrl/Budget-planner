import type { AppData } from './types'

const today = new Date()
const date = (day: number) => new Date(today.getFullYear(), today.getMonth(), day).toISOString().slice(0, 10)

export const initialData: AppData = {
  preferences: { name: 'Aarav', currency: 'INR', income: 52000, familyMembers: 1, foodBudgetPerPerson: 2000, needs: 50, wants: 30, savings: 20 },
  expenses: [
    { id: 'e1', title: 'Monthly rent', category: 'House rent', amount: 12000, date: date(2) },
    { id: 'e2', title: 'Weekly groceries', category: 'Groceries', amount: 3850, date: date(5) },
    { id: 'e3', title: 'Electricity bill', category: 'Electricity bills', amount: 1450, date: date(7) },
    { id: 'e4', title: 'Metro pass', category: 'Transportation', amount: 1200, date: date(9) },
    { id: 'e5', title: 'Dinner with friends', category: 'Restaurants', amount: 1650, date: date(12) },
    { id: 'e6', title: 'Pharmacy', category: 'Healthcare', amount: 780, date: date(14) },
    { id: 'e7', title: 'Music subscription', category: 'Subscriptions', amount: 199, date: date(16) },
    { id: 'e8', title: 'Weekend shopping', category: 'Shopping', amount: 2350, date: date(19) },
    { id: 'e9', title: 'Water bill', category: 'Water bills', amount: 420, date: date(21) },
  ],
}
