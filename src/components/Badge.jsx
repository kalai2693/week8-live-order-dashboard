
import styles from "./Badge.module.css";

function Badge({ status = "Active" }) {
  const badgeClass =
    status === "Completed"
      ? styles.completed
      : status === "Active"
      ? styles.active
      : styles.pending;

  return (
    <span className={`${styles.badge} ${badgeClass}`}>
      {status}
    </span>
  );
}

export default Badge;
