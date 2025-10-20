import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchGoals = createAsyncThunk('goals/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/goals');
    return data.goals || [];
  } catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to fetch goals'); }
});

export const createGoal = createAsyncThunk('goals/create', async (payload, { rejectWithValue }) => {
  try { const { data } = await api.post('/goals', payload); return data.goal; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to create goal'); }
});

export const contributeToGoal = createAsyncThunk('goals/contribute', async ({ id, amount }, { rejectWithValue }) => {
  try { const { data } = await api.put(`/goals/${id}/contribute`, { amount }); return data.goal; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to contribute'); }
});

export const updateGoalStatus = createAsyncThunk('goals/status', async ({ id, status }, { rejectWithValue }) => {
  try { const { data } = await api.put(`/goals/${id}/status`, { status }); return data.goal; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to update status'); }
});

export const deleteGoal = createAsyncThunk('goals/delete', async (id, { rejectWithValue }) => {
  try { await api.delete(`/goals/${id}`); return id; }
  catch (err) { return rejectWithValue(err.response?.data?.message || 'Failed to delete goal'); }
});

const slice = createSlice({
  name: 'goals',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGoals.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(fetchGoals.fulfilled, (s,a) => { s.status='succeeded'; s.items=a.payload; })
      .addCase(fetchGoals.rejected, (s,a) => { s.status='failed'; s.error=a.payload; })
      .addCase(createGoal.fulfilled, (s,a) => { s.items = [a.payload, ...s.items]; })
      .addCase(contributeToGoal.fulfilled, (s,a) => {
        s.items = s.items.map(g => g._id === a.payload._id ? a.payload : g);
      })
      .addCase(updateGoalStatus.fulfilled, (s,a) => {
        s.items = s.items.map(g => g._id === a.payload._id ? a.payload : g);
      })
      .addCase(deleteGoal.fulfilled, (s,a) => {
        s.items = s.items.filter(g => g._id !== a.payload);
      });
  }
});

export default slice.reducer;
