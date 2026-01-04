import { ProfileSettings } from "@/components/settings/profile-settings"

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">User Details</h3>
        <p className="text-sm text-muted-foreground">
          Update your personal information and contact details.
        </p>
      </div>
      <ProfileSettings />
    </div>
  )
}
