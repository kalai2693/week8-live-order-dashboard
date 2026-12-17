
import { useEffect, useState } from "react";

function LiveOrders() {
  const [updates, setUpdates] = useState([]);
  const [connection, setConnection] = useState("Connecting...");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let eventSource;
    let retryTimer;
    let isMounted = true;

    function connect() {
      const token = sessionStorage.getItem("accessToken");

      if (!token) {
        setConnection("Please log in");
        return;
      }

      setConnection("Connecting...");

      // EventSource cannot set Authorization headers.
      // Use fetch streaming to send the JWT securely in the header.
      const controller = new AbortController();

      async function startStream() {
        try {
          const response = await fetch("http://localhost:5000/api/events", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`Connection failed: ${response.status}`);
          }

          if (!response.body) {
            throw new Error("Streaming is not supported");
          }

          setConnection("Connected");
          setRetryCount(0);

          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";

          while (isMounted) {
            const { value, done } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            const messages = buffer.split("\n\n");
            buffer = messages.pop() || "";

            for (const message of messages) {
              if (!message.trim() || message.startsWith(":")) continue;

              const eventLine = message
                .split("\n")
                .find((line) => line.startsWith("event:"));

              const dataLine = message
                .split("\n")
                .find((line) => line.startsWith("data:"));

              if (!dataLine) continue;

              const eventName = eventLine
                ? eventLine.slice(6).trim()
                : "message";

              try {
                const data = JSON.parse(dataLine.slice(5).trim());

                if (eventName === "connected") continue;

                setUpdates((previous) => {
                  const updateKey = `${eventName}-${data.id}`;

                  if (
                    previous.some(
                      (item) => item.updateKey === updateKey
                    )
                  ) {
                    return previous;
                  }

                  return [
                    {
                      updateKey,
                      eventName,
                      data,
                      receivedAt: new Date().toLocaleTimeString(),
                    },
                    ...previous,
                  ].slice(0, 20);
                });
              } catch {
                console.error("Invalid SSE message");
              }
            }
          }

          if (isMounted && !controller.signal.aborted) {
            throw new Error("Live connection closed");
          }
        } catch (error) {
          if (error.name === "AbortError" || !isMounted) return;

          setConnection("Disconnected. Reconnecting...");

          const nextRetry = retryCount + 1;
          setRetryCount(nextRetry);

          retryTimer = setTimeout(
            connect,
            Math.min(1000 * Math.pow(2, nextRetry - 1), 10000)
          );
        }
      }

      eventSource = controller;
      startStream();
    }

    connect();

    return () => {
      isMounted = false;
      clearTimeout(retryTimer);
      eventSource?.abort();
    };
  }, [retryCount]);

  return (
    <section
      style={{
        background: "white",
        padding: "20px",
        marginTop: "20px",
        borderRadius: "12px",
      }}
    >
      <h2>Live Order Updates</h2>

      <p>
        Connection status: <strong>{connection}</strong>
      </p>

      <p>Recent updates: {updates.length}</p>

      {updates.length === 0 ? (
        <p>Waiting for order changes...</p>
      ) : (
        updates.map((update) => (
          <div
            key={update.updateKey}
            style={{
              padding: "10px",
              borderBottom: "1px solid #ddd",
            }}
          >
            <strong>{update.eventName}</strong>
            <p>{update.data.name || `Order ${update.data.id}`}</p>
            <small>{update.receivedAt}</small>
          </div>
        ))
      )}
    </section>
  );
}

export default LiveOrders;
