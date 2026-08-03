import { SectionHeader } from "@/components/orion/section-header";
import { SettingsTabs } from "@/components/orion/settings-tabs";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <SectionHeader
        as="h1"
        title="Settings"
        description="Business details, team access, billing, and the controls that protect your account."
      />
      <SettingsTabs />
    </div>
  );
}
