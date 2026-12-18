import { getFaqs } from "@/lib/content";
import { FaqRows } from "./rows";
export default function Faqs() { return <FaqRows rows={getFaqs()} />; }
