"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
  useMemo,
} from "react";
import {
  motion,
  AnimatePresence,
  useDragControls,
  type PanInfo,
} from "framer-motion";
import {
  FaComments,
  FaTimes,
  FaPaperPlane,
  FaExclamationTriangle,
} from "react-icons/fa";
import { useLocale, useTranslations } from "next-intl";

import ChatInput from "./inputs/ChatInput";
import ChatWilsonHead from "@/components/ChatWilsonHead";
import { useChatBot } from "@/context/ChatBotProvider";
import { useChatHeadMood } from "@/hooks/useChatHeadMood";
import {
  useChatHeadSequence,
  type ChatHeadSequence,
} from "@/hooks/useChatHeadSequence";
import Message from "./Message";
import ChatMessageSkeleton from "@/components/skeletons/ChatMessageSkeleton";
import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useMobileMenuStore } from "@/stores/useMobileMenuStore";
import { useViewModeStore } from "@/stores/useViewModeStore";
import { cn } from "@/utils/cn";
import { countChatWords, wordRevealDelay } from "@/utils/revealChatWords";
import axios from "axios";

import { removeHTMLtags } from "@/utils/removeHTMLtags";

const IS_DEV = process.env.NODE_ENV === "development";

// Crossing 768px remounts the chat shell. The exiting shell unmounts after the
// new one mounts, and a plain ref would be cleared by that late unmount.
function keepConnectedRef<T extends HTMLElement>(
  ref: { current: T | null },
  node: T | null,
) {
  if (node) {
    ref.current = node;
    return;
  }
  if (ref.current && !ref.current.isConnected) ref.current = null;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

const DRAWER_EASE = [0.32, 0.72, 0, 1] as const;
const PANEL_EASE = [0.23, 1, 0.32, 1] as const;
const DRAWER_HEIGHT_RATIO = 0.82;
const DRAWER_TOP_GAP = 16;
const DISMISS_DISTANCE_RATIO = 0.25;
const DISMISS_VELOCITY = 400;
const INVITE_CONTENT_GAP = 8;
const INVITE_PAGE_SELECTOR =
  "a, button, h1, h2, h3, h4, p, span, article, img, input, textarea, select, .surface-3d-chip, .surface-3d, .surface-3d-circle";

function rectsAreClear(a: DOMRect, b: DOMRect, gap: number) {
  return (
    a.right + gap <= b.left ||
    b.right + gap <= a.left ||
    a.bottom + gap <= b.top ||
    b.bottom + gap <= a.top
  );
}

function inviteHitsPageContent(inviteBox: DOMRect) {
  const nodes = document.querySelectorAll<HTMLElement>(INVITE_PAGE_SELECTOR);
  for (const node of nodes) {
    if (
      node.closest(
        "[data-chat-invite], [data-chat-launcher], [role='dialog'], nav",
      )
    ) {
      continue;
    }
    const style = window.getComputedStyle(node);
    if (
      style.visibility === "hidden" ||
      style.display === "none" ||
      Number(style.opacity) < 0.05
    ) {
      continue;
    }
    const box = node.getBoundingClientRect();
    if (box.width < 4 || box.height < 4) continue;
    if (
      box.bottom < 0 ||
      box.top > window.innerHeight ||
      box.right < 0 ||
      box.left > window.innerWidth
    ) {
      continue;
    }
    if (!rectsAreClear(inviteBox, box, INVITE_CONTENT_GAP)) return true;
  }
  return false;
}

function predictedInviteBox(
  launcherBox: DOMRect,
  width: number,
  height: number,
  mobile: boolean,
) {
  if (mobile) {
    // Mobile invite sits in a row to the left of the launcher, bottoms aligned.
    return new DOMRect(
      launcherBox.left - 12 - width,
      launcherBox.bottom - height,
      width,
      height,
    );
  }
  // Desktop invite sits above the launcher, right edges aligned.
  // flex gap-1 (4px) plus the invite mb-2 (8px) leave a 12px stack gap.
  return new DOMRect(
    launcherBox.right - width,
    launcherBox.top - 12 - height,
    width,
    height,
  );
}

function unionDomRect(a: DOMRect, b: DOMRect) {
  const left = Math.min(a.left, b.left);
  const top = Math.min(a.top, b.top);
  const right = Math.max(a.right, b.right);
  const bottom = Math.max(a.bottom, b.bottom);
  return new DOMRect(left, top, right - left, bottom - top);
}

const PROMPT_KEYS = ["work", "stack", "available"] as const;

interface IViewportBox {
  height: number;
  /** Space the on-screen keyboard covers below the visible area. */
  bottomInset: number;
}

function getDrawerStyle(viewport: IViewportBox | null, fitContent: boolean) {
  const available = viewport ? `${viewport.height}px` : "100dvh";
  const maxHeight = `calc(${available} - ${DRAWER_TOP_GAP}px)`;
  // With the keyboard open the visible area is short, so use all of it.
  const height =
    viewport && viewport.bottomInset > 0
      ? maxHeight
      : `min(${DRAWER_HEIGHT_RATIO * 100}dvh, ${maxHeight})`;
  return {
    bottom: viewport?.bottomInset ?? 0,
    maxHeight,
    height: fitContent ? "auto" : height,
  };
}

function useDrawerViewport(enabled: boolean) {
  const [viewport, setViewport] = useState<IViewportBox | null>(null);

  useEffect(() => {
    const visual = window.visualViewport;
    if (!enabled || !visual) return;

    const update = () => {
      const inset = window.innerHeight - visual.height - visual.offsetTop;
      setViewport({
        height: visual.height,
        bottomInset: inset > 80 ? Math.round(inset) : 0,
      });
    };
    update();
    visual.addEventListener("resize", update);
    visual.addEventListener("scroll", update);
    return () => {
      visual.removeEventListener("resize", update);
      visual.removeEventListener("scroll", update);
      setViewport(null);
    };
  }, [enabled]);

  return viewport;
}

export interface ChatBubbleProps {
  isMobileOrTablet?: boolean;
}

function ChatBubble({ isMobileOrTablet = false }: ChatBubbleProps) {
  const t = useTranslations("chat");
  const locale = useLocale();
  const pathname = usePathname();
  const { messages, addMessage, isOpen, toggleChat, isChatUp } = useChatBot();
  const menuOpen = useMobileMenuStore((state) => state.isOpen);
  const is3D = useViewModeStore((state) => state.is3D);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [talkBeat, setTalkBeat] = useState(0);
  const [hasSendError, setHasSendError] = useState(false);
  const [failedText, setFailedText] = useState<string | null>(null);
  const messagesListRef = useRef<HTMLDivElement>(null);
  const retryButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLButtonElement>(null);
  const inviteBubbleRef = useRef<HTMLDivElement>(null);
  const launcherWrapRef = useRef<HTMLDivElement>(null);
  const inviteSizeRef = useRef({ width: 196, height: 78 });
  const [isMobile, setIsMobile] = useState(false);
  const [inviteClick, setInviteClick] = useState(false);
  const [inviteBubbleOpen, setInviteBubbleOpen] = useState(true);
  const [inviteLayoutClear, setInviteLayoutClear] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const dragControls = useDragControls();
  const isDrawerOpen = isOpen && isMobile;
  const viewport = useDrawerViewport(isDrawerOpen);
  const hideOnHome3D = pathname === "/" && is3D && !isMobileOrTablet;
  const lastMessage = messages[messages.length - 1];
  const head = useChatHeadMood({
    isOpen,
    isChatUp: Boolean(isChatUp),
    loading,
    speaking,
    hasSendError,
    inputValue,
    messageCount: messages.length,
    lastSender:
      lastMessage?.sender === "bot" || lastMessage?.sender === "user"
        ? lastMessage.sender
        : undefined,
  });
  const pokeBubble =
    head.bubbleKey === "poke" && head.pokeMood
      ? t(`poke.${head.pokeMood}`)
      : null;
  const headBubble =
    pokeBubble ??
    (head.bubbleKey === "asleep"
      ? t("asleepBubble")
      : head.bubbleKey === "listening"
        ? t("listeningBubble")
        : null);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [isDrawerOpen]);

  const checkMobile = useCallback(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  useEffect(() => {
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, [checkMobile]);

  const inviteArmed = !isOpen && Boolean(isChatUp) && !hideOnHome3D;
  const inviteHi = t("inviteHi");
  const inviteChat = t("inviteChat");
  const inviteAction = t("inviteAction");
  const inviteSequence = useMemo<ChatHeadSequence>(
    () => ({
      id: "chat-invite",
      steps: [
        { type: "wait", ms: 900 },
        { type: "say", text: inviteHi, holdMs: 2800 },
        {
          type: "say",
          text: inviteChat,
          holdMs: 4600,
          actionLabel: inviteAction,
        },
        { type: "hide" },
        { type: "wait", ms: 8000 },
      ],
    }),
    [inviteAction, inviteChat, inviteHi],
  );
  const inviteMessage = useChatHeadSequence(inviteSequence, inviteArmed, true);
  const showInviteBubble = Boolean(inviteMessage) && inviteBubbleOpen;
  const inviteConcealed = showInviteBubble && !inviteLayoutClear;

  useEffect(() => {
    setInviteBubbleOpen(true);
  }, [inviteMessage]);

  useLayoutEffect(() => {
    if (isOpen || !inviteMessage || !inviteBubbleOpen) {
      setInviteLayoutClear(true);
      return;
    }

    const measure = () => {
      const inviteNode = inviteBubbleRef.current;
      const launcherNode = launcherWrapRef.current;
      if (!launcherNode) return;

      const launcherBox = launcherNode.getBoundingClientRect();
      const width = inviteNode?.offsetWidth || inviteSizeRef.current.width;
      const height = inviteNode?.offsetHeight || inviteSizeRef.current.height;
      if (inviteNode && width >= 4 && height >= 4) {
        inviteSizeRef.current = { width, height };
      }

      // Prefer the painted box, and union it with the layout prediction so a
      // mid-animation transform cannot hide a real overlap.
      const predicted = predictedInviteBox(
        launcherBox,
        width,
        height,
        isMobile,
      );
      const painted = inviteNode?.getBoundingClientRect();
      const inviteBox =
        painted && painted.width >= 4 && painted.height >= 4
          ? unionDomRect(painted, predicted)
          : predicted;
      if (inviteBox.width < 4 || inviteBox.height < 4) return;
      const clear = !inviteHitsPageContent(inviteBox);
      setInviteLayoutClear((current) => (current === clear ? current : clear));
    };

    measure();
    const frame = window.requestAnimationFrame(measure);
    const settle = window.setTimeout(measure, 360);
    const afterFade = window.setTimeout(measure, 900);
    const afterReveal = window.setTimeout(measure, 1600);
    let mutationFrame = 0;
    const observer = new MutationObserver(() => {
      if (mutationFrame) return;
      mutationFrame = window.requestAnimationFrame(() => {
        mutationFrame = 0;
        measure();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("scroll", measure);
    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(mutationFrame);
      window.clearTimeout(settle);
      window.clearTimeout(afterFade);
      window.clearTimeout(afterReveal);
      observer.disconnect();
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("scroll", measure);
    };
  }, [inviteBubbleOpen, inviteMessage, isMobile, isOpen]);

  useEffect(() => {
    if (!isMobile || !inviteMessage || inviteMessage.actionLabel) return;
    const id = window.setTimeout(() => setInviteBubbleOpen(false), 3200);
    return () => window.clearTimeout(id);
  }, [inviteMessage, isMobile]);

  useEffect(() => {
    if (!inviteArmed || prefersReducedMotion || !inviteMessage) {
      setInviteClick(false);
      return;
    }

    setInviteClick(true);
    const release = window.setTimeout(() => setInviteClick(false), 620);
    return () => window.clearTimeout(release);
  }, [inviteArmed, inviteMessage, prefersReducedMotion]);

  const speakTimerRef = useRef<number | null>(null);

  const stopSpeaking = useCallback(() => {
    if (speakTimerRef.current) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    setSpeaking(false);
  }, []);

  const startSpeaking = useCallback(
    (reply: string) => {
      stopSpeaking();
      if (prefersReducedMotion || countChatWords(reply) === 0) return;
      setSpeaking(true);
      let duration = 0;
      const words = countChatWords(reply);
      for (let index = 0; index < words; index += 1) {
        duration += wordRevealDelay(reply, index);
      }
      speakTimerRef.current = window.setTimeout(
        () => {
          speakTimerRef.current = null;
          setSpeaking(false);
        },
        Math.min(duration, 800),
      );
    },
    [prefersReducedMotion, stopSpeaking],
  );

  useEffect(() => {
    if (!speaking || prefersReducedMotion) return;
    const id = window.setInterval(() => {
      setTalkBeat((beat) => beat + 1);
    }, 68);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, speaking]);

  useEffect(() => {
    if (!isOpen) stopSpeaking();
  }, [isOpen, stopSpeaking]);

  useEffect(() => {
    return () => {
      if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
    };
  }, []);

  const scrollThread = useCallback(
    (behavior: ScrollBehavior) => {
      const list = messagesListRef.current;
      if (!list) return;

      // The alert and Try again sit at the end of the thread. scrollHeight is
      // layout size, so this stays correct while the panel is still scaled open.
      if (hasSendError) {
        list.scrollTo({ top: list.scrollHeight, behavior });
        return;
      }

      if (messages.length === 0) {
        list.scrollTo({ top: 0, behavior });
        return;
      }

      const items = list.querySelectorAll<HTMLElement>("[data-chat-message]");
      const last = items[items.length - 1];
      const lastIsLongBot =
        last?.dataset.chatMessage === "bot" &&
        last.offsetHeight > list.clientHeight - 16;

      if (lastIsLongBot && last) {
        const top =
          last.getBoundingClientRect().top -
          list.getBoundingClientRect().top +
          list.scrollTop -
          8;
        list.scrollTo({ top: Math.max(0, top), behavior });
        return;
      }

      list.scrollTo({ top: list.scrollHeight, behavior });
    },
    [hasSendError, messages.length],
  );

  useEffect(() => {
    if (!isOpen) return;

    const behavior = prefersReducedMotion ? "instant" : "smooth";
    scrollThread(behavior);

    // Desktop opens with scale 0.96 and the drawer slides up. Rect math taken
    // during that transform lands short, so measure again once it has settled.
    const delay = prefersReducedMotion ? 32 : isMobile ? 360 : 260;
    const timer = window.setTimeout(() => {
      scrollThread(hasSendError || prefersReducedMotion ? "instant" : "smooth");
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    messages,
    isOpen,
    loading,
    hasSendError,
    prefersReducedMotion,
    isMobile,
    scrollThread,
  ]);

  const closeChat = useCallback(() => {
    toggleChat();
    window.requestAnimationFrame(() =>
      bubbleRef.current?.focus({ preventScroll: true }),
    );
  }, [toggleChat]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const height = panelRef.current?.offsetHeight ?? window.innerHeight;
    const isFlick = info.velocity.y > DISMISS_VELOCITY && info.offset.y > 10;
    if (isFlick || info.offset.y > height * DISMISS_DISTANCE_RATIO) {
      closeChat();
    }
  };

  const chatUnavailable = !isChatUp;

  useEffect(() => {
    if (!isOpen || loading || chatUnavailable) return;

    const focusReadyControl = () => {
      if (hasSendError) {
        const list = messagesListRef.current;
        const retry = retryButtonRef.current;
        if (list)
          list.scrollTo({ top: list.scrollHeight, behavior: "instant" });
        if (!list || !retry) return;
        const listBox = list.getBoundingClientRect();
        const retryBox = retry.getBoundingClientRect();
        const retryVisible =
          retryBox.top >= listBox.top - 1 &&
          retryBox.bottom <= listBox.bottom + 1;
        if (retryVisible) retry.focus({ preventScroll: true });
        return;
      }
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      if (isMobile && coarse) {
        panelRef.current?.focus({ preventScroll: true });
        return;
      }
      panelRef.current
        ?.querySelector<HTMLElement>("[contenteditable='true']")
        ?.focus({ preventScroll: true });
    };

    // Wait until the open animation has finished so Try again is on screen
    // before it receives focus.
    const delay =
      hasSendError && !prefersReducedMotion ? (isMobile ? 360 : 260) : 0;
    const timer = window.setTimeout(() => {
      window.requestAnimationFrame(focusReadyControl);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    isOpen,
    loading,
    chatUnavailable,
    isMobile,
    hasSendError,
    prefersReducedMotion,
  ]);

  useEffect(() => {
    if (!isOpen) return;

    const panel = panelRef.current;
    if (!panel) return;

    const getFocusable = () =>
      [...panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
        (el) => el.tabIndex !== -1 && el.getClientRects().length > 0,
      );

    // The editor mounts a tick after the panel, and the panel content swaps
    // when the health check fails, so focus is placed whenever it is ready.
    // On touch screens, focusing the editor would open the keyboard at once.
    const focusPanel =
      isMobile && window.matchMedia("(pointer: coarse)").matches;

    const placeFocus = () => {
      const editor = panel.querySelector<HTMLElement>(
        "[contenteditable='true']",
      );
      const active = document.activeElement;
      const inside = active !== null && panel.contains(active);
      if (focusPanel) {
        if (!inside) panel.focus({ preventScroll: true });
      } else if (editor && !inside) editor.focus({ preventScroll: true });
      else if (chatUnavailable && !inside) {
        getFocusable()[0]?.focus({ preventScroll: true });
      }
    };

    const frame = window.requestAnimationFrame(placeFocus);
    const observer = new MutationObserver(placeFocus);
    observer.observe(panel, { childList: true, subtree: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeChat();
        return;
      }

      const scrollKeys = [
        "ArrowUp",
        "ArrowDown",
        "PageUp",
        "PageDown",
        "Home",
        "End",
      ];
      if (scrollKeys.includes(event.key)) {
        const target = event.target as HTMLElement | null;
        const list = messagesListRef.current;
        if (
          !list ||
          !target ||
          !panel.contains(target) ||
          target.closest("[contenteditable='true']")
        ) {
          return;
        }
        event.preventDefault();
        const line = 40;
        const page = Math.max(line, list.clientHeight - 24);
        if (event.key === "ArrowDown") list.scrollTop += line;
        else if (event.key === "ArrowUp") list.scrollTop -= line;
        else if (event.key === "PageDown") list.scrollTop += page;
        else if (event.key === "PageUp") list.scrollTop -= page;
        else if (event.key === "Home") list.scrollTop = 0;
        else list.scrollTop = list.scrollHeight;
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = getFocusable();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!active || !focusable.includes(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isOpen, isMobile, closeChat, chatUnavailable]);

  const sendText = async (raw: string, options?: { retry?: boolean }) => {
    const cleanInput = raw.replace(/<\/?[^>]+(>|$)/g, "").trim();
    if (!cleanInput || loading) return;
    stopSpeaking();

    if (!options?.retry) {
      addMessage(cleanInput, "user");
      setInputValue("");
    }
    setLoading(true);
    setHasSendError(false);
    try {
      const res = await axios.post("/api/chat", {
        text: cleanInput,
        locale: locale === "es" ? "es" : "en",
      });
      if (res.data && res.data.res) {
        addMessage(res.data.res, "bot");
        setFailedText(null);
      } else {
        addMessage(t("technicalIssue"), "bot");
        setFailedText(null);
      }
      const reply = res.data?.res || t("technicalIssue");
      startSpeaking(reply);
    } catch {
      setHasSendError(true);
      setFailedText(cleanInput);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    await sendText(inputValue);
  };

  const handleRetry = async () => {
    if (!failedText) return;
    await sendText(failedText, { retry: true });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (menuOpen || hideOnHome3D) return null;

  const canSend = Boolean(removeHTMLtags(inputValue).trim()) && !loading;

  return (
    <div
      className={cn(
        "fixed right-4 bottom-4 z-50 flex flex-col items-end pb-[env(safe-area-inset-bottom)] md:right-6 md:bottom-6",
        isMobile && "z-[60]",
      )}
    >
      <AnimatePresence>
        {isOpen && isMobile && (
          <motion.div
            key="chat-backdrop"
            aria-hidden
            data-chat-backdrop
            data-lenis-prevent
            onClick={closeChat}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-40 touch-none bg-black/50"
          />
        )}
        {isOpen && (
          <motion.div
            key={isMobile ? "chat-drawer" : "chat-panel"}
            ref={(node) => keepConnectedRef(panelRef, node)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="chat-dialog-title"
            tabIndex={-1}
            data-lenis-prevent={isMobile || undefined}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : isMobile
                  ? { y: "100%" }
                  : { opacity: 0, y: 12, scale: 0.96 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : isMobile
                  ? { y: 0 }
                  : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : isMobile
                  ? { y: "100%" }
                  : { opacity: 0, y: 8, scale: 0.98 }
            }
            transition={
              isMobile
                ? {
                    duration: prefersReducedMotion ? 0 : 0.32,
                    ease: DRAWER_EASE,
                  }
                : {
                    duration: prefersReducedMotion ? 0 : 0.22,
                    ease: PANEL_EASE,
                  }
            }
            drag={isMobile ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 1 }}
            dragMomentum={false}
            dragTransition={{ bounceStiffness: 500, bounceDamping: 40 }}
            onDragEnd={handleDragEnd}
            className={cn(
              "z-50 overflow-hidden bg-white outline-none dark:bg-primary-950",
              isMobile
                ? "surface-3d fixed inset-x-0 bottom-0 flex flex-col rounded-t-3xl"
                : "surface-3d mb-5 flex h-[min(42.5rem,calc(100dvh-8.25rem))] w-[min(24.5rem,calc(100vw-2rem))] origin-bottom-right flex-col rounded-3xl",
              chatUnavailable && "ring-1 ring-error/50",
              chatUnavailable && isMobile && "pb-[env(safe-area-inset-bottom)]",
            )}
            style={
              isMobile
                ? getDrawerStyle(viewport, chatUnavailable)
                : { transformOrigin: "bottom right" }
            }
          >
            <div
              data-chat-header
              onPointerDown={(event) => {
                head.wake();
                if (!isMobile) return;
                if ((event.target as HTMLElement).closest("button")) return;
                dragControls.start(event);
              }}
              className={cn(
                "relative flex items-center justify-between border-b border-gray-200/80 bg-white/90 dark:border-white/10 dark:bg-primary-950/90",
                isMobile
                  ? "shrink-0 touch-none rounded-t-3xl pt-6 pr-3 pb-3 pl-4 select-none"
                  : "px-4 py-3 [@media(max-height:820px)]:py-2",
              )}
            >
              {isMobile && (
                <span
                  aria-hidden
                  className="absolute top-2.5 left-1/2 h-1.5 w-10 -translate-x-1/2 rounded-full bg-gray-300 dark:bg-primary-600"
                />
              )}
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative shrink-0">
                  <Image
                    src="/Wilson.png"
                    alt=""
                    width={44}
                    height={44}
                    className="surface-3d-circle h-11 w-11 rounded-full object-cover"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-primary-950",
                      chatUnavailable ? "bg-error" : "bg-emerald-500",
                    )}
                  />
                </div>
                <div className="min-w-0">
                  <h3
                    id="chat-dialog-title"
                    className="truncate text-[15px] font-semibold tracking-tight text-gray-900 not-italic dark:text-white"
                  >
                    {t("title")}
                  </h3>
                  <p className="truncate text-xs !text-gray-600 dark:!text-primary-300">
                    {chatUnavailable
                      ? t("offline")
                      : `${t("online")} · ${t(`mood.${head.mood}`)}`}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="iconLg"
                rounded="full"
                onClick={closeChat}
                aria-label={t("closeButton")}
              >
                <FaTimes size={16} />
              </Button>
            </div>
            {!chatUnavailable && (
              <div className="flex shrink-0 flex-col items-center border-b border-gray-200/80 bg-gray-50 px-4 pt-2 pb-1 dark:border-white/10 dark:bg-primary-950 max-[767px]:pt-1">
                <div className="mb-0.5 flex h-10 w-full items-start justify-center">
                  {headBubble && (
                    <p
                      data-head-bubble
                      className="surface-3d-chip relative max-w-[16.5rem] rounded-2xl bg-white px-3 py-1.5 text-xs text-gray-700 dark:bg-primary-900 dark:text-primary-100"
                    >
                      {headBubble}
                      <span
                        aria-hidden
                        className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-gray-200 bg-white dark:border-primary-800 dark:bg-primary-900"
                      />
                    </p>
                  )}
                </div>
                <ChatWilsonHead
                  mood={head.mood}
                  talking={head.talking}
                  talkBeat={talkBeat}
                  look={head.look}
                  size="companion"
                  label={t("pokeHead")}
                  onPoke={head.poke}
                />
              </div>
            )}
            <div
              ref={(node) => keepConnectedRef(messagesListRef, node)}
              data-lenis-prevent
              tabIndex={0}
              aria-label={t("threadLabel")}
              className={cn(
                "flex min-h-0 flex-1 flex-col overflow-y-auto bg-gray-50 px-4 py-3 overscroll-contain focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus dark:bg-primary-950 [@media(max-height:820px)]:py-2",
              )}
            >
              {chatUnavailable ? (
                <div
                  role="status"
                  className="flex h-full flex-col items-center justify-center gap-3 px-4 py-10 text-center"
                >
                  <p className="text-sm font-medium text-gray-900 dark:text-primary-50">
                    {t("outOfService")}
                  </p>
                  <p className="max-w-[16rem] text-sm text-gray-600 dark:text-primary-300">
                    {t("outOfServiceHint")}
                  </p>
                  <Button asChild variant="accent" size="xl" rounded="pill">
                    <Link href="/contact" onClick={toggleChat}>
                      {t("contactInstead")}
                    </Link>
                  </Button>
                </div>
              ) : messages.length === 0 ? (
                <div
                  className={cn(
                    "flex min-h-full flex-col px-2 text-center",
                    isMobile
                      ? "justify-between pt-1 pb-1"
                      : "items-center justify-start py-2 [@media(max-height:820px)]:py-1",
                  )}
                >
                  <div
                    className={cn(
                      "flex flex-col items-center",
                      isMobile && "flex-1 justify-center",
                    )}
                  >
                    <div className="relative mb-2 flex flex-col items-center [@media(max-height:820px)]:mb-1">
                      <div className="surface-3d-chip relative mb-2 max-w-[16.5rem] rounded-2xl bg-white px-3 py-2 text-left dark:bg-primary-900 max-[767px]:py-1.5">
                        <p className="text-sm font-semibold !text-gray-900 dark:!text-white">
                          {t("emptyTitle")}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed !text-gray-600 dark:!text-primary-300 max-[767px]:[@media(max-height:700px)]:hidden">
                          {t("emptyBody")}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "flex w-full flex-col gap-2",
                      isMobile
                        ? "mt-1.5"
                        : "mt-3 [@media(max-height:820px)]:mt-1",
                    )}
                    role="group"
                    aria-label={t("promptsLabel")}
                  >
                    {PROMPT_KEYS.map((key) => (
                      <Button
                        key={key}
                        type="button"
                        variant="outline"
                        size="xl"
                        rounded="lg"
                        onClick={() => sendText(t(`prompts.${key}`))}
                        className="h-auto min-h-11 w-full whitespace-normal px-3 py-2 text-left"
                      >
                        {t(`prompts.${key}`)}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  aria-live="polite"
                  className="flex min-h-full shrink-0 flex-col"
                >
                  <div className="mt-auto">
                    {messages.map((message, idx) => {
                      const prev = messages[idx - 1];
                      const next = messages[idx + 1];
                      const groupedWithPrev = prev?.sender === message.sender;
                      const groupedWithNext = next?.sender === message.sender;
                      return (
                        <div
                          key={message.id}
                          data-chat-message={message.sender}
                        >
                          <Message
                            message={message}
                            showAvatar={
                              message.sender === "bot" && !groupedWithPrev
                            }
                            showTime={!groupedWithNext}
                            compact={groupedWithPrev}
                          />
                        </div>
                      );
                    })}
                    {loading && <ChatMessageSkeleton message={t("typing")} />}
                    {hasSendError && !chatUnavailable && (
                      <div
                        role="alert"
                        className="surface-3d mt-3 rounded-2xl bg-white px-3 py-3 text-center ring-1 ring-error/50 dark:bg-primary-900"
                      >
                        <p className="text-sm text-gray-800 dark:text-primary-100">
                          {t("connectionErrorMessage")}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                          <Button
                            ref={retryButtonRef}
                            type="button"
                            variant="accent"
                            size="xl"
                            rounded="pill"
                            onClick={handleRetry}
                          >
                            {t("retry")}
                          </Button>
                          <Button
                            asChild
                            variant="outline"
                            size="xl"
                            rounded="pill"
                          >
                            <Link href="/contact" onClick={toggleChat}>
                              {t("contactInstead")}
                            </Link>
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            {!chatUnavailable && (
              <div
                className={cn(
                  "flex flex-col gap-1 border-t border-gray-200/80 bg-white px-3 pt-3 dark:border-white/10 dark:bg-primary-950 [@media(max-height:820px)]:pt-2",
                  isMobile &&
                    "shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
                  !isMobile && "pb-3",
                  // Clear the Next.js dev indicator, which only exists locally.
                  isMobile &&
                    IS_DEV &&
                    !viewport?.bottomInset &&
                    "pb-[max(4.75rem,env(safe-area-inset-bottom))]",
                )}
              >
                <div className="surface-3d flex w-full items-end gap-2 rounded-2xl bg-gray-50 px-2 py-1.5 pb-2 transition-shadow focus-within:ring-2 focus-within:ring-focus dark:bg-primary-900/70">
                  <div className="min-w-0 flex-1">
                    <ChatInput
                      value={inputValue}
                      onChange={setInputValue}
                      onKeyDown={handleKeyDown}
                      className="bg-transparent text-gray-900 dark:text-primary-50"
                      disabled={loading}
                      placeholder={t("input.placeholder")}
                      ariaLabel={t("input.label")}
                    />
                  </div>
                  <Button
                    type="button"
                    variant={canSend ? "accent" : "secondary"}
                    size="iconLg"
                    rounded="full"
                    onClick={handleSendMessage}
                    className="mb-0.5 shrink-0"
                    aria-label={t("sendButton")}
                    disabled={!canSend}
                  >
                    <FaPaperPlane size={14} />
                  </Button>
                </div>
                <div className="flex items-center justify-end">
                  <Link
                    href={"/give-me-the-token"}
                    className="inline-flex min-h-11 items-center px-1 text-[11px] text-gray-500 transition-colors hover:text-accent-600 hover:underline dark:text-primary-400 dark:hover:text-accent-200"
                  >
                    {t("input.secretCode")}
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <div
        className={cn(
          "flex items-end",
          isMobile ? "flex-row gap-3" : "flex-col gap-1",
        )}
      >
        {!isOpen && isChatUp ? (
          <>
            <AnimatePresence mode="wait">
              {showInviteBubble && inviteMessage ? (
                <motion.div
                  key={inviteMessage.text}
                  ref={inviteBubbleRef}
                  role={inviteConcealed ? undefined : "status"}
                  aria-live={inviteConcealed ? undefined : "polite"}
                  aria-hidden={inviteConcealed || undefined}
                  data-chat-invite
                  className={cn(
                    "relative w-max origin-bottom-right",
                    isMobile
                      ? "mb-0 max-w-[min(16rem,calc(100vw-8.75rem))]"
                      : "mb-2 max-w-[min(16rem,calc(100vw-6rem))]",
                    inviteConcealed && "invisible pointer-events-none",
                  )}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          transform: "translate3d(0, 8px, 0) scale(0.94)",
                        }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          transform: "translate3d(0, 0, 0) scale(1)",
                        }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          transform: "translate3d(0, 8px, 0) scale(0.94)",
                        }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.2 : 0.28,
                    ease: PANEL_EASE,
                  }}
                >
                  <div className="surface-3d-chip relative rounded-2xl bg-white/95 px-3 py-2.5 backdrop-blur-md dark:bg-primary-950/95">
                    <div
                      className={cn(
                        "flex items-start gap-2",
                        isMobile && "min-h-11",
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs leading-snug font-medium text-gray-800 dark:text-primary-50">
                          {inviteMessage.text}
                        </p>
                        {inviteMessage.actionLabel ? (
                          <Button
                            type="button"
                            variant="accent"
                            size="sm"
                            rounded="pill"
                            onClick={toggleChat}
                            className="mt-2"
                          >
                            {inviteMessage.actionLabel}
                          </Button>
                        ) : null}
                      </div>
                      {isMobile ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="iconLg"
                          rounded="full"
                          className="-my-1.5 -mr-1.5 shrink-0 text-gray-500 dark:text-primary-300"
                          aria-label={t("inviteDismiss")}
                          onClick={() => setInviteBubbleOpen(false)}
                        >
                          <FaTimes size={12} />
                        </Button>
                      ) : null}
                    </div>
                  </div>
                  <span
                    aria-hidden
                    className={cn(
                      "absolute h-3 w-3 rotate-45 bg-white dark:bg-primary-950",
                      isMobile
                        ? "top-1/2 -right-1.5 -translate-y-1/2 border-t border-r border-gray-200 dark:border-white/10"
                        : "-bottom-1.5 right-6 border-r border-b border-gray-200 dark:border-white/10",
                    )}
                  />
                </motion.div>
              ) : null}
            </AnimatePresence>
            <div
              ref={launcherWrapRef}
              data-chat-launcher
              className={cn(
                "relative inline-flex shrink-0",
                inviteClick && "chat-launcher-invite",
              )}
            >
              <span aria-hidden className="chat-invite-ring" />
              {inviteMessage && (!inviteBubbleOpen || inviteConcealed) ? (
                <span
                  aria-hidden
                  className="absolute top-1 left-1 z-10 size-2.5 rounded-full bg-accent-500 ring-2 ring-white dark:ring-primary-950"
                />
              ) : null}
              <div className="chat-launcher-head relative">
                <ChatWilsonHead
                  ref={bubbleRef}
                  mood={head.mood}
                  talking={head.talking}
                  talkBeat={talkBeat}
                  look={head.look}
                  size="launcher"
                  label={t("openButton")}
                  onClick={toggleChat}
                  ariaExpanded={isOpen}
                />
              </div>
            </div>
          </>
        ) : (
          <Button
            ref={bubbleRef}
            type="button"
            variant={isChatUp ? "accent" : "destructive"}
            rounded="full"
            onClick={toggleChat}
            aria-label={isOpen ? t("closeButton") : t("openButton")}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            inert={isDrawerOpen}
            className={cn(
              "relative z-30 h-14 w-14",
              isDrawerOpen && "pointer-events-none opacity-0",
              // The open desktop panel already has a close control, so the
              // launcher steps out of the stack and the panel can clear the navbar.
              isOpen && !isMobile && "pointer-events-none invisible absolute",
            )}
          >
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={!isChatUp ? "outOfService" : isOpen ? "times" : "comments"}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotate: -40, scale: 0.85 }
                }
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotate: 40, scale: 0.85 }
                }
                transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                {!isChatUp ? (
                  <FaExclamationTriangle size={20} />
                ) : isOpen ? (
                  <FaTimes size={20} />
                ) : (
                  <FaComments size={20} />
                )}
              </motion.div>
            </AnimatePresence>
          </Button>
        )}
      </div>
    </div>
  );
}

export default ChatBubble;
