import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  fetchTasksRequest,
  createTaskRequest,
  updateTaskRequest,
  toggleTaskRequest,
  deleteTaskRequest,
} from '../api/tasks';
import { Task, TaskFilter } from '../types';
import { logout } from './authSlice';

interface TasksState {
  items: Task[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  filter: TaskFilter;
}

const initialState: TasksState = {
  items: [],
  status: 'idle',
  error: null,
  filter: 'all',
};

export const fetchTasks = createAsyncThunk('tasks/fetch', async (_: void, { rejectWithValue }) => {
  try {
    return await fetchTasksRequest();
  } catch (err: any) {
    return rejectWithValue(err?.response?.data?.message ?? 'Could not load tasks');
  }
});

export const addTask = createAsyncThunk(
  'tasks/add',
  async (payload: Partial<Task>, { rejectWithValue }) => {
    try {
      return await createTaskRequest(payload);
    } catch (err: any) {
      return rejectWithValue(err?.response?.data?.message ?? 'Could not create task');
    }
  }
);

export const editTask = createAsyncThunk(
  'tasks/edit',
  async ({ id, payload }: { id: string; payload: Partial<Task> }, { rejectWithValue }) => {
    try {
      return await updateTaskRequest(id, payload);
    } catch (err: any) {
      return rejectWithValue(err?.response?.data?.message ?? 'Could not update task');
    }
  }
);

export const toggleTask = createAsyncThunk('tasks/toggle', async (id: string) => toggleTaskRequest(id));

export const removeTask = createAsyncThunk('tasks/remove', async (id: string) => {
  await deleteTaskRequest(id);
  return id;
});

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setFilter: (state, action: PayloadAction<TaskFilter>) => {
      state.filter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<Task[]>) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(addTask.fulfilled, (state, action: PayloadAction<Task>) => {
        state.items.unshift(action.payload);
      })
      .addCase(editTask.fulfilled, (state, action: PayloadAction<Task>) => {
        const idx = state.items.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(toggleTask.fulfilled, (state, action: PayloadAction<Task>) => {
        const idx = state.items.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(removeTask.fulfilled, (state, action: PayloadAction<string>) => {
        state.items = state.items.filter((t) => t._id !== action.payload);
      })
      // Clear tasks from memory on logout so the next user never sees stale data.
      .addCase(logout.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { setFilter } = tasksSlice.actions;
export default tasksSlice.reducer;
