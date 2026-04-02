"use client";
import { useEffect, useState } from "react";

export default function Page() {
  const [habits, setHabits] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/habits")
      .then(res => res.json())
      .then(data => setHabits(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h1>My Habits</h1>

      {habits.map(habit => (
        <div key={habit.id}>
          {habit.name}
        </div>
      ))}
    </div>
  );
}