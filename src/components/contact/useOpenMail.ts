"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CONTACT } from "./keyLayout";

export type ToastState = { id: number };

const HIDE_AFTER = 2400;

/** Opens the visitor's mail app with a new email to me, and shows a short toast. */
export function useOpenMail() {
  const [toast, setToast] = useState<ToastState | null>(null);
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const openMail = useCallback(() => {
    window.location.href = `mailto:${CONTACT.email}`;
    setToast({ id: Date.now() });
    setVisible(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), HIDE_AFTER);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { toast, visible, openMail };
}
