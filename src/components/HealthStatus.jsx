
import useFetch from "../hooks/useFetch";

function HealthStatus() {
  const { data, loading, error, refetch } = useFetch("/health");

  return (
    <section style={{ background: "white", padding: "20px", marginTop: "20px", borderRadius: "12px" }}>
      <h2>Backend Health</h2>

      {loading && <p>Checking server...</p>}

      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {data && <p>{data.message}</p>}

      <button onClick={refetch}>Check Again</button>
    </section>
  );
}

export default HealthStatus;
