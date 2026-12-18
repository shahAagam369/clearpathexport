import { getCertifications } from "@/lib/content";
import { CertRows } from "./rows";
export default function Certs() { return <CertRows rows={getCertifications(true)} />; }
