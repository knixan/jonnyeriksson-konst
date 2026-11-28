import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { requireAdminPage } from "@/lib/require-session";

export default async function AdminSettingsPage() {
  await requireAdminPage();
  return (
    <div className="flex max-w-2xl flex-col gap-10">
      <div>
        <h1 className="text-3xl text-foreground">Inställningar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Byt lösenordet för ditt admin-konto.
        </p>
      </div>

      <ChangePasswordForm />
    </div>
  );
}
