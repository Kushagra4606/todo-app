import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { loginRequest, registerRequest } from '../api/auth';
import { saveToken, getToken, clearToken } from '../utils/storage';
import { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  bootstrapped: boolean; // true once we've finished checking AsyncStorage for a saved session
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'idle',
  bootstrapped: false,
  error: null,
};

// On app launch we check for a previously saved token so the user doesn't
// have to log in again every time they open the app.
export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async () => {
  const token = await getToken();
  return token;
});

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await loginRequest(email, password);
      await saveToken(data.token);
      return data;
    } catch (err: any) {
      return rejectWithValue(err?.response?.data?.message ?? 'Login failed');
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (
    { email, password, name }: { email: string; password: string; name?: string },
    { rejectWithValue }
  ) => {
    try {
      const data = await registerRequest(email, password, name);
      await saveToken(data.token);
      return data;
    } catch (err: any) {
      return rejectWithValue(err?.response?.data?.message ?? 'Registration failed');
    }
  }
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await clearToken();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.fulfilled, (state, action: PayloadAction<string | null>) => {
        state.token = action.payload;
        state.bootstrapped = true;
      })
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(logout.fulfilled, (state) => {
        state.token = null;
        state.user = null;
      });
  },
});

export default authSlice.reducer;
