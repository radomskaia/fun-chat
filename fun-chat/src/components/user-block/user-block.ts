import type { Component } from "@/services/router/router-type";
import { UserBlockView } from "@/components/user-block/user-block-view";
import { ServiceName } from "@/services/di-container/di-container-types";
import { DIContainer } from "@/services/di-container/di-container";
import { ValidatorTypes } from "@/services/validator/validator-types";
import type { User, UserState } from "@/types/user-list-types";
import { ResponseTypes } from "@/services/websocket/websocket-types";
import { debounce } from "@/utilities/utilities";
import { DELAY_TIME } from "@/constants/constants";

export class UserBlock implements Component {
  private view: UserBlockView;

  private users: Record<string, Map<string, HTMLLIElement>> = {};

  private websocketService = DIContainer.getInstance().getService(
    ServiceName.WEBSOCKET
  );

  private validator = DIContainer.getInstance().getService(
    ServiceName.VALIDATOR
  );

  constructor() {
    const debouncedHandler = debounce(this.inputHandler.bind(this), DELAY_TIME);
    this.view = new UserBlockView((event: Event) => {
      debouncedHandler(event);
    });
    this.getUsers(ResponseTypes.ACTIVE);
    this.getUsers(ResponseTypes.INACTIVE);
    this.websocketService.requestFromServer(ResponseTypes.EXTERNAL_LOGIN, {
      action: (data: unknown) => {
        if (this.validator.validate(ValidatorTypes.userPayload, data)) {
          this.addUser(data.user, "online");
          DIContainer.getInstance()
            .getService(ServiceName.MESSAGE_SERVICE)
            .setNewMessagesCount(data.user.login);
        }
      },
    });
    this.websocketService.requestFromServer(ResponseTypes.EXTERNAL_LOGOUT, {
      action: (data: unknown) => {
        if (this.validator.validate(ValidatorTypes.userPayload, data)) {
          this.addUser(data.user, "offline");
          DIContainer.getInstance()
            .getService(ServiceName.MESSAGE_SERVICE)
            .setNewMessagesCount(data.user.login);
        }
      },
    });
  }

  public getElement(): HTMLDivElement {
    return this.view.getElement();
  }

  private inputHandler(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }
    const value = event.target.value.toLowerCase();
    const filteredUsers = {
      online: [...this.users.online.keys()].filter((login) =>
        login.toLowerCase().includes(value)
      ),
      offline: [...this.users.offline.keys()].filter((login) =>
        login.includes(value)
      ),
    };
    (["online", "offline"] as const).forEach((key) => {
      this.users[key].forEach((element, login) => {
        if (!filteredUsers[key].includes(login)) {
          element.remove();
        } else if (!element.isConnected) {
          this.view.appendUserToList(key, element);
        }
      });
    });
  }

  private addUser(user: User, type: "online" | "offline"): void {
    Object.keys(this.users).forEach((key) => {
      if (key !== type) {
        const element = this.users[key].get(user.login);
        if (element) {
          element.remove();
        }
        this.users[key].delete(user.login);
        return;
      }
      const [userKey, value] = this.view.addUser(user, key);
      this.users[key].set(userKey, value);
    });
  }

  private getUsers(type: UserState): void {
    const key = type === ResponseTypes.ACTIVE ? "online" : "offline";
    this.websocketService.requestToServer(type, null, {
      error: (error: string) => {
        console.error(error);
      },
      action: (data: unknown) => {
        if (this.validator.validate(ValidatorTypes.usersPayload, data)) {
          this.users[key] = this.view.addUsers(data.users, key);
        }
      },
    });
  }
}
