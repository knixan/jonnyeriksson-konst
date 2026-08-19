"use client";

import { useState } from "react";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}/admin/aterstall-losenord`,
    });
    setSubmitting(false);
    setSent(true);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 bg-background px-6">
      <h1 className="text-3xl text-foreground">Glömt lösenord</h1>
      {sent ? (
        <p className="text-sm text-muted-foreground">
          Om e-postadressen finns registrerad har vi skickat en länk för att
          återställa lösenordet.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">E-post</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <Button type="submit" variant="cta" disabled={submitting}>
            {submitting ? "Skickar…" : "Skicka återställningslänk"}
          </Button>
        </form>
      )}
      <Link
        href="/admin/login"
        className="text-sm text-muted-foreground underline hover:text-foreground"
      >
        Tillbaka till inloggning
      </Link>
    </div>
  );
}
