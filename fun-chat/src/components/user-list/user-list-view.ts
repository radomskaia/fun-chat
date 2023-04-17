import { BaseComponent } from "@/components/base-component.js";
import type { User } from "@/types/user-list-types";
import { StoreController } from "@/Store/store-controller";
import { StoreTypes } from "@/Store/store-types";

export class UserListView extends BaseComponent<"ul"> {
  public constructor() {
    super();
  }

  public addUsers(userList: User[]): Map<string, HTMLLIElement> {
    const usersMap = new Map<string, HTMLLIElement>();
    const currentUser = StoreController.getInstance().getState(
      StoreTypes.USER
    )?.login;
    userList
      .filter((user) => user.login !== currentUser)
      .forEach((user) => {
        const [key, value] = this.addUser(user);
        usersMap.set(key, value);
      });
    return usersMap;
  }

  public addUser(user: User): [string, HTMLLIElement] {
    const li = this.createDOMElement({
      tagName: "li",
      textContent: user.login,
    });
    this.appendElement(li);
    return [user.login, li];
  }

  protected createElement(): HTMLUListElement {
    return this.createDOMElement({
      tagName: "ul",
    });
  }
}
