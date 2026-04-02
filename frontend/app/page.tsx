"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "react-calendar/dist/Calendar.css";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

/* Calendar fix */
const Calendar = dynamic(() => import("react-calendar"), {
  ssr: false,
});

export default function Page() {
  const [mounted, setMounted] = useState(false);
  const [dark, setDark] = useState(false);

  const [habits, setHabits] = useState<any[]>([]);
  const [newHabit, setNewHabit] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editedName, setEditedName] = useState("");

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    setMounted(true);
    setSelectedDate(new Date());
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  const fetchHabits = async () => {
    if (!selectedDate) return;

    const res = await fetch(
      `http://localhost:5000/habits?date=${formatDate(selectedDate)}`,
      { headers: getHeaders() }
    );

    const data = await res.json();
    setHabits(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    if (selectedDate) fetchHabits();
  }, [selectedDate]);

  const addHabit = async () => {
    if (!newHabit) return;

    await fetch("http://localhost:5000/habits", {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ name: newHabit }),
    });

    setNewHabit("");
    fetchHabits();
  };

  const deleteHabit = async (id: number) => {
    await fetch(`http://localhost:5000/habits/${id}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    fetchHabits();
  };

  const toggleHabit = async (id: number) => {
    await fetch(`http://localhost:5000/habits/${id}/toggle`, {
      method: "PUT",
      headers: getHeaders(),
    });
    fetchHabits();
  };

  const updateHabit = async (id: number) => {
    await fetch(`http://localhost:5000/habits/${id}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify({ name: editedName }),
    });

    setEditingId(null);
    setEditedName("");
    fetchHabits();
  };

  const total = habits.length;
  const completed = habits.filter((h) => h.done).length;

  const chartData = [
    { name: "Done", value: completed },
    { name: "Remaining", value: total - completed },
  ];

  if (!mounted || !selectedDate) return null;

  const bg = dark ? "#121212" : "#fdf6ff";
  const card = dark ? "#1e1e1e" : "#ffffff";
  const text = dark ? "white" : "black";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: bg,
        color: text,
        padding: "20px",
        transition: "0.3s",
      }}
    >
      {/* 🌙 Toggle */}
      <button
        onClick={() => setDark(!dark)}
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          padding: "8px 12px",
          borderRadius: "10px",
          border: "none",
          cursor: "pointer",
        }}
      >
        {dark ? "☀️ Light" : "🌙 Dark"}
      </button>

      <h1 style={{ textAlign: "center" }}>🌸 Habit Tracker</h1>

      {/* 📊 CARD */}
      <div
        style={{
          background: card,
          padding: "20px",
          borderRadius: "15px",
          marginBottom: "20px",
          textAlign: "center",
        }}
      >
        <h3>📊 Progress</h3>
        <p>{completed} / {total} done</p>

        <PieChart width={250} height={200}>
          <Pie data={chartData} dataKey="value">
            <Cell fill="#90ee90" />
            <Cell fill="#ff7f7f" />
          </Pie>
          <Tooltip />
        </PieChart>
      </div>

      {/* 📅 Calendar */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Calendar
          locale="en-GB"
          onChange={(date: any) => setSelectedDate(date)}
          value={selectedDate}
        />
      </div>

      <h3 style={{ textAlign: "center" }}>
        {formatDate(selectedDate)}
      </h3>

      {/* ➕ Add */}
      <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
        <input
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
          placeholder="New habit..."
          style={{ padding: "8px", borderRadius: "8px" }}
        />
        <button onClick={addHabit}>Add</button>
      </div>

      {/* 📋 List */}
      {habits.map((h) => (
        <div
          key={h.id}
          style={{
            background: card,
            marginTop: "10px",
            padding: "10px",
            borderRadius: "10px",
          }}
        >
          {editingId === h.id ? (
            <>
              <input
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
              />
              <button onClick={() => updateHabit(h.id)}>Save</button>
            </>
          ) : (
            <>
              <input
                type="checkbox"
                checked={h.done}
                onChange={() => toggleHabit(h.id)}
              />
              {h.name} 🔥 {h.streak}

              <button onClick={() => {
                setEditingId(h.id);
                setEditedName(h.name);
              }}>
                ✏️
              </button>

              <button onClick={() => deleteHabit(h.id)}>❌</button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}