"use client";

import {
  createContext,
  useContext,
  type ComponentProps,
  type ReactNode,
} from "react";

const defaultAppUrl = "https://learn.makanapp.org";
const AppUrl = createContext(defaultAppUrl);

export function AppEntryProvider({
  url,
  children,
}: {
  url?: string;
  children: ReactNode;
}) {
  return (
    <AppUrl.Provider value={url || defaultAppUrl}>
      {children}
    </AppUrl.Provider>
  );
}

export function AppEntryLink(props: Omit<ComponentProps<"a">, "href">) {
  return <a {...props} href={useContext(AppUrl)} />;
}
