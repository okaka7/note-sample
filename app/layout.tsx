import type { ReactNode } from "react";
import "./notes.css";

export const metadata = { title: "Note Sample" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="ja"><body>{children}</body></html>;
}
