import type { AuthData } from "@/services/auth-service/auth-types";

export enum GlobalStoreKeys {
  USER = "user",
}

export interface State {
  [GlobalStoreKeys.USER]: AuthData | null;
}
