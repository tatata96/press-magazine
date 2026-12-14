"use client";

import type { ReactNode } from "react";
import { usePathname } from "../../../i18n/navigation";

type FooterSwitchProps = {
  standard: ReactNode;
  ledger: ReactNode;
};

// Two footer designs are under review: the standard one everywhere, and the
// ledger one on /2. Remove this switch once one design is chosen.
export default function FooterSwitch({ standard, ledger }: FooterSwitchProps) {
  return usePathname() === "/2" ? ledger : standard;
}
