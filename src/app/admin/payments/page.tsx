import { getPaymentMethods } from "@/lib/content";
import { PaymentRows } from "./rows";
export default function Payments() { return <PaymentRows rows={getPaymentMethods(true)} />; }
