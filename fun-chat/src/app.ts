import { Header } from "@/components/header/header";
import { appRoutes } from "@/pages/routes";
import { BUTTON_TEXT } from "@/constants/buttons-constants";
import { ServiceName } from "@/services/di-container/di-container-types";
import { registerServices } from "@/services/services";
import { DIContainer } from "@/services/di-container/di-container";

export function app(): void {
  registerServices();

  const { body } = document;
  const header = new Header().addSettingsButton(BUTTON_TEXT.THEME).getElement();

  const main = document.createElement("main");
  body.append(header, main);

  DIContainer.getInstance()
    .getService(ServiceName.ROUTER)
    .setContainer(main)
    .addRoutes(appRoutes);
}
