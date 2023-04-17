import type { ResponseTypes } from "@/services/websocket/websocket-types";

export interface User {
  login: string;
  isLogined: boolean;
}

export type UserState = ResponseTypes.ACTIVE | ResponseTypes.INACTIVE;
