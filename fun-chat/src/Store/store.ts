import type { State, StoreCallback, StoreTypes } from "@/Store/store-types";

export class Store {
  public static instance: Store;

  private state: State | null;

  private listeners: StoreCallback[] = [];

  private constructor() {
    this.state = null;
  }

  public static getInstance(): Store {
    if (!Store.instance) {
      Store.instance = new Store();
    }
    return Store.instance;
  }

  public init(initialValue: State): void {
    if (this.state) {
      return;
    }
    this.state = structuredClone(initialValue);
  }

  public getState(): State {
    if (!this.state) {
      throw new Error("Store is not initialized");
    }
    return structuredClone(this.state);
  }

  public dispatch<A extends StoreTypes>(type: A, payload: State[A]): void {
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

  public subscribe(listener: StoreCallback): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(
        (callback) => callback !== listener
      );
    };
  }
}
