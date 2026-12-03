export interface Profile {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Gift {
  id: string;
  user_id: string;
  name: string;
  recipient_name: string;
  category: string;
  occasion_name: string;
  estimated_price: number;
  is_purchased: boolean;
  created_at: string;
  updated_at: string;
}

export interface Occasion {
  id: string;
  user_id: string;
  name: string;
  recipient_name: string;
  occasion_date: string;
  description: string;
  reminder_enabled: boolean;
  reminder_days_before: number;
  created_at: string;
  updated_at: string;
}

export interface GiftBudget {
  id: string;
  user_id: string;
  total_budget: number;
  created_at: string;
  updated_at: string;
}

export interface GiftInput {
  name: string;
  recipientName: string;
  category: string;
  occasionName: string;
  estimatedPrice: number;
  isPurchased: boolean;
}

export interface OccasionInput {
  name: string;
  recipientName: string;
  occasionDate: string;
  description: string;
  reminderEnabled: boolean;
  reminderDaysBefore: number;
}

export interface BudgetSummary {
  totalBudget: number;
  estimatedSpending: number;
  purchasedSpending: number;
  plannedSpending: number;
  remaining: number;
  plannedCount: number;
  purchasedCount: number;
}

export interface CategorySummary {
  category: string;
  count: number;
  total: number;
}
