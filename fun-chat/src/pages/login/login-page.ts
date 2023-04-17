import { LoginPageView } from "@/pages/login/login-page-view";
import { DIContainer } from "@/services/di-container";
import { ServiceName } from "@/types/di-container-types";
import type { Component } from "@/types/router-type";
import { ValidatorTypes } from "@/types/validator-types";

export class LoginPage implements Component {
  private view: LoginPageView;

  private userService = DIContainer.getInstance().getService(
    ServiceName.USER_SERVICE
  );

  constructor() {
    this.view = new LoginPageView((event: SubmitEvent) =>
      this.formHandler(event)
    );
  }

  public getElement(): HTMLDivElement {
    return this.view.getElement();
  }

  protected formHandler(event: SubmitEvent): void {
    event.preventDefault();
    const data = this.view.getFormData();
    const isValid = DIContainer.getInstance()
      .getService(ServiceName.VALIDATOR)
      .validate(ValidatorTypes.authData, data);
    if (isValid) {
      this.userService.login(data);
    }
  }
}
