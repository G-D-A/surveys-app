import type { ReactNode } from "react";
import Providers from "./providers";

// Оборачивает навигацию (монтируется один раз в src/app/_layout.tsx)
export default function Root({ children }: { children: ReactNode }) {
  return <Providers>{children}</Providers>;
}
