import homeIndex from "../pages/home/home.index.ts";
import noPageFoundIndex from "../pages/noPageFound/noPageFound.index.ts";
import { login } from "../pages/user/login.example.ts";
import { logout } from "../pages/user/logout.example.ts";
import { register } from "../pages/user/register.example.ts";
import { classlistAll } from "../pages/todo/todoall.index.ts";

type RouteParams = {
  path: string; 
  linkLabel?: string;
  content: any;
  isAuthenticated?: boolean;
};

const routes: RouteParams[] = [
  {
    path: "/",
    linkLabel: "Home",
    content: homeIndex,
  },
  {
    path: "/login",
    linkLabel: "Login",
    content: login,
  },
  {
    path: "/register",
    linkLabel: "Sign Up",
    content: register,
  },
  {
    path: "/logout",
    linkLabel: "Logout",
    content: logout,
  },
  {
    path: "/todo",
    linkLabel: "To-Do-List",
    content: classlistAll,
    isAuthenticated: true,
  },
  {
    path: "/404",
    linkLabel: "404",
    content: noPageFoundIndex,
  },
];

export default routes;
