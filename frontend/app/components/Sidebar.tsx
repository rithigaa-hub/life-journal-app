import Link from "next/link";

export default function Sidebar() {
  return (
    <div
      style={{
        width: 200,
        height: "100vh",
        background: "#111",
        color: "white",
        padding: 20,
      }}
    >
      <h2>Life Journal</h2>

      <nav style={{ marginTop: 20 }}>
        <div style={{ marginBottom: 10 }}>
          <Link href="/dashboard">Dashboard</Link>
        </div>

        <div style={{ marginBottom: 10 }}>
          <Link href="/dashboard">Habits</Link>
        </div>

        <div style={{ marginBottom: 10 }}>
          <Link href="/dashboard">Calendar</Link>
        </div>
      </nav>
    </div>
  );
}