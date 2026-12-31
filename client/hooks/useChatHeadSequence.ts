"use client";

import { useEffect, useRef, useState } from "react";

export type ChatHeadSequenceStep =
  | { type: "wait"; ms: number }
  | { type: "hide" }
  | { type: "say"; text: string; holdMs?: number; actionLabel?: string };

export interface ChatHeadSequence {
  id: string;
  steps: ChatHeadSequenceStep[];
}

export interface ChatHeadSequenceMessage {
  text: string;
  actionLabel?: string;
}

export function useChatHeadSequence(
  sequence: ChatHeadSequence,
  armed: boolean,
  loop = false,
) {
  const [message, setMessage] = useState<ChatHeadSequenceMessage | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    if (!armed) {
      setMessage(null);
      return;
    }

    async function run() {
      do {
        for (const step of sequence.steps) {
          if (cancelled) return;
          if (step.type === "wait") {
            await sleep(step.ms);
            continue;
          }
          if (step.type === "hide") {
            setMessage(null);
            continue;
          }
          setMessage({
            text: step.text,
            actionLabel: step.actionLabel,
          });
          await sleep(step.holdMs ?? 3000);
        }
      } while (loop && !cancelled);
      if (!cancelled) setMessage(null);
    }

    void run();

    return () => {
      cancelled = true;
      for (const id of timers) window.clearTimeout(id);
    };
  }, [armed, loop, sequence]);

  return message;
}
