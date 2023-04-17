import type { ResponseTypes } from "@/types/websocket-types";

export interface User {
  login: string;
  isLogined: boolean;
}

export type UserState = ResponseTypes.ACTIVE | ResponseTypes.INACTIVE;
