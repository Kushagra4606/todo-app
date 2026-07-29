interface ScorableTask {
  priority: 'low' | 'medium' | 'high';
  deadline: Date | string;
  completed: boolean;
}

const PRIORITY_WEIGHT: Record<string, number> = { high: 3, medium: 2, low: 1 };

/**
 * Produces a single "urgency score" for a task by blending three signals:
 *   1. Priority         - higher priority tasks should generally surface first
 *   2. Time-to-deadline  - tasks due sooner should surface first
 *   3. Overdue status    - an overdue, incomplete task always wins
 *
 * Higher score = more urgent = should appear closer to the top of the list.
 * Completed tasks are pushed to the very bottom regardless of the above.
 *
 * This is intentionally a simple weighted formula rather than a hard
 * multi-key sort (e.g. "sort by priority, then by deadline") because a hard
 * sort would let a low-priority task due in 2 minutes get buried behind
 * every high-priority task due next month. Blending the two into one score
 * lets urgency win when it should, and priority act as a tiebreaker
 * otherwise.
 */
export const scoreTask = (task: ScorableTask): number => {
  if (task.completed) return -Infinity;

  const hoursToDeadline = (new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60);

  const isOverdue = hoursToDeadline < 0;
  const priorityWeight = PRIORITY_WEIGHT[task.priority] ?? 2;

  // Overdue tasks get a large flat bonus so they always float to the top,
  // scaled slightly by priority so an overdue "high" beats an overdue "low".
  const overdueBonus = isOverdue ? 1000 + priorityWeight * 10 : 0;

  // For tasks not yet due, urgency rises as the deadline approaches.
  // Lookahead is capped at 30 days so far-future tasks don't produce
  // unbounded negative numbers that are hard to reason about.
  const cappedHours = Math.min(hoursToDeadline, 24 * 30);
  const urgency = -cappedHours; // fewer hours left -> higher (less negative) score

  return overdueBonus + priorityWeight * 50 + urgency;
};
