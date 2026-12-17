
import styles from "./Header.module.css";

function Header() {
  return (
    <header className={styles.header}>
      <div>
        <h1>Live Order Dashboard</h1>
        <p>Order & Incident Operations Center</p>
      </div>

      <div className={styles.status}>
        <span className={styles.dot}></span>
        System Online
      </div>
    </header>
  );
}

export default Header;
