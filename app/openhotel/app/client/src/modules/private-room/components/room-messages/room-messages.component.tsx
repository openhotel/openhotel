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
import { useAccount, useBubbleScroll, useProxy, useRoom } from "shared/hooks";
import { Event } from "shared/enums";
import { PrivateRoom, RoomMessage } from "shared/types";
import { getPositionFromIsometricPosition } from "shared/utils";
import { BubbleMessageComponent } from "shared/components";
import { BUBBLE_MESSAGE_HEIGHT, MIN_SAFE_MESSAGES } from "shared/consts";
import { ulid } from "ulidx";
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

  const [maxMessages, setMaxMessages] = useState<number>(MIN_SAFE_MESSAGES);
  const [messages, setMessages] = useState<RoomMessage[]>([]);

  // Read by addMessage without recreating it (and the proxy listeners) on
  // every resize
  const maxMessagesRef = useRef<number>(maxMessages);
  maxMessagesRef.current = maxMessages;

  const { yPivot, resetYPivot } = useBubbleScroll({
    messages,
    setMessages,
    maxMessages,
  });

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

      // Cap the list so it can't grow forever when messages arrive faster than
      // the move-up can run. The extra slot keeps the bubble that is leaving
      // the top rendered while the enter animation slides it out.
      setMessages(($messages) =>
        [message, ...$messages].slice(0, maxMessagesRef.current + 1),
      );
    },
    [setMessages, getUser, currentAccount],
  );

  // Reset messages when room changes
  useEffect(() => {
    if (!room) return;
    setMessages([]);
    resetYPivot();
  }, [room?.id, setMessages, resetYPivot]);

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
