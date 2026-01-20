
export type Category = 'personal' | 'company';
export type Priority = 'low' | 'medium' | 'high';

export interface Todo {
  id: string;
  created_at: string;
  title: string;
  date: string; // YYYY-MM-DD
  is_completed: boolean;
  priority: Priority;
  category: Category;
  emoji?: string;
  location?: string;
  image_url?: string;
  notes?: string;
  color?: string; // Tailwind background class or hex
}

export interface DayStatus {
  hasUnfinished: boolean;
  isAllFinished: boolean;
  hasTasks: boolean;
}
