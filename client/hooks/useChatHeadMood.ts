"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { POKE_MOODS, type HeadMood } from "@/components/three/headMorphs";

const IDLE_SLEEP_MS = 28000;
const POKE_MS = 4500;
const REPLY_SMILE_MS = 2200;

export interface UseChatHeadMoodArgs {
  isOpen: boolean;
  isChatUp: boolean;
  loading: boolean;
  speaking: boolean;
  hasSendError: boolean;
  inputValue: string;
  messageCount: number;
  lastSender?: "user" | "bot";
}

export interface UseChatHeadMoodResult {
  mood: HeadMood;
  talking: boolean;
  look: "pointer" | "aside" | "front";
  bubbleKey: "asleep" | "listening" | "poke" | null;
  pokeMood: HeadMood | null;
  poke: () => void;
  wake: () => void;
}

export function useChatHeadMood({
  isOpen,
  isChatUp,
  loading,
  speaking,
  hasSendError,
  inputValue,
  messageCount,
  lastSender,
}: UseChatHeadMoodArgs): UseChatHeadMoodResult {
  const [asleep, setAsleep] = useState(false);
  const [pokeMood, setPokeMood] = useState<HeadMood | null>(null);
  const [replySmile, setReplySmile] = useState(false);
  const pokeIndex = useRef(0);
  const idleTimer = useRef<number | null>(null);
  const pokeTimer = useRef<number | null>(null);
  const smileTimer = useRef<number | null>(null);
  const prevCount = useRef(messageCount);
  const wasSpeaking = useRef(false);

  const wake = useCallback(() => {
    setAsleep(false);
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    if (!isOpen || !isChatUp) return;
    idleTimer.current = window.setTimeout(() => {
      setAsleep(true);
    }, IDLE_SLEEP_MS);
  }, [isChatUp, isOpen]);

  useEffect(() => {
    wake();
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [wake, loading, inputValue, messageCount, hasSendError]);

  useEffect(() => {
    if (!isOpen) {
      setAsleep(false);
      setPokeMood(null);
    }
  }, [isOpen]);

  useEffect(() => {
    const finishedSpeaking = wasSpeaking.current && !speaking;
    const arrivedWithoutSpeech =
      !speaking && messageCount > prevCount.current && lastSender === "bot";
    if (speaking) {
      setReplySmile(false);
      if (smileTimer.current) window.clearTimeout(smileTimer.current);
    } else if (finishedSpeaking || arrivedWithoutSpeech) {
      setReplySmile(true);
      if (smileTimer.current) window.clearTimeout(smileTimer.current);
      smileTimer.current = window.setTimeout(() => {
        setReplySmile(false);
      }, REPLY_SMILE_MS);
    }
    wasSpeaking.current = speaking;
    prevCount.current = messageCount;
  }, [lastSender, messageCount, speaking]);

  useEffect(() => {
    return () => {
      if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
      if (smileTimer.current) window.clearTimeout(smileTimer.current);
    };
  }, []);

  const poke = useCallback(() => {
    wake();
    const next = POKE_MOODS[pokeIndex.current % POKE_MOODS.length];
    pokeIndex.current += 1;
    setPokeMood(next);
    if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
    pokeTimer.current = window.setTimeout(() => {
      setPokeMood(null);
    }, POKE_MS);
  }, [wake]);

  const typing = inputValue.replace(/<\/?[^>]+(>|$)/g, "").trim().length > 0;

  let mood: HeadMood = "idle";
  if (!isChatUp) mood = "sad";
  else if (pokeMood) mood = pokeMood;
  else if (hasSendError) mood = "worried";
  else if (asleep && isOpen) mood = "asleep";
  else if (speaking) mood = "talking";
  else if (loading) mood = "listening";
  else if (typing) mood = "listening";
  else if (replySmile) mood = "smile";
  else if (isOpen && messageCount === 0) mood = "encouraging";
  else if (!isOpen) mood = "encouraging";

  const talking = mood === "talking" || mood === "laugh" || mood === "shout";
  const look =
    mood === "listening" ? "aside" : mood === "asleep" ? "front" : "pointer";

  let bubbleKey: UseChatHeadMoodResult["bubbleKey"] = null;
  if (pokeMood) bubbleKey = "poke";
  else if (mood === "asleep") bubbleKey = "asleep";
  else if (mood === "listening") bubbleKey = "listening";

  return { mood, talking, look, bubbleKey, pokeMood, poke, wake };
}
