
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addOrder } from "./ordersSlice";
import { updateOrderOptimistically } from "./orderActions";

function OrderManager() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const dispatch = useDispatch();

  const { items, loading } = useSelector(
    (state) => state.orders
  );

  const handleAdd = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Order name is required");
      return;
    }

    try {
      await dispatch(
        addOrder({ name: name.trim(), status: "Active" })
      ).unwrap();

      setName("");
      setError("");
    } catch {
      setError("Could not create order");
    }
  };

  const handleStatusChange = async (order) => {
    const newStatus =
      order.status === "Active" ? "Completed" : "Active";

    try {
      await dispatch(
        updateOrderOptimistically(order.id, {
          status: newStatus,
        })
      );
      setError("");
    } catch {
      setError("Update failed. Previous status restored.");
    }
  };

  return (
    <section
      style={{
        background: "white",
        padding: "20px",
        marginTop: "20px",
        borderRadius: "12px",
      }}
    >
      <h2>Order Management</h2>

      <form onSubmit={handleAdd}>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Enter new order name"
        />

        <button type="submit" disabled={loading}>
          Add Order
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {items.map((order) => (
        <div
          key={order.id}
          style={{
            padding: "10px",
            borderBottom: "1px solid #ddd",
          }}
        >
          <strong>{order.name}</strong> — {order.status}

          <button
            onClick={() => handleStatusChange(order)}
            style={{ marginLeft: "15px" }}
          >
            Change Status
          </button>
        </div>
      ))}
    </section>
  );
}

export default OrderManager;
