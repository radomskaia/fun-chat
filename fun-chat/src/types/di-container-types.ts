import type { SessionStorage } from "@/services/session-storage";
import type { Router } from "@/services/router";
import type { EventEmitter } from "@/services/event-emitter";
import type { Validator } from "@/services/validator";

export interface Injectable {
  name: ServiceName;
}

export enum ServiceName {
  ROUTER = "router",
  EVENT_EMITTER = "eventEmitter",
  STORAGE = "sessionStorage",
  VALIDATOR = "validator",
}

export interface ServiceMap {
  [ServiceName.ROUTER]: Router;
  [ServiceName.EVENT_EMITTER]: EventEmitter;
  [ServiceName.STORAGE]: SessionStorage;
  [ServiceName.VALIDATOR]: Validator;
}
