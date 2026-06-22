"use client";

import { useEffect, useState } from "react";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatTime(date: Date) {
  const hours = date.getHours() % 12 || 12;
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const meridiem = date.getHours() >= 12 ? "pm" : "am";
  return `${hours}:${minutes}${meridiem}`;
}

function formatDate(date: Date) {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}, ${date.getFullYear()}`;
}

export function useLiveClock() {
  const [time, setTime] = useState("9:41am");
  const [date, setDate] = useState("12 March, 2025");

  useEffect(() => {
    function tick() {
      const now = new Date();
      setTime(formatTime(now));
      setDate(formatDate(now));
    }
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return { time, date };
}
