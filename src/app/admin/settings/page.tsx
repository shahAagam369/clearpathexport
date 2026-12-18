import { SettingsForm } from "@/components/admin/Small";
import { getSettings } from "@/lib/content";
export default function Settings() { return <SettingsForm initial={getSettings()} />; }
