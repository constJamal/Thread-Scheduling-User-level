"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./TerminalScheduler.module.css";
import ThreadCard from "./ThreadCard";

export default function TerminalScheduler() {
  const [threads, setThreads] = useState({});
  const [queue, setQueue] = useState([]);
  const [current, setCurrent] = useState(null);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState([
    "> SYSTEM BOOT COMPLETE",
    "> USER-LEVEL SCHEDULER v1.0 ONLINE",
  ]);
  const [name, setName] = useState("");
  const [steps, setSteps] = useState("");
  const tidCounter = useRef(0);
  const schedulerRef = useRef(null);

  const addLog = (msg) => {
    setLogs((prev) => [...prev, msg]);
  };

  const createThread = () => {
    if (!name || !steps) return;
    const tid = tidCounter.current++;
    const newThread = {
      tid,
      name: name.toUpperCase(),
      totalSteps: parseInt(steps),
      completedSteps: 0,
      state: "READY",
      generator: threadGenerator(name.toUpperCase(), parseInt(steps)),
    };

    setThreads((prev) => ({ ...prev, [tid]: newThread }));
    setQueue((prev) => [...prev, tid]);
    addLog(
      `> THREAD_${name.toUpperCase()} CREATED (TID: ${tid}, STEPS: ${steps})`
    );
    setName("");
    setSteps("");
  };

  function* threadGenerator(threadName, totalSteps) {
    for (let i = 1; i <= totalSteps; i++) {
      addLog(`  → ${threadName} EXECUTING STEP ${i}/${totalSteps}`);
      yield i;
    }
    addLog(`  ✓ ${threadName} TERMINATED`);
  }

  useEffect(() => {
    if (!running) return;

    schedulerRef.current = setInterval(() => {
      if (queue.length === 0) {
        setRunning(false);
        addLog("> ALL THREADS TERMINATED. SCHEDULER IDLE.");
        return;
      }

      const nextTid = queue[0];
      setQueue((prev) => prev.slice(1));
      setCurrent(nextTid);

      setThreads((prev) => {
        const thread = prev[nextTid];
        if (!thread) return prev;

        const gen = thread.generator;
        const { value, done } = gen.next();

        const updated = {
          ...thread,
          completedSteps: value || thread.completedSteps,
          state: done ? "DONE" : "RUNNING",
        };

        if (done) {
          addLog(`> THREAD_${thread.name} FINISHED`);
        } else {
          setTimeout(() => {
            setThreads((t) => ({
              ...t,
              [nextTid]: { ...t[nextTid], state: "READY" },
            }));
            setQueue((q) => [...q, nextTid]);
          }, 300);
        }

        return { ...prev, [nextTid]: updated };
      });

      setCurrent(null);
    }, 1000);

    return () => clearInterval(schedulerRef.current);
  }, [running, queue]);

  return (
    <div className={styles.container}>
      <div className={styles.scanlines}></div>

      <h1 className={styles.header}>USER-LEVEL THREAD SCHEDULER</h1>

      <div className={styles.controls}>
        <input
          className={styles.input}
          placeholder="THREAD NAME"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && createThread()}
        />
        <input
          className={styles.input}
          placeholder="STEPS"
          type="number"
          value={steps}
          onChange={(e) => setSteps(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && createThread()}
        />
        <button className={styles.button} onClick={createThread}>
          CREATE THREAD
        </button>
        <button className={styles.button} onClick={() => setRunning(!running)}>
          {running ? "STOP" : "START"} SCHEDULER
        </button>
      </div>

      <div className={styles.status}>
        <div>ALGORITHM: ROUND-ROBIN</div>
        <div>
          CURRENT:{" "}
          {current !== null ? `THREAD_${threads[current]?.name || ""}` : "IDLE"}
        </div>
        <div className={styles.queue}>
          READY QUEUE:{" "}
          {queue.length
            ? queue.map((t) => `THREAD_${threads[t]?.name}`).join(" → ")
            : "EMPTY"}
        </div>
      </div>

      <div className={styles.threadsGrid}>
        {Object.values(threads).map((thread) => (
          <ThreadCard key={thread.tid} thread={thread} />
        ))}
      </div>

      <div className={styles.log}>
        {logs.map((log, i) => (
          <div key={i}>{log}</div>
        ))}
      </div>
    </div>
  );
}
