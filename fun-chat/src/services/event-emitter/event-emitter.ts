import type {
  Action,
  ActionType,
  Observer,
} from "@/services/event-emitter/event-emitter-types";
import type { Injectable } from "@/services/di-container/di-container-types";
import { ServiceName } from "@/services/di-container/di-container-types";

export class EventEmitter implements Injectable {
  public name = ServiceName.EVENT_EMITTER;

  private observers = new Map<string, Observer[]>();

  public subscribe(eventType: ActionType, observer: Observer): void {
    if (!this.observers.has(eventType)) {
      this.observers.set(eventType, []);
    }
    const observers = this.observers.get(eventType);
    observers?.push(observer);
  }

  public notify(event: Action): void {
    const observers = this.observers.get(event.type);
    observers?.forEach((observer) => {
      observer.update(event);
    });
  }
}
