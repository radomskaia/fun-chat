import type { Injectable } from "@/types/di-container-types";
import { ServiceName } from "@/types/di-container-types";
import { API_URL, RECONNECT_INTERVAL } from "@/constants/websocket-constants";
import { ResponseTypes } from "@/types/websocket-types";
import { DIContainer } from "@/services/di-container";

export class WebSocketService implements Injectable {
  public name = ServiceName.WEBSOCKET;

  private socket: WebSocket;

  private responseActions = new Map<
    string,
    { error?: (error: string) => void; action: (data?: unknown) => void }
  >();

  private url = API_URL;

  constructor() {
    this.socket = new WebSocket(this.url);
    this.connect();
    this.requestFromServer(ResponseTypes.EXTERNAL_LOGIN, {
      action: () => console.info("EXTERNAL_LOGIN"),
    });
    this.requestFromServer(ResponseTypes.EXTERNAL_LOGOUT, {
      action: () => console.info("EXTERNAL_LOGOUT"),
    });
  }

  public requestToServer(
    type: ResponseTypes,
    payload: unknown,
    action: {
      error: (error: string) => void;
      action: (data?: unknown) => void;
    }
  ): void {
    const id = globalThis.crypto.randomUUID();
    this.responseActions.set(id, action);
    this.send(id, type, payload);
  }

  public requestFromServer(
    type: ResponseTypes,
    action: {
      action: (data?: unknown) => void;
    }
  ): void {
    this.responseActions.set(type, action);
  }

  private connect(): void {
    if (this.socket.readyState === WebSocket.CLOSED) {
      this.socket = new WebSocket(this.url);
    }

    this.socket.addEventListener("open", () => {
      DIContainer.getInstance().getService(ServiceName.LOGIN_SERVICE).login();
    });

    this.socket.addEventListener("close", () => {
      setTimeout(() => {
        this.connect();
      }, RECONNECT_INTERVAL);
    });

    this.socket.addEventListener("message", (event) => {
      this.onMessage(event);
    });
  }

  private send(id: string, type: ResponseTypes, payload: unknown): void {
    const data = {
      id,
      type,
      payload,
    };
    this.socket.send(JSON.stringify(data));
  }

  private onMessage(event: MessageEvent): void {
    const data = JSON.parse(event.data);
    const id: string = data.id || data.type;
    const action = this.responseActions.get(id);
    if (data.type === ResponseTypes.ERROR && action?.error) {
      action.error(data.payload.error);
    } else {
      action?.action(data.payload.data);
    }
  }
}
