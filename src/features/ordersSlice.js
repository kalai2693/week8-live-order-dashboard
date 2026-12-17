
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getOrders,
  createOrder,
  updateOrder,
  deleteOrder,
} from "../services/orders";

export const fetchOrders = createAsyncThunk(
  "orders/fetchOrders",
  async (params = {}, { signal }) => {
    return await getOrders(params, signal);
  }
);

export const addOrder = createAsyncThunk(
  "orders/addOrder",
  async (order) => await createOrder(order)
);

export const editOrder = createAsyncThunk(
  "orders/editOrder",
  async ({ id, changes }) => await updateOrder(id, changes)
);

export const removeOrder = createAsyncThunk(
  "orders/removeOrder",
  async (id) => {
    await deleteOrder(id);
    return id;
  }
);

const ordersSlice = createSlice({
  name: "orders",

  initialState: {
    items: [],
    loading: false,
    error: null,
  },

  reducers: {
    clearOrdersError: (state) => {
      state.error = null;
    },

    optimisticUpdateOrder: (state, action) => {
      const { id, changes } = action.payload;

      const order = state.items.find(
        (item) => item.id === id
      );

      if (order) {
        Object.assign(order, changes);
      }
    },

    rollbackOrder: (state, action) => {
      const oldOrder = action.payload;

      const index = state.items.findIndex(
        (item) => item.id === oldOrder.id
      );

      if (index !== -1) {
        state.items[index] = oldOrder;
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload)
          ? action.payload
          : action.payload.items || [];
      })

      .addCase(fetchOrders.rejected, (state, action) => {
        if (action.meta.aborted) return;

        state.loading = false;
        state.error = action.error.message;
      })

      .addCase(addOrder.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })

      .addCase(editOrder.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          (order) => order.id === action.payload.id
        );

        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })

      .addCase(removeOrder.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (order) => order.id !== action.payload
        );
      });
  },
});

export const {
  clearOrdersError,
  optimisticUpdateOrder,
  rollbackOrder,
} = ordersSlice.actions;

export default ordersSlice.reducer;
