import { BaseComponent } from "@/components/base-component";
import { TextButton } from "@/components/buttons/text-button";
import { DIContainer } from "@/services/di-container";
import { ServiceName } from "@/types/di-container-types";

export class MainPage extends BaseComponent<"div"> {
  constructor() {
    super();
    this.appendElement(
      new TextButton("LogOut", () => {
        DIContainer.getInstance()
          .getService(ServiceName.LOGIN_SERVICE)
          .logout();
      }).getElement()
    );
  }

  protected createElement(): HTMLDivElement {
    return this.createDOMElement({
      tagName: "div",
    });
  }
}
