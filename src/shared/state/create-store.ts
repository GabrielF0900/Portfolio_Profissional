export interface Store<State extends object> {
  getState: () => State;
  setState: (changes: Partial<State>) => void;
  subscribe: (listener: () => void) => () => void;
}

/** Estado observável e independente do React, para a cena 3D e a interface lerem a mesma fonte. */
export function createStore<State extends object>(initialState: State): Store<State> {
  let state = initialState;
  const listeners = new Set<() => void>();

  return {
    getState: () => state,
    setState(changes) {
      const keys = Object.keys(changes) as (keyof State)[];
      if (keys.every((key) => Object.is(state[key], changes[key]))) return;
      state = { ...state, ...changes };
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
