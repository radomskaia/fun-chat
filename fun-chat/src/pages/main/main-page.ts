import { MainPageView } from "@/pages/main/main-page-view";
import { ServiceName } from "@/services/di-container/di-container-types";
import type { Component } from "@/services/router/router-type";
import { DIContainer } from "@/services/di-container/di-container";
import { GlobalStoreTypes } from "@/Store/global-store/global-store-types";
import type { Observer } from "@/services/event-emitter/event-emitter-types";
import { ActionType } from "@/services/event-emitter/event-emitter-types";
import { GlobalStore } from "@/Store/global-store/global-store";

export class MainPage implements Component, Observer {
  private readonly view;

  private userService = DIContainer.getInstance().getService(
    ServiceName.USER_SERVICE
  );

  private store = GlobalStore.getInstance();

  constructor() {
    const user = this.store.getState(GlobalStoreTypes.USER);
    if (!user) {
      this.userService.logout();
      throw new Error("User is not logged in");
    }
    this.view = new MainPageView(user.login, () => this.userService.logout());
    DIContainer.getInstance()
      .getService(ServiceName.EVENT_EMITTER)
      .subscribe(ActionType.openSocket, this);
  }

  public update(): void {
    const login = this.store.getState(GlobalStoreTypes.USER)?.login;
    if (!login) {
      return;
    }
    this.view.refreshUserBlock();
  }

  public getElement(): HTMLDivElement {
    if (!this.view) {
      throw new Error("View is not initialized");
    }
    return this.view.getElement();
  }
}
