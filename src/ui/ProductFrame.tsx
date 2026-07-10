import type { ReactNode } from "react";
import { Header } from "./Header";

type ProductFrameProps = {
  children: ReactNode;
};

export function ProductFrame({ children }: ProductFrameProps) {
  return (
    <div className="product-frame">
      <Header />
      <main className="product-main">{children}</main>
    </div>
  );
}