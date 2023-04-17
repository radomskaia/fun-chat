import type { Injectable } from "@/services/di-container/di-container-types";
import { ServiceName } from "@/services/di-container/di-container-types";
import type { AuthData } from "@/services/auth-service/auth-types";
import { DIContainer } from "@/services/di-container/di-container";
import { ResponseTypes } from "@/services/websocket/websocket-types";
import { PAGE_PATH } from "@/constants/constants";
import { StoreController } from "@/Store/store-controller";
import { StoreTypes } from "@/Store/store-types";
import type { Observer } from "@/services/event-emitter/event-emitter-types";
import { ActionType } from "@/services/event-emitter/event-emitter-types";

export class AuthService implements Injectable, Observer {
  public name = ServiceName.USER_SERVICE;

  private websocketService = DIContainer.getInstance().getService(
    ServiceName.WEBSOCKET
  );

  private storeController = StoreController.getInstance();

  private router = DIContainer.getInstance().getService(ServiceName.ROUTER);

  constructor() {
    DIContainer.getInstance()
      .getService(ServiceName.EVENT_EMITTER)
      .subscribe(ActionType.openSocket, this);
  }

  public login(authDataArgument?: AuthData | null): void {
    const authData =
      authDataArgument || this.storeController.getState(StoreTypes.USER);
    if (!authData) {
      this.router.navigateTo(PAGE_PATH.LOGIN);
      return;
    }
    const data = {
      user: authData,
    };
    this.websocketService.requestToServer(ResponseTypes.LOGIN, data, {
      action: () => {
        if (authData) {
          this.storeController.dispatch(StoreTypes.USER, authData);
        }
        this.router.navigateTo(PAGE_PATH.MAIN);
      },
      error: (error: string) => console.info(error),
    });
  }

  public logout(): void {
    const authData = this.storeController.getState(StoreTypes.USER);
    const data = {
      user: authData,
    };
    this.websocketService.requestToServer(ResponseTypes.LOGOUT, data);
    this.storeController.dispatch(StoreTypes.USER, null);
    this.router.navigateTo(PAGE_PATH.LOGIN);
  }

  public update(): void {
    this.login();
  }
}
