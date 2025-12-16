import styles from "./ThreadCard.module.css";

export default function ThreadCard({ thread }) {
  const progress = thread.totalSteps
    ? (thread.completedSteps / thread.totalSteps) * 100
    : 0;

  return (
    <div className={styles.card}>
      <div className={styles.name}>THREAD_{thread.name}</div>
      <div>TID: {thread.tid}</div>
      <div>
        State:{" "}
        <span
          className={`${styles.state} ${styles[thread.state.toLowerCase()]}`}
        >
          {thread.state.toUpperCase()}
        </span>
      </div>

      <div className={styles.progressBar}>
        <div
          className={styles.progressFill}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div>
        Progress: {thread.completedSteps}/{thread.totalSteps}
      </div>
    </div>
  );
}
