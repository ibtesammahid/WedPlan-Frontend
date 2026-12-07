"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarDays,
  Camera,
  Mail,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers";
import DashboardHeader from "@/components/dashboard-header";
import { useApi } from "@/hooks/use-api";
import { api, uploadImage } from "@/lib/api";
import { formatDate, titleCase } from "@/lib/utils";
import Avatar from "@/components/ui/avatar";
import Badge from "@/components/ui/badge";
import Button, { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import EmptyState from "@/components/ui/empty-state";
import { Field, Input } from "@/components/ui/input";
import PageLoader from "@/components/ui/page-loader";
import type { ApiResponse, User } from "@/types";

type ProfileField = "name" | "businessName" | "image";

interface ProfileFormState {
  name: string;
  businessName: string;
  image: string;
}

interface ProfileErrors {
  name?: string;
  businessName?: string;
  image?: string;
  form?: string;
}

interface ProfileFormProps {
  profile: User;
  user: User | null;
  onSaved: (user: User) => void;
  refetch: () => Promise<unknown> | void;
}

function ProfileForm({ profile, user, onSaved, refetch }: ProfileFormProps) {
  const [form, setForm] = useState<ProfileFormState>({
    name: profile.name || "",
    businessName: profile.businessName || "",
    image: profile.image || "",
  });
  const [preview, setPreview] = useState(profile.image || "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<ProfileErrors>({});

  const role = profile.role || user?.role || "customer";
  const isVendor = role === "vendor";
  const plan = profile.subscriptionPlan || "free";
  const isPremium = isVendor && plan === "premium";
  const email = profile.email || user?.email || "";
  const memberSince = profile.createdAt || user?.createdAt;

  function updateField(field: ProfileField, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field] || errors.form) {
      setErrors((current) => ({ ...current, [field]: "", form: "" }));
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      toast.error("Please choose an image smaller than 4 MB.");
      event.target.value = "";
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    event.target.value = "";
  }

  function removePhoto() {
    setImageFile(null);
    setPreview("");
    setForm((current) => ({ ...current, image: "" }));
  }

  function resetForm() {
    setForm({
      name: profile.name || "",
      businessName: profile.businessName || "",
      image: profile.image || "",
    });
    setPreview(profile.image || "");
    setImageFile(null);
    setErrors({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    if (name.length < 2) {
      setErrors({ name: "Please enter your full name (at least 2 characters)." });
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      let image = form.image;
      if (imageFile) {
        image = await uploadImage(imageFile);
      }

      const body: { name: string; image: string; businessName?: string } = { name, image };
      if (isVendor) {
        body.businessName = form.businessName.trim();
      }

      const result = (await api("/users/me", { method: "PATCH", body })) as ApiResponse<User>;
      const updated = result.data;

      setForm({
        name: updated.name || name,
        businessName: updated.businessName || "",
        image: updated.image || "",
      });
      setPreview(updated.image || "");
      setImageFile(null);
      onSaved(updated);

      toast.success("Your profile has been updated.");
      await refetch();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save your profile.";
      setErrors({ form: message });
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <Card>
        <CardHeader>
          <h2 className="font-display text-2xl">Personal details</h2>
          <p className="text-sm text-ink-soft">
            Keep your details up to date so couples and vendors know who they are talking to.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar src={preview} name={form.name || user?.name || ""} size="xl" />
              <div>
                <div className="flex flex-wrap gap-2">
                  <label
                    htmlFor="profile-photo"
                    className={buttonClasses({ variant: "outline", size: "sm", className: "cursor-pointer" })}
                  >
                    <Camera className="size-3.5" /> {preview ? "Change photo" : "Upload photo"}
                  </label>
                  <input
                    id="profile-photo"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleFileChange}
                  />
                  {preview && (
                    <Button type="button" variant="ghost" size="sm" onClick={removePhoto}>
                      <Trash2 className="size-3.5" /> Remove
                    </Button>
                  )}
                </div>
                <p className="mt-2 text-xs text-ink-soft/80">
                  JPG or PNG, up to 4 MB. A friendly face helps people recognise you.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="profile-name" required error={errors.name}>
                <Input
                  id="profile-name"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </Field>

              {isVendor ? (
                <Field
                  label="Business name"
                  htmlFor="profile-business"
                  hint="Shown to couples on your service listings."
                >
                  <Input
                    id="profile-business"
                    value={form.businessName}
                    onChange={(event) => updateField("businessName", event.target.value)}
                    placeholder="e.g. Rose & Vine Studio"
                  />
                </Field>
              ) : (
                <div className="rounded-xl border border-dashed border-line bg-cream/50 p-4 text-xs text-ink-soft">
                  Business names are only shown on vendor accounts. Couples see your name when you
                  send a booking request.
                </div>
              )}

              <Field
                label="Email address"
                htmlFor="profile-email"
                hint="Used for sign-in. Contact support if it needs to change."
              >
                <Input id="profile-email" value={email} disabled readOnly />
              </Field>

              <Field label="Account role" htmlFor="profile-role">
                <Input id="profile-role" value={titleCase(role)} disabled readOnly />
              </Field>

              {isVendor && (
                <Field
                  label="Subscription plan"
                  htmlFor="profile-plan"
                  hint={isPremium ? "Premium is active on your account." : "The free plan allows up to 3 active services."}
                >
                  <Input id="profile-plan" value={isPremium ? "Premium" : "Free"} disabled readOnly />
                </Field>
              )}
            </div>

            {errors.form && (
              <p className="rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
                {errors.form}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <p className="text-xs text-ink-soft">
                Your email, role and plan are managed by WedPlan.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="ghost" onClick={resetForm} disabled={saving}>
                  Reset
                </Button>
                <Button type="submit" loading={saving}>
                  Save changes
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <h2 className="font-display text-2xl">Account details</h2>
            <p className="text-sm text-ink-soft">
              Read-only information linked to your WedPlan account.
            </p>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-rose-light text-rose-dark">
                  <Mail className="size-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs uppercase tracking-wide text-ink-soft">Email</dt>
                  <dd className="mt-0.5 break-all font-medium">{email || "—"}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-rose-light text-rose-dark">
                  <UserRound className="size-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs uppercase tracking-wide text-ink-soft">Role</dt>
                  <dd className="mt-1">
                    <Badge tone="ink">{titleCase(role)}</Badge>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-rose-light text-rose-dark">
                  <CalendarDays className="size-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs uppercase tracking-wide text-ink-soft">Member since</dt>
                  <dd className="mt-0.5 font-medium">{formatDate(memberSince)}</dd>
                </div>
              </div>

              {isPremium && (
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#fbf4e4] text-[#8a6a24]">
                    <BadgeCheck className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs uppercase tracking-wide text-ink-soft">
                      Premium until
                    </dt>
                    <dd className="mt-0.5 font-medium">{formatDate(profile.subscriptionExpiresAt)}</dd>
                  </div>
                </div>
              )}

              {profile.isBlocked && (
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-cream-dark text-ink-soft">
                    <ShieldCheck className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs uppercase tracking-wide text-ink-soft">Status</dt>
                    <dd className="mt-1">
                      <Badge tone="neutral">Account restricted</Badge>
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            <p className="mt-5 rounded-xl bg-cream px-3.5 py-2.5 text-xs text-ink-soft">
              Need to change your email or role? Contact WedPlan support and we will help.
            </p>
          </CardContent>
        </Card>

        {isVendor && (
          <Card>
            <CardHeader>
              <h2 className="font-display text-2xl">Subscription</h2>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-ink-soft">Current plan</span>
                <Badge tone={isPremium ? "gold" : "neutral"}>
                  {isPremium && <BadgeCheck className="size-3" />}
                  {isPremium ? "Premium" : "Free"}
                </Badge>
              </div>

              {isPremium ? (
                <p className="mt-3 text-sm text-ink-soft">
                  Premium is active until{" "}
                  <strong className="text-ink">{formatDate(profile.subscriptionExpiresAt)}</strong>.
                </p>
              ) : (
                <>
                  <p className="mt-3 text-sm text-ink-soft">
                    The free plan allows up to 3 active services.
                  </p>
                  <Link
                    href="/dashboard/vendor/subscription"
                    className={buttonClasses({ size: "sm", className: "mt-4" })}
                  >
                    Upgrade to Premium
                  </Link>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function ProfileSettingsPage() {
  const { user, refetch } = useAuth();
  const { data, error, reload, setData } = useApi<User>("/users/me");

  if (!data) {
    return (
      <div>
        <DashboardHeader
          title="Profile settings"
          description="Update your photo and personal details, and review the information linked to your account."
        />
        {error ? (
          <EmptyState
            icon={UserRound}
            title="We could not load your profile"
            description={error}
            action={<Button onClick={reload}>Try again</Button>}
          />
        ) : (
          <PageLoader label="Loading your profile…" />
        )}
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader
        title="Profile settings"
        description="Update your photo and personal details, and review the information linked to your account."
      />

      {error && (
        <p className="mb-4 rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
          {error}
        </p>
      )}

      <ProfileForm
        key={data.id}
        profile={data}
        user={user}
        onSaved={setData}
        refetch={refetch}
      />
    </div>
  );
}
