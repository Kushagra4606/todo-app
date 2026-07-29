export type Priority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  scheduledAt?: string;
  deadline: string;
  priority: Priority;
  category?: string;
  completed: boolean;
  createdAt: string;
}

export type TaskFilter = 'all' | 'pending' | 'completed';
