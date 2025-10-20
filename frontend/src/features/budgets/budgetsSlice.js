import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchBudgets = createAsyncThunk('budgets/fetch', async (_, { rejectWithValue }) => {
  try {
    const [budgetRes, goalsRes] = await Promise.all([
      api.get('/budgets/budget', { params: { period: 'monthly' } }),
      api.get('/budgets/goals'),
    ]);
    return { currentBudget: budgetRes.data, goals: goalsRes.data.goals || [] };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch budgets');
  }
});

export const setMonthlyBudget = createAsyncThunk('budgets/setMonthly', async (amount, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/budgets/budget', { period: 'monthly', amount: Number(amount) });
    return data; // { budget: {...} }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to set budget');
  }
});

const budgetsSlice = createSlice({
  name: 'budgets',
  initialState: {
    currentBudget: null,
    goals: [],
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchBudgets.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentBudget = action.payload.currentBudget || null;
        state.goals = action.payload.goals || [];
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch budgets';
      })
      .addCase(setMonthlyBudget.fulfilled, (state, action) => {
        // Update current budget snapshot by refetch or local update
        state.currentBudget = action.payload;
      });
  },
});

export default budgetsSlice.reducer;
