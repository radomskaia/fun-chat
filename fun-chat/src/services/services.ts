import { DIContainer } from "@/services/di-container/di-container";
import { ServiceName } from "@/services/di-container/di-container-types";
import { Router } from "@/services/router/router";
import { EventEmitter } from "@/services/event-emitter/event-emitter";
import { SessionStorage } from "@/services/session-storage/session-storage";
import { Validator } from "@/services/validator/validator";
import { WebSocketService } from "@/services/websocket/websocket-service";
import { AuthService } from "@/services/auth-service/auth-service";
import { MessageService } from "@/services/message-service/message-service";

export function registerServices(): void {
  const diContainer = DIContainer.getInstance();
  diContainer.register(ServiceName.ROUTER, Router);
  diContainer.register(ServiceName.EVENT_EMITTER, EventEmitter);
  diContainer.register(ServiceName.STORAGE, SessionStorage);
  diContainer.register(ServiceName.VALIDATOR, Validator);
  diContainer.register(ServiceName.WEBSOCKET, WebSocketService);
  diContainer.register(ServiceName.USER_SERVICE, AuthService);
  diContainer.register(ServiceName.MESSAGE_SERVICE, MessageService);
}
