import { useSyncExternalStore } from "react";
import type { Store } from "./create-store";

/** O seletor deve devolver um valor guardado no estado, sem criar objetos novos. */
export function useStore<State extends object, Selected>(
  store: Store<State>,
  select: (state: State) => Selected,
): Selected {
  const getSnapshot = () => select(store.getState());
  return useSyncExternalStore(store.subscribe, getSnapshot, getSnapshot);
}
