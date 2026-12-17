
import { useState } from "react";
import Badge from "./Badge";
import styles from "./OrderTracker.module.css";

function OrderTracker() {
  const [orders, setOrders] = useState([
    { id: 1, name: "Order 1001", status: "Active" },
    { id: 2, name: "Order 1002", status: "Completed" },
    { id: 3, name: "Order 1003", status: "Active" },
  ]);

  const [orderName, setOrderName] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  const addOrder = (e) => {
    e.preventDefault();

    const name = orderName.trim();

    if (!name) {
      setError("Order name cannot be empty");
      return;
    }

    const duplicate = orders.some(
      (order) => order.name.trim().toLowerCase() === name.trim().toLowerCase()
    );

    if (duplicate) {
      setError("This order already exists");
      return;
    }

    const newOrder = {
      id: Date.now(),
      name,
      status: "Active",
    };

    setOrders((previousOrders) => [...previousOrders, newOrder]);
    setOrderName("");
    setError("");
  };

  const toggleStatus = (id) => {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === id
          ? {
              ...order,
              status:
                order.status === "Active" ? "Completed" : "Active",
            }
          : order
      )
    );
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === "active") return order.status === "Active";
    if (filter === "completed") return order.status === "Completed";
    return true;
  });

  const activeCount = orders.filter(
    (order) => order.status === "Active"
  ).length;

  const completedCount = orders.filter(
    (order) => order.status === "Completed"
  ).length;

  return (
    <section className={styles.tracker}>
      <h2>Order Triage Tracker</h2>

      <div className={styles.counts}>
        <p>Total: {orders.length}</p>
        <p>Active: {activeCount}</p>
        <p>Completed: {completedCount}</p>
      </div>

      <form onSubmit={addOrder}>
        <input
          type="text"
          value={orderName}
          onChange={(e) => setOrderName(e.target.value)}
          placeholder="Enter order name"
        />

        <button type="submit">Add Order</button>
      </form>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.filters}>
        <button onClick={() => setFilter("all")}>All</button>
        <button onClick={() => setFilter("active")}>Active</button>
        <button onClick={() => setFilter("completed")}>
          Completed
        </button>
      </div>

      {filteredOrders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        filteredOrders.map((order) => (
          <div key={order.id} className={styles.order}>
            <span>{order.name}</span>
            <Badge status={order.status} />
            <button onClick={() => toggleStatus(order.id)}>
              Change Status
            </button>
          </div>
        ))
      )}
    </section>
  );
}

export default OrderTracker;
