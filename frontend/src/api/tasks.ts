import { apiClient } from './client';
import { Task } from '../types';

export const fetchTasksRequest = () => apiClient.get<Task[]>('/tasks').then((r) => r.data);

export const createTaskRequest = (payload: Partial<Task>) =>
  apiClient.post<Task>('/tasks', payload).then((r) => r.data);

export const updateTaskRequest = (id: string, payload: Partial<Task>) =>
  apiClient.patch<Task>(`/tasks/${id}`, payload).then((r) => r.data);

export const toggleTaskRequest = (id: string) =>
  apiClient.patch<Task>(`/tasks/${id}/toggle`).then((r) => r.data);

export const deleteTaskRequest = (id: string) => apiClient.delete(`/tasks/${id}`).then((r) => r.data);
