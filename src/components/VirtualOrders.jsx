
import { useState } from "react";

const orders = Array.from({ length: 5000 }, (_, index) => ({
  id: index + 1,
  name: `Order ${1001 + index}`,
  status: index % 2 === 0 ? "Active" : "Completed",
}));

const ROW_HEIGHT = 45;
const VISIBLE_ROWS = 12;

function VirtualOrders() {
  const [scrollTop, setScrollTop] = useState(0);

  const startIndex = Math.floor(scrollTop / ROW_HEIGHT);
  const endIndex = Math.min(
    startIndex + VISIBLE_ROWS,
    orders.length
  );

  const visibleOrders = orders.slice(startIndex, endIndex);

  return (
    <section
      style={{
        background: "white",
        padding: "20px",
        marginTop: "20px",
        borderRadius: "12px",
      }}
    >
      <h2>Virtualized Orders</h2>
      <p>Total orders: {orders.length}</p>
      <p>Currently rendered: {visibleOrders.length}</p>

      <div
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        style={{
          height: ROW_HEIGHT * VISIBLE_ROWS,
          overflowY: "auto",
          border: "1px solid #ddd",
        }}
      >
        <div
          style={{
            height: startIndex * ROW_HEIGHT,
          }}
        />

        {visibleOrders.map((order) => (
          <div
            key={order.id}
            style={{
              height: ROW_HEIGHT,
              padding: "10px",
              borderBottom: "1px solid #eee",
            }}
          >
            {order.name} — {order.status}
          </div>
        ))}

        <div
          style={{
            height: (orders.length - endIndex) * ROW_HEIGHT,
          }}
        />
      </div>
    </section>
  );
}

export default VirtualOrders;
