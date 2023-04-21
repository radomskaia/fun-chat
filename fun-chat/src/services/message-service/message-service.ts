import type { Injectable } from "@/services/di-container/di-container-types";
import { ServiceName } from "@/services/di-container/di-container-types";
import { DIContainer } from "@/services/di-container/di-container";
import { ResponseTypes } from "@/services/websocket/websocket-types";
import { MessageHistoryStore } from "@/services/message-service/message-store/message-history-store";
import { ValidatorTypes } from "@/services/validator/validator-types";
import type {
  Message,
  StatusValidatorType,
} from "@/services/message-service/message-types";
import {
  MessagesStateActions,
  MessagesStateKeys,
} from "@/services/message-service/message-types";
import { MessageCountStore } from "@/services/message-service/message-store/message-count-store";
import { EMPTY_STRING, ONE, ZERO } from "@/constants/constants";
import { STATUS_TYPES } from "@/services/message-service/message-constants";

export class MessageService implements Injectable {
  public name = ServiceName.MESSAGE_SERVICE;

  private historyStore = MessageHistoryStore.getInstance();

  private countStore = MessageCountStore.getInstance();

  private websocketService;

  private validator;

  private readonly messageSubscriptionsConfig = {
    [STATUS_TYPES.READ]: {
      type: ResponseTypes.READ,
      config: {
        validator: ValidatorTypes.isReadedStatusPayload,
        actionType: MessagesStateActions.READED_MESSAGE,
      },
    },
    [STATUS_TYPES.DELIVER]: {
      type: ResponseTypes.DELIVER,
      config: {
        validator: ValidatorTypes.isDeliveredStatusPayload,
        actionType: MessagesStateActions.DELIVER_MESSAGE,
      },
    },
    [STATUS_TYPES.DELETE]: {
      type: ResponseTypes.DELETE,
      config: {
        validator: ValidatorTypes.isDeletedStatusPayload,
        actionType: MessagesStateActions.DELETE_MESSAGE,
      },
    },
    [STATUS_TYPES.EDIT]: {
      type: ResponseTypes.EDIT,
      config: {
        validator: ValidatorTypes.isEditedStatusPayload,
        actionType: MessagesStateActions.EDIT_MESSAGE,
      },
    },
  } as const;

  constructor() {
    const diContainer = DIContainer.getInstance();

    this.websocketService = diContainer.getService(ServiceName.WEBSOCKET);
    this.validator = diContainer.getService(ServiceName.VALIDATOR);

    this.subscribeToMessages();
  }

  public sendMessage(message: string, recipientLogin: string): void {
    const data = {
      message: {
        to: recipientLogin,
        text: message,
      },
    };
    this.websocketService.requestToServer(ResponseTypes.MESSAGE, data, {
      action: this.sendMessageHandler.bind(this),
      error: (error: string) => console.error(error),
    });
  }

  public getMessagesHistory(
    recipientLogin: string,
    callback: (data: Message[]) => void
  ): void {
    this.historyStore.dispatch({
      type: MessagesStateActions.CLEAR_DIALOG,
      payload: [],
    });
    const data = {
      user: {
        login: recipientLogin,
      },
    };
    this.websocketService.requestToServer(ResponseTypes.HISTORY, data, {
      action: (response: unknown): void => {
        if (
          !this.validator.validate(ValidatorTypes.messagesPayload, response)
        ) {
          return;
        }
        this.historyStore.dispatch({
          type: MessagesStateActions.SET_MESSAGES,
          payload: response.messages,
        });
        callback(response.messages);
      },
      error: (error: string) => console.error(error),
    });
  }

  public changeMessageStatus(
    messageId: string,
    status: keyof typeof STATUS_TYPES,
    callback?: (data: Pick<Message, "id" | "status">) => void
  ): void {
    const data = {
      message: {
        id: messageId,
      },
    };
    const login = this.historyStore.getState(
      MessagesStateKeys.DIALOG_ID
    )?.login;
    if (login && status === STATUS_TYPES.READ) {
      this.countStore.dispatch({
        type: login,
        payload: ZERO,
      });
    }
    this.websocketService.requestToServer(ResponseTypes[status], data, {
      action: (response: unknown): void => {
        if (!this.validator.validate(ValidatorTypes.messagePayload, response)) {
          return;
        }
        if (callback) {
          callback(response.message);
        }
      },
      error: (error: string) => console.error(error),
    });
  }

  public setNewMessagesCount(recipientLogin: string): void {
    this.getMessagesHistory(recipientLogin, (data: Message[]): void => {
      const newMessages = data.filter(
        (message: Message) =>
          !message.status.isReaded && message.from === recipientLogin
      );
      this.countStore.dispatch({
        type: recipientLogin,
        payload: newMessages.length,
      });
    });
  }

  private sendMessageHandler(data: unknown): void {
    if (!this.validator.validate(ValidatorTypes.messagePayload, data)) {
      return;
    }
    this.historyStore.dispatch({
      type: MessagesStateActions.ADD_MESSAGE,
      payload: [data.message.id, data.message],
    });
  }

  private newMessageHandler(data: unknown): void {
    if (!this.validator.validate(ValidatorTypes.messagePayload, data)) {
      return;
    }
    const dialogID = this.historyStore.getState(
      MessagesStateKeys.DIALOG_ID
    )?.login;
    if (data.message.from === dialogID) {
      this.historyStore.dispatch({
        type: MessagesStateActions.ADD_MESSAGE,
        payload: [data.message.id, data.message],
      });
      this.changeMessageStatus(data.message.id, STATUS_TYPES.READ);
    } else {
      const key = data.message.from;
      const count = this.countStore.getState();
      if (count[key]) {
        this.countStore.dispatch({ type: key, payload: count[key] + ONE });
      } else {
        this.countStore.dispatch({ type: key, payload: ONE });
      }
    }
  }

  private subscribeToMessages(): void {
    this.websocketService.requestFromServer(ResponseTypes.MESSAGE, {
      action: this.newMessageHandler.bind(this),
    });

    Object.values(this.messageSubscriptionsConfig).forEach(
      ({ type, ...config }) => {
        this.websocketService.requestFromServer(type, {
          action: (data: unknown) =>
            this.changeStatusHandler(data, config.config),
        });
      }
    );
  }

  private changeStatusHandler(
    data: unknown,
    { validator, actionType }: StatusValidatorType
  ): void {
    if (!this.validator.validate(validator, data)) {
      return;
    }
    const messageState = this.historyStore.getState(MessagesStateKeys.MESSAGES);

    if (!messageState.has(data.message.id)) {
      return;
    }

    if (actionType === MessagesStateActions.DELETE_MESSAGE) {
      this.historyStore.dispatch({
        type: MessagesStateActions.DELETE_MESSAGE,
        payload: data.message.id,
      });
      return;
    }

    if (actionType === MessagesStateActions.EDIT_MESSAGE) {
      this.historyStore.dispatch({
        type: MessagesStateActions.EDIT_MESSAGE,
        payload: {
          message: {
            id: data.message.id,
            status: data.message.status,
            text: "text" in data.message ? data.message.text : EMPTY_STRING,
          },
        },
      });
      return;
    }

    this.historyStore.dispatch({
      type: actionType,
      payload: data,
    });
  }
}
