
import { memo, useCallback, useEffect, useMemo, useState } from "react";

const CounterDisplay = memo(function CounterDisplay({ count, onIncrement }) {
  console.log("CounterDisplay rendered");

  return (
    <div>
      <h3>Live Counter: {count}</h3>
      <button onClick={onIncrement}>Increase Counter</button>
    </div>
  );
});

function PerformanceDemo() {
  const [count, setCount] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleIncrement = useCallback(() => {
    setCount((previous) => previous + 1);
  }, []);

  const doubledCount = useMemo(() => count * 2, [count]);

  return (
    <section style={{ background: "white", padding: "20px", marginTop: "20px", borderRadius: "12px" }}>
      <h2>React Performance Demo</h2>

      <p>Live timer: {seconds} seconds</p>

      <CounterDisplay
        count={count}
        onIncrement={handleIncrement}
      />

      <p>Doubled counter value: {doubledCount}</p>
    </section>
  );
}

export default PerformanceDemo;
