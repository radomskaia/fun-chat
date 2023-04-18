import type { StoreCallback } from "@/Store/store-types";

export class Store<S> {
  private state: S;

  private listeners: StoreCallback<S>[] = [];

  public constructor(initialValue: S) {
    this.state = structuredClone(initialValue);
  }

  public getState(): S {
    if (!this.state) {
      throw new Error("Store is not initialized");
    }
    return structuredClone(this.state);
  }

  public dispatch<A extends keyof S>(type: A, payload: S[A]): void {
    if (!this.state) {
      throw new Error("Store is not initialized");
    }

    const previousValue = this.state[type];
    if (JSON.stringify(previousValue) === JSON.stringify(payload)) {
      return;
    }

    const state = { ...this.state, [type]: payload };
    this.state = state;
    this.listeners.forEach((listener) => {
      listener(structuredClone(state), type);
    });
  }

  public subscribe(listener: StoreCallback<S>): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(
        (callback) => callback !== listener
      );
    };
  }
}
