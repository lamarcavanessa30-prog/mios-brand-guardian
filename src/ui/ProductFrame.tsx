import type { ReactNode } from "react";
import { Header } from "./Header";

type ProductFrameProps = {
  children: ReactNode;
  activeNavItem: "new-check" | "calibration";
  onNewCheck: () => void;
  onCalibration: () => void;
};

export function ProductFrame({
  children,
  activeNavItem,
  onNewCheck,
  onCalibration,
}: ProductFrameProps) {
  return (
    <div className="product-frame">
      <Header
        activeItem={activeNavItem}
        onNewCheck={onNewCheck}
        onCalibration={onCalibration}
      />
      <main className="product-main">{children}</main>
    </div>
  );
}
