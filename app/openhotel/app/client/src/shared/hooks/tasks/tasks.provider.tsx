import React, { ReactNode, useCallback, useEffect, useRef } from "react";
import { TasksContext } from "./tasks.context";
import { ticker } from "@shared/modules/old/queue/ticker.ts";
import {
  QueueItemProps,
  QueueMutable,
} from "@shared/modules/old/queue/queue.types.ts";
import { queue } from "@shared/modules/old/queue/queue.ts";

type TasksProps = {
  children: ReactNode;
};

export const TasksProvider: React.FunctionComponent<TasksProps> = ({
  children,
}) => {
  const tickerRef = useRef(ticker());
  const queueRef = useRef<QueueMutable>(null);

  const add = useCallback((props: QueueItemProps): (() => void) => {
    const index = queueRef.current.add(props);
    return () => queueRef.current.remove(index);
  }, []);

  useEffect(() => {
    const $ticker = tickerRef.current;

    const $queue = queue({
      onPause: $ticker.pause,
      // The ticker stays paused while the tab is hidden,
      // it will be started again when the tab is visible
      onResume: () => !document.hidden && $ticker.start(),
    });
    queueRef.current = $queue;

    $ticker.onTick(({ delta }) => $queue.tick(delta));

    const onVisibilityChange = () => {
      if (document.hidden) return $ticker.pause();
      // Without tasks the ticker would loop for nothing
      if ($queue.isActive()) $ticker.start();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      $ticker.pause();
    };
  }, []);

  return (
    <TasksContext.Provider
      value={{
        add,
      }}
      children={children}
    />
  );
};
