import type { SessionStorage } from "@/services/session-storage";
import type { Router } from "@/services/router";
import type { EventEmitter } from "@/services/event-emitter";
import type { Validator } from "@/services/validator";
import type { WebSocketService } from "@/services/websocket-service";
import type { UserService } from "@/services/user-service";

export interface Injectable {
  name: ServiceName;
}

export enum ServiceName {
  ROUTER = "router",
  EVENT_EMITTER = "eventEmitter",
  STORAGE = "sessionStorage",
  VALIDATOR = "validator",
  WEBSOCKET = "WebSocketService",
  USER_SERVICE = "LoginService",
}

export interface ServiceMap {
  [ServiceName.ROUTER]: Router;
  [ServiceName.EVENT_EMITTER]: EventEmitter;
  [ServiceName.STORAGE]: SessionStorage;
  [ServiceName.VALIDATOR]: Validator;
  [ServiceName.WEBSOCKET]: WebSocketService;
  [ServiceName.USER_SERVICE]: UserService;
}
