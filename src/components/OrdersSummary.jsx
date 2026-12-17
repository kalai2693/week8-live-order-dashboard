
import useFetch from "../hooks/useFetch";

function OrdersSummary() {
  const { data, loading, error, refetch } = useFetch("/api/orders");

  return (
    <section style={{ background: "white", padding: "20px", marginTop: "20px", borderRadius: "12px" }}>
      <h2>Orders Summary</h2>

      {loading && <p>Loading summary...</p>}

      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {data && (
        <p>Total backend orders: {data.total}</p>
      )}

      <button onClick={refetch}>Refresh Summary</button>
    </section>
  );
}

export default OrdersSummary;
