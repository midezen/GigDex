import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { makeStore } from "./lib/store";

export const getRouter = () => {
  const store = makeStore();

  const router = createRouter({
    routeTree,
    context: { store },
    scrollRestoration: true,
  });

  return router;
};
