import type { Injectable } from "@/services/di-container/di-container-types";
import { ServiceName } from "@/services/di-container/di-container-types";
import type { AuthData } from "@/services/auth-service/auth-types";
import { DIContainer } from "@/services/di-container/di-container";
import { ResponseTypes } from "@/services/websocket/websocket-types";
import { PAGE_PATH } from "@/constants/constants";
import { GlobalStoreKeys } from "@/Store/global-store/global-store-types";
import type { Observer } from "@/services/event-emitter/event-emitter-types";
import { ActionType } from "@/services/event-emitter/event-emitter-types";
import { GlobalStore } from "@/Store/global-store/global-store";
import { LoginErrorModal } from "@/components/modal/login-error-modal";

export class AuthService implements Injectable, Observer {
  public name = ServiceName.USER_SERVICE;

  private websocketService = DIContainer.getInstance().getService(
    ServiceName.WEBSOCKET
  );

  private storeController = GlobalStore.getInstance();

  private router = DIContainer.getInstance().getService(ServiceName.ROUTER);

  private modal;

  constructor() {
    DIContainer.getInstance()
      .getService(ServiceName.EVENT_EMITTER)
      .subscribe(ActionType.openSocket, this);
    this.modal = new LoginErrorModal();
  }

  public login(authDataArgument?: AuthData | null): void {
    const authData =
      authDataArgument || this.storeController.getState(GlobalStoreKeys.USER);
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
          this.storeController.dispatch({
            type: GlobalStoreKeys.USER,
            payload: authData,
          });
        }
        this.router.navigateTo(PAGE_PATH.MAIN);
      },
      error: (error: string) => {
        this.modal.showModal(error);
      },
    });
  }

  public logout(): void {
    const authData = this.storeController.getState(GlobalStoreKeys.USER);
    const data = {
      user: authData,
    };
    this.websocketService.requestToServer(ResponseTypes.LOGOUT, data);
    this.storeController.dispatch({
      type: GlobalStoreKeys.USER,
      payload: null,
    });
    this.router.navigateTo(PAGE_PATH.LOGIN);
  }

  public update(): void {
    this.login();
  }
}
