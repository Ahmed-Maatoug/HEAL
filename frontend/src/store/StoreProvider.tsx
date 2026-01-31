"use client";

import { useMemo } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "./store";
import { setReduxStore } from "@/lib/apollo/client";

let store: AppStore | undefined;

export function getStore(): AppStore {
  if (!store) {
    store = makeStore();
    // Register store with GraphQL client for token access
    setReduxStore(store);
  }
  return store;
}

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = useMemo(() => getStore(), []);

  return <Provider store={store}>{children}</Provider>;
}
