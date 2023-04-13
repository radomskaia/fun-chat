import {
  EMPTY_STRING,
  ERROR_MESSAGES,
  MESSAGES,
  PAGE_PATH,
  SYMBOLS,
} from "@/constants/constants";
import type { Injectable } from "@/types/di-container-types";
import { ServiceName } from "@/types/di-container-types";
import { DIContainer } from "@/services/di-container";
import { ActionType } from "@/types/event-emitter-types";
import type { Route } from "@/types/router-type";
import type { LoginService } from "@/services/login-service";
import type { EventEmitter } from "@/services/event-emitter";

export class Router implements Injectable {
  public name: ServiceName = ServiceName.ROUTER;

  private routes: Route = new Map();

  private container: HTMLElement | null = null;

  private currentPath = EMPTY_STRING;

  private loginService: LoginService | null = null;

  private eventEmitter: EventEmitter | null = null;

  constructor() {
    globalThis.addEventListener("hashchange", () => {
      this.routerChange();
    });
  }

  public init(): void {
    this.loginService = DIContainer.getInstance().getService(
      ServiceName.LOGIN_SERVICE
    );
    this.eventEmitter = DIContainer.getInstance().getService(
      ServiceName.EVENT_EMITTER
    );
  }

  public setContainer(container: HTMLElement): this {
    this.container = container;
    return this;
  }

  public addRoutes(routes: Route): void {
    this.init();
    this.routes = routes;
    this.routerChange();
  }

  public navigateTo(requestedPath: string): void {
    this.clearPage();
    const isLogin = this.loginService?.isLoggedIn();

    let path = requestedPath;
    if (path === PAGE_PATH.LOGIN && isLogin) {
      path = PAGE_PATH.MAIN;
    } else if (path === PAGE_PATH.MAIN && !isLogin) {
      path = PAGE_PATH.LOGIN;
    }

    this.currentPath = path;

    const Route = this.routes.get(path) ?? this.routes.get(PAGE_PATH.NOT_FOUND);
    if (!Route) {
      throw new Error(MESSAGES.ROUTE_NOT_FOUND);
    }
    globalThis.location.hash = path;
    if (!this.container) {
      throw new Error(ERROR_MESSAGES.CONTAINER_NOT_FOUND);
    }
    this.eventEmitter?.notify({ type: ActionType.changeRoute, data: path });
    this.container.append(new Route().getElement());
  }

  private clearPage(): void {
    if (!this.container) {
      throw new Error(MESSAGES.ROUTE_NOT_FOUND);
    }
    this.container.replaceChildren();
  }

  private routerChange(): void {
    const hash: string =
      globalThis.location.hash.slice(SYMBOLS.HASH.length) || PAGE_PATH.LOGIN;
    if (hash === this.currentPath) {
      return;
    }
    this.navigateTo(hash);
  }
}
