import { NotFound } from "@/pages/not-found";
import { PAGE_PATH } from "@/constants/constants";
import { LoginPage } from "@/pages/login/login-page";
import type { ComponentConstructor } from "@/services/router/router-type";
import { MainPage } from "@/pages/main/main-page";
import { About } from "@/pages/about";

export const appRoutes = new Map<string, ComponentConstructor>([
  [PAGE_PATH.LOGIN, LoginPage],
  [PAGE_PATH.NOT_FOUND, NotFound],
  [PAGE_PATH.MAIN, MainPage],
  [PAGE_PATH.ABOUT, About],
]);
