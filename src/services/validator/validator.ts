import { ZERO } from "@/constants/constants";
import type { Injectable } from "@/services/di-container/di-container-types";
import { ServiceName } from "@/services/di-container/di-container-types";
import type { TypesForValidator } from "@/services/validator/validator-types";
import { ValidatorTypes } from "@/services/validator/validator-types";
import type { AuthData } from "@/services/auth-service/auth-types";
import type { User } from "@/types/user-list-types";
import type {
  UserPayload,
  UsersPayload,
} from "@/services/websocket/websocket-types";
import type {
  Message,
  MessagePayload,
  MessagesPayload,
  MessageStatus,
} from "@/services/message-service/message-types";

export class Validator implements Injectable {
  public name = ServiceName.VALIDATOR;

  private privateTypes = {
    object: ValidatorTypes.object,
    string: ValidatorTypes.string,
    number: ValidatorTypes.number,
    boolean: ValidatorTypes.boolean,
  };

  private typesConfig = {
    [ValidatorTypes.object]: this.isObject.bind(this),
    [ValidatorTypes.string]: this.isString.bind(this),
    [ValidatorTypes.number]: this.isNumber.bind(this),
    [ValidatorTypes.boolean]: this.isBoolean.bind(this),
    [ValidatorTypes.authData]: this.isAuthData.bind(this),
    [ValidatorTypes.usersPayload]: this.isUsersPayload.bind(this),
    [ValidatorTypes.userPayload]: this.isUserPayload.bind(this),
    [ValidatorTypes.message]: this.isMessage.bind(this),
    [ValidatorTypes.messagePayload]: this.isMessagePayload.bind(this),
    [ValidatorTypes.messagesPayload]: this.isMessagesPayload.bind(this),
    [ValidatorTypes.isReadedStatusPayload]:
      this.isReadedStatusPayload.bind(this),
    [ValidatorTypes.isDeliveredStatusPayload]:
      this.isDeliveredStatusPayload.bind(this),
    [ValidatorTypes.isEditedStatusPayload]:
      this.isEditedStatusPayload.bind(this),
    [ValidatorTypes.isDeletedStatusPayload]:
      this.isDeletedStatusPayload.bind(this),
  };

  private static isArrayOf<T>(
    value: unknown,
    check: (item: unknown) => item is T
  ): value is T[] {
    return Array.isArray(value) && value.every((element) => check(element));
  }

  public validate<T extends ValidatorTypes>(
    typeName: T,
    value: unknown
  ): value is TypesForValidator[T] {
    return this.typesConfig[typeName](value);
  }

  private isObject(value: unknown): value is object {
    return typeof value === this.privateTypes.object && value !== null;
  }

  private isString(value: unknown): value is string {
    return typeof value === this.privateTypes.string;
  }

  private isNumber(value: unknown): value is number {
    return typeof value === this.privateTypes.number;
  }

  private isBoolean(value: unknown): value is boolean {
    return typeof value === this.privateTypes.boolean;
  }

  private hasProperties<K extends string>(
    value: unknown,
    ...keys: K[]
  ): value is Record<K, unknown> {
    return this.isObject(value) && keys.every((key) => key in value);
  }

  private isPositiveNumber(value: unknown): value is number {
    return this.isNumber(value) && value >= ZERO;
  }

  private isAuthData(value: unknown): value is AuthData {
    if (!this.hasProperties(value, "login", "password")) {
      return false;
    }
    return this.isString(value.login) && this.isString(value.password);
  }

  private isUserData(value: unknown): value is User {
    if (!this.hasProperties(value, "login", "isLogined")) {
      return false;
    }
    return this.isString(value.login) && this.isBoolean(value.isLogined);
  }

  private isUserPayload(value: unknown): value is UserPayload {
    if (!this.hasProperties(value, "user")) {
      return false;
    }
    return this.isUserData(value.user);
  }

  private isUsersPayload(value: unknown): value is UsersPayload {
    if (!this.hasProperties(value, "users")) {
      return false;
    }
    return Validator.isArrayOf(value.users, this.isUserData.bind(this));
  }

  private isMessage(value: unknown): value is Message {
    if (
      !this.hasProperties(
        value,
        "id",
        "from",
        "to",
        "text",
        "datetime",
        "status"
      )
    ) {
      return false;
    }
    const isString = [value.id, value.from, value.to, value.text];
    return (
      isString.every(this.isString.bind(this)) &&
      this.isPositiveNumber(value.datetime) &&
      this.isMessageStatus(value.status)
    );
  }

  private isReadedStatusPayload(
    value: unknown
  ): value is MessagePayload<Pick<Message, "id" | "status">> {
    return this.isStatusPayload(value) && this.isReadedStatus(value.status);
  }

  private isDeliveredStatusPayload(
    value: unknown
  ): value is MessagePayload<Pick<Message, "id" | "status">> {
    return this.isStatusPayload(value) && this.isDeliveredStatus(value.status);
  }

  private isDeletedStatusPayload(
    value: unknown
  ): value is MessagePayload<Pick<Message, "id" | "status">> {
    return this.isStatusPayload(value) && this.isDeletedStatus(value.status);
  }

  private isEditedStatusPayload(
    value: unknown
  ): value is MessagePayload<Pick<Message, "id" | "status" | "text">> {
    return (
      this.isStatusPayload(value) &&
      this.isEditedStatus(value.status) &&
      this.hasProperties(value, "text") &&
      this.isString(value.text)
    );
  }

  private isStatusPayload(
    value: unknown
  ): value is Pick<Message, "id" | "status"> {
    if (!this.hasProperties(value, "message")) {
      return false;
    }
    if (!this.hasProperties(value.message, "status")) {
      return false;
    }

    return this.isMessageStatus(value.message.status);
  }

  private isMessageStatus(value: unknown): value is MessageStatus {
    return (
      this.isReadedStatus(value) &&
      this.isDeliveredStatus(value) &&
      this.isEditedStatus(value)
    );
  }

  private isReadedStatus(
    value: unknown
  ): value is Pick<MessageStatus, "isReaded"> {
    if (!this.hasProperties(value, "isReaded")) {
      return false;
    }
    return this.isBoolean(value.isReaded);
  }

  private isDeletedStatus(
    value: unknown
  ): value is Pick<MessageStatus, "isDeleted"> {
    if (!this.hasProperties(value, "isDeleted")) {
      return false;
    }
    return this.isBoolean(value.isDeleted);
  }

  private isDeliveredStatus(
    value: unknown
  ): value is Pick<MessageStatus, "isDelivered"> {
    if (!this.hasProperties(value, "isDelivered")) {
      return false;
    }
    return this.isBoolean(value.isDelivered);
  }

  private isEditedStatus(
    value: unknown
  ): value is Pick<MessageStatus, "isEdited"> {
    if (!this.hasProperties(value, "isEdited")) {
      return false;
    }
    return this.isBoolean(value.isEdited);
  }

  private isMessagePayload(value: unknown): value is MessagesPayload {
    if (!this.hasProperties(value, "message")) {
      return false;
    }
    return this.isMessage(value.message);
  }

  private isMessagesPayload(
    value: unknown
  ): value is MessagePayload<Message[]> {
    if (!this.hasProperties(value, "messages")) {
      return false;
    }
    return Validator.isArrayOf(value.messages, this.isMessage.bind(this));
  }
}
