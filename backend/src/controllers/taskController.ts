import { Response } from 'express';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/auth';
import { scoreTask } from '../utils/sortTasks';

export const getTasks = async (req: AuthRequest, res: Response) => {
  const { status, priority, category } = req.query;

  const query: Record<string, unknown> = { user: req.userId };
  if (status === 'completed') query.completed = true;
  if (status === 'pending') query.completed = false;
  if (priority) query.priority = priority;
  if (category) query.category = category;

  const tasks = await Task.find(query).lean();

  // Default ordering: hybrid urgency score (priority + time-to-deadline).
  // See utils/sortTasks.ts for the algorithm.
  const sorted = tasks.sort((a, b) => scoreTask(b) - scoreTask(a));

  res.json(sorted);
};

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, scheduledAt, deadline, priority, category } = req.body;

    if (!title || !deadline) {
      return res.status(400).json({ message: 'Title and deadline are required' });
    }

    const task = await Task.create({
      user: req.userId,
      title,
      description,
      scheduledAt,
      deadline,
      priority,
      category,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Could not create task', error: (err as Error).message });
  }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId }, req.body, {
      new: true,
      runValidators: true,
    });

    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Could not update task', error: (err as Error).message });
  }
};

export const toggleComplete = async (req: AuthRequest, res: Response) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });

  task.completed = !task.completed;
  await task.save();
  res.json(task);
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json({ message: 'Task deleted' });
};
