import { getCategories } from "@/lib/content";
import { CategoryRow } from "./row";

export default function Categories() {
  const rows = getCategories(true);
  return <CategoryRow rows={rows} />;
}
