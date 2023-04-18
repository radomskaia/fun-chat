import type { SessionStorage } from "@/services/session-storage/session-storage";
import type { Router } from "@/services/router/router";
import type { EventEmitter } from "@/services/event-emitter/event-emitter";
import type { Validator } from "@/services/validator/validator";
import type { WebSocketService } from "@/services/websocket/websocket-service";
import type { AuthService } from "@/services/auth-service/auth-service";
import type { MessageService } from "@/services/message-service/message-service";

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
  MESSAGE_SERVICE = "MessageService",
}

export interface ServiceMap {
  [ServiceName.ROUTER]: Router;
  [ServiceName.EVENT_EMITTER]: EventEmitter;
  [ServiceName.STORAGE]: SessionStorage;
  [ServiceName.VALIDATOR]: Validator;
  [ServiceName.WEBSOCKET]: WebSocketService;
  [ServiceName.USER_SERVICE]: AuthService;
  [ServiceName.MESSAGE_SERVICE]: MessageService;
}
