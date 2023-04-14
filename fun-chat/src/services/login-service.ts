import type { Injectable } from "@/types/di-container-types";
import { ServiceName } from "@/types/di-container-types";
import type { LoginData } from "@/types/login-types";
import { DIContainer } from "@/services/di-container";
import { ResponseTypes } from "@/types/websocket-types";
import { ValidatorTypes } from "@/types/validator-types";
import { PAGE_PATH } from "@/constants/constants";

export class LoginService implements Injectable {
  public name = ServiceName.LOGIN_SERVICE;

  private websocketService = DIContainer.getInstance().getService(
    ServiceName.WEBSOCKET
  );

  private storageService = DIContainer.getInstance().getService(
    ServiceName.STORAGE
  );

  private isLogin = false;

  private loginData: LoginData | null = null;

  private router = DIContainer.getInstance().getService(ServiceName.ROUTER);

  constructor() {
    const loginData = this.storageService.load(
      "loginData",
      ValidatorTypes.loginData
    );
    if (loginData) {
      this.setLoginData(loginData);
    }
    window.addEventListener("beforeunload", () => {
      this.saveLoginData();
    });
  }

  public isLoggedIn(): boolean {
    return this.isLogin;
  }

  public login(loginData?: LoginData): void {
    if (!loginData && !this.loginData) {
      return;
    }
    const data = {
      user: loginData || this.loginData,
    };
    this.websocketService.requestToServer(ResponseTypes.LOGIN, data, {
      action: () => {
        if (loginData) {
          this.setLoginData(loginData);
        }
        this.router.navigateTo(PAGE_PATH.MAIN);
        console.info("LOGIN");
      },
      error: (error: string) => console.info(error),
    });
  }

  public logout(): void {
    const data = {
      user: this.loginData,
    };
    this.websocketService.requestToServer(ResponseTypes.LOGOUT, data, {
      action: () => {
        console.info("LOGOUT");
      },
      error: (error: string) => console.info(error),
    });
    this.clearLoginData();
    this.router.navigateTo(PAGE_PATH.LOGIN);
  }

  public saveLoginData(): void {
    if (this.isLogin) {
      this.storageService.save("loginData", {
        ...this.loginData,
        isLogin: this.isLogin,
      });
    } else {
      this.storageService.remove("loginData");
    }
  }

  private setLoginData(data: LoginData): void {
    this.loginData = data;
    this.isLogin = true;
  }

  private clearLoginData(): void {
    this.loginData = null;
    this.isLogin = false;
  }
}
