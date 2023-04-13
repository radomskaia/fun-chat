import { BaseComponent } from "@/components/base-component";
import { BaseForm } from "@/components/form/base-form";

export class LoginPage extends BaseComponent<"div"> {
  constructor() {
    super();
    this.appendElement(new BaseForm().getElement());
  }

  protected createElement(): HTMLDivElement {
    return this.createDOMElement({
      tagName: "div",
    });
  }
}
