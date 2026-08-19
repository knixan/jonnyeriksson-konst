import { ResetPasswordForm } from "@/components/admin/reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 bg-background px-6">
      <h1 className="text-3xl text-foreground">Återställ lösenord</h1>
      <ResetPasswordForm token={token} />
    </div>
  );
}
