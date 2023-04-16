import type { Injectable } from "@/types/di-container-types";
import { ServiceName } from "@/types/di-container-types";
import type { AuthData } from "@/types/login-types";
import { DIContainer } from "@/services/di-container";
import { ResponseTypes } from "@/types/websocket-types";
import { PAGE_PATH } from "@/constants/constants";
import { StoreController } from "@/Store/store-controller";
import { StoreTypes } from "@/Store/store-types";

export class UserService implements Injectable {
  public name = ServiceName.USER_SERVICE;

  private websocketService = DIContainer.getInstance().getService(
    ServiceName.WEBSOCKET
  );

  private storeController = StoreController.getInstance();

  private router = DIContainer.getInstance().getService(ServiceName.ROUTER);

  public login(authData?: AuthData): void {
    if (!authData) {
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
        console.info("LOGIN");
      },
      error: (error: string) => console.info(error),
    });
  }

  public logout(): void {
    const authData = this.storeController.getState(StoreTypes.USER);
    const data = {
      user: authData,
    };
    this.websocketService.requestToServer(ResponseTypes.LOGOUT, data, {
      action: () => {
        console.info("LOGOUT");
      },
      error: (error: string) => console.info(error),
    });
    this.storeController.dispatch(StoreTypes.USER, null);
    this.router.navigateTo(PAGE_PATH.LOGIN);
  }
}
