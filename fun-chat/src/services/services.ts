import { DIContainer } from "@/services/di-container";
import { ServiceName } from "@/types/di-container-types";
import { Router } from "@/services/router";
import { EventEmitter } from "@/services/event-emitter";
import { SessionStorage } from "@/services/session-storage";
import { Validator } from "@/services/validator";
import { WebSocketService } from "@/services/websocket-service";
import { LoginService } from "@/services/login-service";

export function registerServices(): void {
  const diContainer = DIContainer.getInstance();
  diContainer.register(ServiceName.ROUTER, Router);
  diContainer.register(ServiceName.EVENT_EMITTER, EventEmitter);
  diContainer.register(ServiceName.STORAGE, SessionStorage);
  diContainer.register(ServiceName.VALIDATOR, Validator);
  diContainer.register(ServiceName.WEBSOCKET, WebSocketService);
  diContainer.register(ServiceName.LOGIN_SERVICE, LoginService);
}
