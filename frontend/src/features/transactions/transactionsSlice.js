import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchTransactions = createAsyncThunk('transactions/fetch', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/transactions', { params });
    return data; // { items, total }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch transactions');
  }
});

export const createTransaction = createAsyncThunk('transactions/create', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/transactions', payload);
    return data.transaction; // created transaction
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create transaction');
  }
});

export const deleteTransaction = createAsyncThunk('transactions/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/transactions/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete transaction');
  }
});

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState: {
    items: [],
    total: 0,
    status: 'idle',
    error: null,
    filters: { type: 'all', category: 'all', from: null, to: null, page: 1, limit: 10 },
  },
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters(state) {
      state.filters = { type: 'all', category: 'all', from: null, to: null, page: 1, limit: 10 };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTransactions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.items || [];
        state.total = action.payload.total || 0;
      })
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch transactions';
      })
      .addCase(createTransaction.pending, (state) => {
        state.error = null;
      })
      .addCase(createTransaction.fulfilled, (state, action) => {
        // Prepend the new transaction optimistically
        state.items = [action.payload, ...state.items];
        state.total += 1;
      })
      .addCase(createTransaction.rejected, (state, action) => {
        state.error = action.payload || 'Failed to create transaction';
      })
      .addCase(deleteTransaction.fulfilled, (state, action) => {
        const id = action.payload;
        state.items = state.items.filter((t) => (t._id || t.id) !== id);
        if (state.total > 0) state.total -= 1;
      })
      .addCase(deleteTransaction.rejected, (state, action) => {
        state.error = action.payload || 'Failed to delete transaction';
      });
  },
});

export const { setFilters, clearFilters } = transactionsSlice.actions;
export default transactionsSlice.reducer;
