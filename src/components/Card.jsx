
import styles from "./Card.module.css";

function Card({ title, value, children }) {
  return (
    <div className={styles.card}>
      <h3>{title}</h3>
      <h2>{value}</h2>
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}

export default Card;
