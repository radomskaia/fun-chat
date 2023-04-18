import type { Component } from "@/services/router/router-type.js";
import { UserItemView } from "@/components/user-item/user-item-view";
import { MessageCountStore } from "@/services/message-service/message-count-store";
import { ZERO } from "@/constants/constants";

export class UserItem implements Component {
  private view;

  constructor(login: string) {
    this.view = new UserItemView(login);

    MessageCountStore.getInstance().subscribe((state) => {
      console.info(state);
      const count = state[login];
      if (!count) {
        return;
      }
      if (count === ZERO) {
        this.view.removeCounter();
      } else {
        this.view.addCounter(count);
      }
    }, login);
  }

  public getElement(): HTMLLIElement {
    return this.view.getElement();
  }
}
