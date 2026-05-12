import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/layout/TopBar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Shield, Smartphone, Building2, User } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .single();

  const { data: membership } = await supabase
    .from("memberships")
    .select("role, organization_id, organizations(name, slug, plan)")
    .eq("user_id", user!.id)
    .single();

  const org = membership?.organizations as { name?: string; slug?: string; plan?: string } | null;

  return (
    <div className="flex flex-col min-h-screen">
      <TopBar title="Settings" userDisplayName={profile?.display_name} />

      <div className="flex-1 overflow-auto">
        <div className="max-w-2xl mx-auto px-5 py-6">
          <Tabs defaultValue="profile">
            <TabsList className="mb-6">
              <TabsTrigger value="profile">
                <User className="h-3.5 w-3.5 mr-1.5" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="organisation">
                <Building2 className="h-3.5 w-3.5 mr-1.5" />
                Organisation
              </TabsTrigger>
              <TabsTrigger value="pwa">
                <Smartphone className="h-3.5 w-3.5 mr-1.5" />
                Install app
              </TabsTrigger>
              <TabsTrigger value="privacy">
                <Shield className="h-3.5 w-3.5 mr-1.5" />
                Data &amp; privacy
              </TabsTrigger>
            </TabsList>

            {/* Profile */}
            <TabsContent value="profile">
              <section className="rounded-sm border border-materna-border bg-card p-5 space-y-4">
                <h2 className="text-sm font-semibold">Clinician profile</h2>
                <Separator />
                <div className="space-y-3 text-sm">
                  <Row label="Email" value={user?.email ?? "—"} />
                  <Row label="Display name" value={profile?.display_name ?? "Not set"} />
                  <Row label="Title / role" value={profile?.title ?? "Not set"} />
                  <Row label="Organisation role" value={membership?.role ?? "—"} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Profile editing coming in a future release. Contact your administrator to update credentials.
                </p>
              </section>
            </TabsContent>

            {/* Organisation */}
            <TabsContent value="organisation">
              <section className="rounded-sm border border-materna-border bg-card p-5 space-y-4">
                <h2 className="text-sm font-semibold">Organisation</h2>
                <Separator />
                <div className="space-y-3 text-sm">
                  <Row label="Name" value={org?.name ?? "—"} />
                  <Row label="Slug" value={org?.slug ?? "—"} mono />
                  <Row label="Plan" value={org?.plan ?? "—"} />
                  <Row label="Your role" value={membership?.role ?? "—"} />
                </div>
                <div className="pt-2 p-3 rounded-sm bg-blue-50 border border-blue-200 text-xs text-blue-700">
                  To manage team members, billing, or organisation settings, contact your Materna administrator.
                </div>
              </section>
            </TabsContent>

            {/* PWA Install */}
            <TabsContent value="pwa">
              <section className="rounded-sm border border-materna-border bg-card p-5 space-y-4">
                <h2 className="text-sm font-semibold">Install Materna</h2>
                <Separator />
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Materna can be installed as a progressive web app (PWA) for faster access and offline shell support.
                </p>

                <div className="space-y-3">
                  <InstallStep
                    platform="Chrome / Edge (Desktop)"
                    steps={[
                      "Click the install icon (⊕) in the browser address bar",
                      'Or open the browser menu and select "Install Materna"',
                      "The app will open in its own window",
                    ]}
                  />
                  <InstallStep
                    platform="Safari (iPhone / iPad)"
                    steps={[
                      'Tap the Share button (□↑) at the bottom of the screen',
                      'Scroll and tap "Add to Home Screen"',
                      'Tap "Add" to confirm',
                    ]}
                  />
                  <InstallStep
                    platform="Chrome (Android)"
                    steps={[
                      'Tap the three-dot menu (⋮) in the top right',
                      'Tap "Add to Home screen" or "Install app"',
                      "Confirm by tapping Add",
                    ]}
                  />
                </div>

                <div className="p-3 rounded-sm bg-stone-50 border border-stone-200 text-xs text-muted-foreground">
                  Materna is desktop-first. The PWA works on mobile and tablet but is optimised for a full-width clinical workstation display.
                </div>
              </section>
            </TabsContent>

            {/* Privacy */}
            <TabsContent value="privacy">
              <section className="rounded-sm border border-materna-border bg-card p-5 space-y-4">
                <h2 className="text-sm font-semibold">Data &amp; privacy</h2>
                <Separator />

                <div className="space-y-4 text-sm">
                  <PrivacyItem
                    title="Clinical note storage"
                    body="Notes submitted through Materna are stored securely in your organisation's Supabase database. Data is scoped to your organisation via Row Level Security policies. Notes are not used for AI model training."
                  />
                  <PrivacyItem
                    title="AI processing"
                    body="Note text is sent to your configured OpenAI-compatible API endpoint for extraction and analysis. Ensure your organisation has appropriate data processing agreements in place with your AI provider before submitting identifiable patient data."
                  />
                  <PrivacyItem
                    title="Access logging"
                    body="All case interactions are recorded in an append-only audit log within your organisation's database. These logs support clinical governance and cannot be deleted."
                  />
                  <PrivacyItem
                    title="No anonymous data sharing"
                    body="Materna does not share case data, extracted entities, or audit events with third parties outside your configured infrastructure."
                  />
                </div>

                <div className="p-3 rounded-sm bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  <strong>Important:</strong> Materna is a clinical decision support tool. It has not been validated as a medical device under MDR/FDA frameworks. Your organisation is responsible for ensuring appropriate clinical governance before use in live patient care settings.
                </div>
              </section>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex gap-4 items-baseline">
      <span className="text-xs text-muted-foreground w-32 shrink-0">{label}</span>
      <span className={mono ? "font-mono text-xs" : ""}>{value}</span>
    </div>
  );
}

function InstallStep({ platform, steps }: { platform: string; steps: string[] }) {
  return (
    <div className="p-3 rounded-sm border border-materna-border">
      <p className="text-xs font-semibold mb-2">{platform}</p>
      <ol className="space-y-1">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-2 text-xs text-muted-foreground">
            <span className="shrink-0 text-materna-rose font-medium">{i + 1}.</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}

function PrivacyItem({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <p className="font-medium mb-1">{title}</p>
      <p className="text-xs text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}
