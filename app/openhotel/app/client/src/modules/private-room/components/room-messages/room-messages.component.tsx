import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ContainerComponent,
  ContainerProps,
  Event as OhEvent,
  useEvents,
  useWindow,
} from "@openhotel/pixi-components";
import { useAccount, useProxy, useRoom, useTasks } from "shared/hooks";
import { Event } from "shared/enums";
import { PrivateRoom, RoomMessage } from "shared/types";
import { getPositionFromIsometricPosition } from "shared/utils";
import { BubbleMessageComponent } from "shared/components";
import {
  BUBBLE_MESSAGE_HEIGHT,
  CHAT_BUBBLE_MESSAGE_INTERVAL,
  MIN_SAFE_MESSAGES,
} from "shared/consts";
import { ulid } from "ulidx";
import { TickerQueue } from "@shared/modules/old/queue/ticker-queue.enum.ts";
import { Size2d } from "@shared/types/size.types.ts";

type Props = {} & ContainerProps;

type PivotAnimation =
  | { kind: "idle" }
  | { kind: "moveUp"; cancel: () => void }
  | { kind: "enter"; pendingCount: number; cancel: () => void };

const IDLE_ANIMATION: PivotAnimation = { kind: "idle" };

export const RoomMessagesComponent: React.FC<Props> = ({
  ...containerProps
}) => {
  const { on } = useEvents();
  const { getSize } = useWindow();
  const { on: onProxy } = useProxy();
  const { getAccount } = useAccount();
  const { room, getUser } = useRoom<PrivateRoom>();
  const { add: addTask } = useTasks();

  const [maxMessages, setMaxMessages] = useState<number>(MIN_SAFE_MESSAGES);
  const [messages, setMessages] = useState<RoomMessage[]>([]);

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

  const currentAccount = useMemo(() => getAccount(), [getAccount]);

  const addMessage = useCallback(
    (messageData: Partial<RoomMessage>) => {
      const currentUser = getUser({
        accountId: messageData.accountId ?? currentAccount.accountId,
      });

      const position = getPositionFromIsometricPosition(currentUser.position);

      const message: RoomMessage = {
        ...messageData,
        username: messageData.username ?? currentUser?.username ?? "",
        position: {
          x: position.x,
          y: 0,
        },
        visible: false,
      } as RoomMessage;

      setMessages(($messages) => [message, ...$messages]);
    },
    [setMessages, getUser, currentAccount],
  );

  // Reset messages when room changes
  useEffect(() => {
    if (!room) return;
    setMessages([]);
    applyYPivot(0);
  }, [room?.id, setMessages, applyYPivot]);

  // Set up message event listeners
  useEffect(() => {
    if (!room) return;

    const removeOnMessage = onProxy(
      Event.MESSAGE,
      ({ id, accountId, message, color }) => {
        addMessage({
          id,
          accountId,
          message,
          color,
        });
      },
    );

    const removeOnWhisperMessage = onProxy(
      Event.WHISPER_MESSAGE,
      ({ id, accountId, message, color }) =>
        addMessage({
          id,
          accountId,
          message,
          color,
          backgroundColor: 0xc1bfbf,
        }),
    );

    let removeOnSystemMessage = null;
    if (!currentAccount.admin)
      removeOnSystemMessage = onProxy(Event.SYSTEM_MESSAGE, ({ message }) => {
        addMessage({
          id: ulid(),
          accountId: null,
          username: "System",
          message,
          usernameColor: 0xffffff,
          color: 0xffffff,
          backgroundColor: 0xdba935,
          messageColor: 0xffffff,
        });
        console.log(`System: ${message}`);
      });

    return () => {
      removeOnMessage();
      removeOnWhisperMessage();
      removeOnSystemMessage?.();
    };
  }, [room?.id, onProxy, addMessage, currentAccount]);

  const onResize = useCallback(
    (size: Size2d) => {
      setMaxMessages(
        Math.max(
          MIN_SAFE_MESSAGES,
          Math.round(Math.round(size.height / 4) / BUBBLE_MESSAGE_HEIGHT),
        ),
      );
    },
    [setMaxMessages],
  );

  useEffect(() => {
    const removeOnResize = on(OhEvent.RESIZE, onResize);

    onResize(getSize());

    return () => {
      removeOnResize();
    };
  }, [on, getSize]);

  const maxMessagesRef = useRef<number>(maxMessages);
  maxMessagesRef.current = maxMessages;

  // Single source of truth for the pivot animation currently owning yPivot.
  // An "enter" stays here after being cancelled by its effect cleanup, so the
  // next run can resume from the pivot it had reached (see the enter effect).
  const animationRef = useRef<PivotAnimation>(IDLE_ANIMATION);

  // Animates yPivot linearly from `from` to `to` over a fixed duration
  const animateYPivot = useCallback(
    ({
      from,
      to,
      duration = 500,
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

  const renderMessages = useMemo(
    () =>
      messages.map((messageData, index) => {
        if (!messageData) return null;
        const {
          id,
          username,
          message,
          backgroundColor,
          color,
          usernameColor,
          messageColor,
          position,
        } = messageData;
        return (
          <BubbleMessageComponent
            key={id}
            username={username}
            message={message}
            position={{
              x: position.x,
              y: (maxMessages - index - 1) * BUBBLE_MESSAGE_HEIGHT,
            }}
            backgroundColor={backgroundColor}
            usernameColor={usernameColor}
            borderColor={color}
            messageColor={messageColor}
            align="center"
          />
        );
      }),
    [messages, maxMessages],
  );

  return useMemo(
    () => (
      <ContainerComponent
        {...containerProps}
        pivot={{
          ...containerProps?.pivot,
          y: (containerProps?.pivot?.y ?? 0) + yPivot,
        }}
      >
        {renderMessages}
      </ContainerComponent>
    ),
    [renderMessages, containerProps, yPivot],
  );
};
