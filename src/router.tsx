import { createBrowserRouter } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Splash } from "./components/Splash";
import { ErrorPage } from "./pages/ErrorPage";

export const router = createBrowserRouter([
  {
    element: <Layout />,
    HydrateFallback: Splash,
    errorElement: <ErrorPage />,
    children: [
      { index: true, lazy: () => import("./pages/Home").then((m) => ({ Component: m.Home })) },
      { path: "characters", lazy: () => import("./pages/Characters").then((m) => ({ Component: m.Characters })) },
      { path: "characters/:slug", lazy: () => import("./pages/CharacterDetail").then((m) => ({ Component: m.CharacterDetail })) },
      { path: "teams", lazy: () => import("./pages/Teams").then((m) => ({ Component: m.Teams })) },
      { path: "compare", lazy: () => import("./pages/Compare").then((m) => ({ Component: m.Compare })) },
      { path: "jutsu", lazy: () => import("./pages/Jutsu").then((m) => ({ Component: m.Jutsu })) },
      { path: "sagas", lazy: () => import("./pages/Sagas").then((m) => ({ Component: m.Sagas })) },
      { path: "about", lazy: () => import("./pages/About").then((m) => ({ Component: m.About })) },
      { path: "contact", lazy: () => import("./pages/Contact").then((m) => ({ Component: m.Contact })) },
      { path: "game", lazy: () => import("./pages/Game").then((m) => ({ Component: m.Game })) },
      { path: "game/seals", lazy: () => import("./pages/games/Seals").then((m) => ({ Component: m.Seals })) },
      { path: "game/guess", lazy: () => import("./pages/games/Guess").then((m) => ({ Component: m.Guess })) },
      { path: "game/kunai", lazy: () => import("./pages/games/Kunai").then((m) => ({ Component: m.Kunai })) },
      { path: "game/showdown", lazy: () => import("./pages/games/Showdown").then((m) => ({ Component: m.Showdown })) },
      { path: "game/match", lazy: () => import("./pages/games/Match").then((m) => ({ Component: m.Match })) },
      { path: "game/trivia", lazy: () => import("./pages/games/Trivia").then((m) => ({ Component: m.Trivia })) },
      { path: "game/ramen", lazy: () => import("./pages/games/Ramen").then((m) => ({ Component: m.Ramen })) },
      { path: "game/clones", lazy: () => import("./pages/games/Clones").then((m) => ({ Component: m.Clones })) },
      { path: "game/quiz", lazy: () => import("./pages/games/Quiz").then((m) => ({ Component: m.Quiz })) },
      { path: "*", lazy: () => import("./pages/NotFound").then((m) => ({ Component: m.NotFound })) },
    ],
  },
]);
