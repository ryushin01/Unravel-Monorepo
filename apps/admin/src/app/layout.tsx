import type { ReactNode } from "react";
import { RootLayout } from "@/_app";

export { metadata, viewport } from "@/_app";

export default function Layout({ children }: { children: ReactNode }) {
  return <RootLayout>{children}</RootLayout>;
}
