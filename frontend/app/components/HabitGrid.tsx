"use client";

import { useState, useEffect } from "react";

export default function HabitGrid() {

  const [habits, setHabits] = useState<any[]>([]);
  const [newHabit, setNewHabit] = useState("");

  // load habits from backend
  useEffect(() => {
    fetch("http://localhost:5000/habits")
      .then(res => res.json())
      .then(data => setHabits(data))
      .catch(err => console.error(err));
  }, []);

  // add habit
  const addHabit = async () => {
    if (!newHabit) return;

    const res = await fetch("http://localhost:5000/habits", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: newHabit }),
    });

    const data = await res.json();

    setHabits([...habits, data]);
    setNewHabit("");
  };

  return (
    <div style={{ marginTop: 20 }}>

      <h2>Habit Tracker</h2>

      <div style={{ display: "flex", gap: 10 }}>

        <input
          type="text"
          placeholder="New Habit"
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
          style={{ padding: 8 }}
        />

        <button onClick={addHabit} style={{ padding: 8 }}>
          Add Habit
        </button>

      </div>

      <div style={{ marginTop: 20 }}>
        {habits.map((habit) => (
          <div key={habit.id}>
            ✅ {habit.name}
          </div>
        ))}
      </div>

    </div>
  );
}