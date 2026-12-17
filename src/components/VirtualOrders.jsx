
import { useMemo, useState } from "react";

const orders = Array.from({ length: 5000 }, (_, index) => ({
  id: index + 1,
  name: `Order ${1001 + index}`,
  status: index % 2 === 0 ? "Active" : "Completed",
}));

const ROW_HEIGHT = 45;
const VISIBLE_ROWS = 12;

function VirtualOrders() {
  const [scrollTop, setScrollTop] = useState(0);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("id-asc");

  const filteredOrders = useMemo(() => {
    let result = orders.filter((order) =>
      order.name.toLowerCase().includes(search.toLowerCase())
    );

    if (sortBy === "name-asc") {
      result = [...result].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true })
      );
    } else if (sortBy === "name-desc") {
      result = [...result].sort((a, b) =>
        b.name.localeCompare(a.name, undefined, { numeric: true })
      );
    } else if (sortBy === "status") {
      result = [...result].sort((a, b) =>
        a.status.localeCompare(b.status)
      );
    }

    return result;
  }, [search, sortBy]);

  const startIndex = Math.min(
    Math.floor(scrollTop / ROW_HEIGHT),
    Math.max(0, filteredOrders.length - 1)
  );

  const endIndex = Math.min(
    startIndex + VISIBLE_ROWS,
    filteredOrders.length
  );

  const visibleOrders = filteredOrders.slice(startIndex, endIndex);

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

      <input
        type="text"
        value={search}
        placeholder="Search orders..."
        onChange={(event) => {
          setSearch(event.target.value);
          setScrollTop(0);
        }}
      />

      <select
        value={sortBy}
        onChange={(event) => {
          setSortBy(event.target.value);
          setScrollTop(0);
        }}
      >
        <option value="id-asc">Default order</option>
        <option value="name-asc">Name A to Z</option>
        <option value="name-desc">Name Z to A</option>
        <option value="status">Sort by status</option>
      </select>

      <p>Total orders: {filteredOrders.length}</p>
      <p>Currently rendered: {visibleOrders.length}</p>

      <div
        onScroll={(event) =>
          setScrollTop(event.currentTarget.scrollTop)
        }
        style={{
          height: ROW_HEIGHT * VISIBLE_ROWS,
          overflowY: "auto",
          border: "1px solid #ddd",
        }}
      >
        <div style={{ height: startIndex * ROW_HEIGHT }} />

        {visibleOrders.map((order) => (
          <div
            key={order.id}
            style={{
              height: ROW_HEIGHT,
              padding: "10px",
              borderBottom: "1px solid #eee",
              boxSizing: "border-box",
            }}
          >
            {order.name} — {order.status}
          </div>
        ))}

        <div
          style={{
            height:
              (filteredOrders.length - endIndex) * ROW_HEIGHT,
          }}
        />
      </div>
    </section>
  );
}

export default VirtualOrders;
