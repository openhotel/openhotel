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
    setYPivot(0);
  }, [room?.id, setMessages, setYPivot]);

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

  // True while the enter animation of a new message is running
  const isEnteringRef = useRef<boolean>(false);
  // Cancels the in-flight move-up animation, if any, and returns how far
  // (in px) it had already moved the bubbles
  const cancelMoveUpRef = useRef<(() => number) | null>(null);
  // Pivot reached by an enter animation interrupted by a new message, and the
  // number of pending messages it was animating
  const interruptedEnterRef = useRef<{ pivot: number; count: number } | null>(
    null,
  );

  // Animates yPivot linearly from `from` to `to` over a fixed duration.
  // `cancel` stops the animation and returns the value it had reached.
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
      let current = from;
      let elapsed = 0;
      setYPivot(from);

      const removeTask = addTask({
        type: TickerQueue.DURATION,
        duration,
        onFunc: (delta) => {
          elapsed += delta;
          const progress = Math.min(1, elapsed / duration);
          current = from + (to - from) * progress;
          setYPivot(current);
        },
        onDone,
      });

      return {
        cancel: () => {
          removeTask();
          return current;
        },
      };
    },
    [addTask, setYPivot],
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
        if (isEnteringRef.current || cancelMoveUpRef.current) return;

        const moveUp = animateYPivot({
          from: 0,
          to: BUBBLE_MESSAGE_HEIGHT,
          onDone: () => {
            cancelMoveUpRef.current = null;
            setYPivot(0);
            setMessages(($messages) =>
              [null, ...$messages].slice(0, maxMessagesRef.current),
            );
          },
        });
        cancelMoveUpRef.current = () => {
          cancelMoveUpRef.current = null;
          return moveUp.cancel();
        };
      },
    });

    return () => {
      removeRepeatTask();
      if (cancelMoveUpRef.current) {
        cancelMoveUpRef.current();
        setYPivot(0);
      }
    };
  }, [hasMessages, addTask, animateYPivot, setMessages, setYPivot]);

  // Enter animation: runs whenever a new (not yet visible) message arrives
  useEffect(() => {
    if (!pendingMessagesCount) {
      interruptedEnterRef.current = null;
      return;
    }

    // The new message already pushes the bubbles up one slot, so an in-flight
    // move-up is dropped and the enter animation continues from where it was,
    // avoiding a jump of the pivot
    const movedUpOffset = cancelMoveUpRef.current?.() ?? 0;

    // Same for an interrupted enter animation: resume from the pivot it had
    // reached, shifted down by one slot for each message added since then.
    // With no new messages (e.g. StrictMode re-running the effect) it simply
    // resumes from where it was.
    const interrupted = interruptedEnterRef.current;
    interruptedEnterRef.current = null;
    const from = interrupted
      ? interrupted.pivot -
        BUBBLE_MESSAGE_HEIGHT * (pendingMessagesCount - interrupted.count)
      : -BUBBLE_MESSAGE_HEIGHT + movedUpOffset;

    let isDone = false;
    isEnteringRef.current = true;
    const enter = animateYPivot({
      from,
      to: 0,
      onDone: () => {
        isDone = true;
        isEnteringRef.current = false;
        setYPivot(0);
        setMessages(($messages) =>
          $messages.map((message) =>
            message ? { ...message, visible: true } : message,
          ),
        );
      },
    });

    return () => {
      isEnteringRef.current = false;
      const pivot = enter.cancel();
      if (!isDone)
        interruptedEnterRef.current = { pivot, count: pendingMessagesCount };
    };
  }, [pendingMessagesCount, animateYPivot, setMessages, setYPivot]);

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
