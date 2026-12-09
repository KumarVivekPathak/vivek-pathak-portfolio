"use client";

import { useSyncExternalStore } from "react";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const subscribe = (onChange: () => void) => {
  let interval: ReturnType<typeof setInterval> | undefined;
  const timeout = setTimeout(() => {
    onChange();
    interval = setInterval(onChange, 60_000);
  }, 60_000 - (Date.now() % 60_000));

  return () => {
    clearTimeout(timeout);
    if (interval) clearInterval(interval);
  };
};

const getSnapshot = () => formatter.format(new Date());
const getServerSnapshot = () => null;

const LiveClock = () => {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <time className="tabular-nums">
      {time ?? "--:--"} IST
    </time>
  );
};

export default LiveClock;
