import {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useTasks } from "shared/hooks/tasks";
import { RoomMessage } from "shared/types";
import {
  BUBBLE_MESSAGE_HEIGHT,
  CHAT_BUBBLE_ANIMATION_DURATION,
  CHAT_BUBBLE_MESSAGE_INTERVAL,
} from "shared/consts";
import { TickerQueue } from "@shared/modules/old/queue/ticker-queue.enum.ts";

type PivotAnimation =
  | { kind: "idle" }
  | { kind: "moveUp"; cancel: () => void }
  | { kind: "enter"; pendingCount: number; cancel: () => void };

const IDLE_ANIMATION: PivotAnimation = { kind: "idle" };

type Props = {
  messages: RoomMessage[];
  setMessages: Dispatch<SetStateAction<RoomMessage[]>>;
  maxMessages: number;
};

type BubbleScroll = {
  // Vertical offset to add to the bubbles container pivot
  yPivot: number;
  // Puts the bubbles back in their resting position (e.g. on room change)
  resetYPivot: () => void;
  // Adds a new message at the bottom, keeping the list within maxMessages
  pushMessage: (message: RoomMessage) => void;
};

/**
 * Drives the vertical scroll of the chat bubbles:
 * - every CHAT_BUBBLE_MESSAGE_INTERVAL the bubbles move up one slot;
 * - a new message slides the bubbles up from one slot below.
 * Interrupted animations are resumed from the pivot they had reached, so the
 * bubbles never jump.
 */
export const useBubbleScroll = ({
  messages,
  setMessages,
  maxMessages,
}: Props): BubbleScroll => {
  const { add: addTask } = useTasks();

  const [yPivot, setYPivot] = useState<number>(0);
  // Mirror of yPivot readable synchronously by the animations
  const yPivotRef = useRef<number>(0);
  const applyYPivot = useCallback(
    (value: number) => {
      yPivotRef.current = value;
      setYPivot(value);
    },
    [setYPivot],
  );
  const resetYPivot = useCallback(() => applyYPivot(0), [applyYPivot]);

  const maxMessagesRef = useRef<number>(maxMessages);
  useLayoutEffect(() => {
    maxMessagesRef.current = maxMessages;
  }, [maxMessages]);

  // Caps the list so it can't grow forever when messages arrive faster than
  // the move-up can run. The extra slot keeps the bubble that is leaving the
  // top rendered while the enter animation slides it out.
  const pushMessage = useCallback(
    (message: RoomMessage) =>
      setMessages(($messages) =>
        [message, ...$messages].slice(0, maxMessagesRef.current + 1),
      ),
    [setMessages],
  );

  // Single source of truth for the pivot animation currently owning yPivot.
  // An "enter" stays here after being cancelled by its effect cleanup, so the
  // next run can resume from the pivot it had reached (see the enter effect).
  const animationRef = useRef<PivotAnimation>(IDLE_ANIMATION);

  // Animates yPivot linearly from `from` to `to` over a fixed duration
  const animateYPivot = useCallback(
    ({
      from,
      to,
      duration = CHAT_BUBBLE_ANIMATION_DURATION,
      onDone,
    }: {
      from: number;
      to: number;
      duration?: number;
      onDone: () => void;
    }) => {
      let elapsed = 0;
      applyYPivot(from);

      return addTask({
        type: TickerQueue.DURATION,
        duration,
        onFunc: (delta) => {
          elapsed += delta;
          const progress = Math.min(1, elapsed / duration);
          applyYPivot(from + (to - from) * progress);
        },
        onDone,
      });
    },
    [addTask, applyYPivot],
  );

  const hasMessages = messages.some(Boolean);
  const pendingMessagesCount = messages.filter(
    (message) => message && !message.visible,
  ).length;

  // Periodic move-up: a fixed interval that keeps running while there are
  // messages on screen, instead of restarting on every `messages` change
  useEffect(() => {
    if (!hasMessages) return;

    const removeRepeatTask = addTask({
      type: TickerQueue.REPEAT,
      repeatEvery: CHAT_BUBBLE_MESSAGE_INTERVAL,
      repeats: Number.MAX_SAFE_INTEGER,
      onFunc: () => {
        // Skip this step if another animation is still running
        if (animationRef.current.kind !== "idle") return;

        const cancel = animateYPivot({
          from: 0,
          to: BUBBLE_MESSAGE_HEIGHT,
          onDone: () => {
            animationRef.current = IDLE_ANIMATION;
            applyYPivot(0);
            setMessages(($messages) =>
              [null, ...$messages].slice(0, maxMessagesRef.current),
            );
          },
        });
        animationRef.current = { kind: "moveUp", cancel };
      },
    });

    return () => {
      removeRepeatTask();
      const animation = animationRef.current;
      if (animation.kind === "moveUp") {
        animation.cancel();
        animationRef.current = IDLE_ANIMATION;
        applyYPivot(0);
      }
    };
  }, [hasMessages, addTask, animateYPivot, applyYPivot, setMessages]);

  // Enter animation: runs whenever a new (not yet visible) message arrives
  useEffect(() => {
    if (!pendingMessagesCount) {
      // Drop an enter interrupted for good (e.g. the room was reset)
      if (animationRef.current.kind === "enter")
        animationRef.current = IDLE_ANIMATION;
      return;
    }

    // Whatever was running (a move-up or an interrupted enter), continue from
    // the pivot it had reached, shifted down by one slot for each message
    // added since then, so the bubbles never jump. With no new messages (e.g.
    // StrictMode re-running the effect) it simply resumes from where it was.
    const previous = animationRef.current;
    if (previous.kind !== "idle") previous.cancel();
    const previousPendingCount =
      previous.kind === "enter" ? previous.pendingCount : 0;
    const from =
      yPivotRef.current -
      BUBBLE_MESSAGE_HEIGHT * (pendingMessagesCount - previousPendingCount);

    const enter: PivotAnimation = {
      kind: "enter",
      pendingCount: pendingMessagesCount,
      cancel: animateYPivot({
        from,
        to: 0,
        onDone: () => {
          animationRef.current = IDLE_ANIMATION;
          applyYPivot(0);
          setMessages(($messages) =>
            $messages.map((message) =>
              message ? { ...message, visible: true } : message,
            ),
          );
        },
      }),
    };
    animationRef.current = enter;

    return () => {
      // Stop the tasks but keep the entry: the next run resumes from it
      if (animationRef.current === enter) enter.cancel();
    };
  }, [pendingMessagesCount, animateYPivot, applyYPivot, setMessages]);

  return { yPivot, resetYPivot, pushMessage };
};
