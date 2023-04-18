import type { Component } from "@/services/router/router-type";
import { MessageBlockView } from "@/components/message-block/message-block-view";
import { DIContainer } from "@/services/di-container/di-container";
import { ServiceName } from "@/services/di-container/di-container-types";
import type {
  Action,
  Observer,
} from "@/services/event-emitter/event-emitter-types";
import { ActionType } from "@/services/event-emitter/event-emitter-types";
import { ValidatorTypes } from "@/services/validator/validator-types";
// import { MessageHistoryStore } from "@/services/message-service/message-history-store";
// import { MessagesStateKeys } from "@/services/message-service/message-types";

export class MessageBlock implements Component, Observer {
  private view;

  private eventEmitter = DIContainer.getInstance().getService(
    ServiceName.EVENT_EMITTER
  );

  private messageService = DIContainer.getInstance().getService(
    ServiceName.MESSAGE_SERVICE
  );

  private validator = DIContainer.getInstance().getService(
    ServiceName.VALIDATOR
  );

  constructor() {
    this.view = new MessageBlockView();

    this.eventEmitter.subscribe(ActionType.openChat, this);
    // MessageHistoryStore.getInstance().subscribe(() => {
    //   const messages = MessageHistoryStore.getInstance().getState();
    //   this.view.addMessages(messages[MessagesStateKeys.MESSAGES]);
    // });
  }

  public update(event: Action): void {
    if (
      !(
        event.type === ActionType.openChat &&
        this.validator.validate(ValidatorTypes.string, event.data)
      )
    ) {
      return;
    }
    const login = event.data;
    this.view.createBlock(login, (submitEvent: SubmitEvent) => {
      submitEvent.preventDefault();
      const data = this.view.getFormData();
      this.messageService.sendMessage(data, login);
    });

    this.messageService.getMessagesHistory(
      login,
      this.view.addMessages.bind(this.view)
    );
  }

  public getElement(): HTMLDivElement {
    return this.view.getElement();
  }
}
