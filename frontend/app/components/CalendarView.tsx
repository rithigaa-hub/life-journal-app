"use client";

import { useState, useEffect } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

export default function CalendarView() {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState<any[]>([]);
  const [eventText, setEventText] = useState("");

  // Load saved events
  useEffect(() => {
    const savedEvents = localStorage.getItem("events");

    if (savedEvents) {
      setEvents(JSON.parse(savedEvents));
    }
  }, []);

  // Save events
  useEffect(() => {
    localStorage.setItem("events", JSON.stringify(events));
  }, [events]);

  function addEvent() {
    if (!eventText) return;

    const newEvent = {
      date: date.toDateString(),
      text: eventText,
    };

    setEvents([...events, newEvent]);
    setEventText("");
  }

  return (
    <div style={{ marginTop: 40 }}>
      <h2>Calendar & Deadlines</h2>

      <Calendar
        onChange={(value) => setDate(value as Date)}
        value={date}
      />

      <p style={{ marginTop: 10 }}>
        Selected Date: {date.toDateString()}
      </p>

      <div style={{ marginTop: 10 }}>
        <input
          placeholder="Add deadline / event"
          value={eventText}
          onChange={(e) => setEventText(e.target.value)}
          style={{ padding: 6, marginRight: 10 }}
        />

        <button onClick={addEvent} style={{ padding: 6 }}>
          Add
        </button>
      </div>

      <div style={{ marginTop: 20 }}>
        <h3>Events</h3>

        {events.map((event, index) => (
          <div key={index}>
            📅 {event.date} — {event.text}
          </div>
        ))}
      </div>
    </div>
  );
}