import { Task } from '../types';

const PRIORITY_WEIGHT: Record<Task['priority'], number> = { high: 3, medium: 2, low: 1 };

/**
 * Mirrors the backend's scoring algorithm (see backend/src/utils/sortTasks.ts)
 * so the list can be re-sorted instantly on-device (e.g. after switching a
 * filter) without waiting on a network round trip.
 *
 * Signals blended into a single score, higher score = show first:
 *  - completed tasks always sink to the bottom
 *  - overdue, incomplete tasks always float to the top
 *  - otherwise, a mix of priority weight and closeness of the deadline
 */
export const scoreTask = (task: Task): number => {
  if (task.completed) return -Infinity;

  const hoursToDeadline = (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60);
  const isOverdue = hoursToDeadline < 0;
  const priorityWeight = PRIORITY_WEIGHT[task.priority] ?? 2;

  const overdueBonus = isOverdue ? 1000 + priorityWeight * 10 : 0;
  const cappedHours = Math.min(hoursToDeadline, 24 * 30);

  return overdueBonus + priorityWeight * 50 - cappedHours;
};

export const sortTasks = (tasks: Task[]): Task[] => [...tasks].sort((a, b) => scoreTask(b) - scoreTask(a));
