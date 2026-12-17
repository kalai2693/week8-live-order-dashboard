
import {
  optimisticUpdateOrder,
  rollbackOrder,
  editOrder,
} from "./ordersSlice";

export const updateOrderOptimistically = (id, changes) => {
  return async (dispatch, getState) => {
    const oldOrder = getState().orders.items.find(
      (order) => order.id === id
    );

    if (!oldOrder) {
      return;
    }

    // Update the UI immediately.
    dispatch(optimisticUpdateOrder({ id, changes }));

    try {
      // Save the change on the backend.
      await dispatch(editOrder({ id, changes })).unwrap();
    } catch (error) {
      // Restore the previous order if the API fails.
      dispatch(rollbackOrder(oldOrder));
      throw error;
    }
  };
};
