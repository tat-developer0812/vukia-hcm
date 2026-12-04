import Blossom from "./Blossom";
import Pine from "./Pine";
import type { SeasonTheme } from "@/lib/season-shared";

/** Trang trí theo mùa: Noel = cành thông, khai xuân = hoa đào, còn lại = hoa mai. */
export default function SeasonDecor({ theme, className, flip }: { theme: SeasonTheme; className?: string; flip?: boolean }) {
  if (theme === "noel") return <Pine className={className} flip={flip} />;
  return <Blossom kind={theme === "khai-xuan" ? "dao" : "mai"} className={className} flip={flip} />;
}
