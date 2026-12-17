
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchOrders } from "./ordersSlice";
import useDebounce from "../hooks/useDebounce";

function OrdersPanel() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const searchInputRef = useRef(null);
  const resultsRef = useRef(null);

  const dispatch = useDispatch();

  const { items, loading, error } = useSelector(
    (state) => state.orders
  );

  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  useEffect(() => {
    const request = dispatch(
      fetchOrders({ q: debouncedSearch })
    );

    return () => {
      request.abort();
    };
  }, [dispatch, debouncedSearch]);

  useEffect(() => {
    if (!loading && !error && resultsRef.current) {
      resultsRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [items, loading, error]);

  return (
    <section
      style={{
        marginTop: "30px",
        padding: "20px",
        background: "white",
        borderRadius: "12px",
      }}
    >
      <h2>API Orders Panel</h2>

      <input
        ref={searchInputRef}
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search orders..."
        style={{ padding: "10px", marginRight: "10px" }}
      />

      <button
        onClick={() =>
          dispatch(fetchOrders({ q: debouncedSearch }))
        }
        disabled={loading}
      >
        {loading ? "Loading..." : "Load Orders from API"}
      </button>

      {loading && <p>Loading orders...</p>}

      {error && (
        <div>
          <p style={{ color: "red" }}>Error: {error}</p>
          <button
            onClick={() =>
              dispatch(fetchOrders({ q: debouncedSearch }))
            }
          >
            Retry
          </button>
        </div>
      )}

      <div ref={resultsRef}>
        {!loading && !error && items.length === 0 && (
          <p>No orders found.</p>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            <p>Orders loaded: {items.length}</p>

            {items.map((order) => (
              <div
                key={order.id}
                style={{
                  padding: "10px",
                  marginTop: "8px",
                  border: "1px solid #ddd",
                  borderRadius: "6px",
                }}
              >
                <strong>{order.name}</strong> — {order.status}
              </div>
            ))}
          </>
        )}
      </div>
    </section>
  );
}

export default OrdersPanel;
