"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Check, Heart, Loader2, Lock, Mail, Upload, User, X } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers";
import { uploadImage } from "@/lib/api";
import { ROLE_HOME } from "@/lib/constants";
import Button from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import Avatar from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { Role, User as AuthUser } from "@/types";

type SignUpRole = Extract<Role, "customer" | "vendor">;

interface SignUpForm {
  name: string;
  email: string;
  password: string;
  role: SignUpRole;
  businessName: string;
}

const emptyForm: SignUpForm = {
  name: "",
  email: "",
  password: "",
  role: "customer",
  businessName: "",
};

const roleOptions: Array<{ value: SignUpRole; title: string; text: string }> = [
  { value: "customer", title: "Couple", text: "Discover and book vendors" },
  { value: "vendor", title: "Vendor", text: "List and manage services" },
];

const passwordRuleLabels: Array<{
  key: "length" | "upper" | "lower";
  label: string;
}> = [
  { key: "length", label: "6+ characters" },
  { key: "upper", label: "One uppercase" },
  { key: "lower", label: "One lowercase" },
];

export default function SignUpPage() {
  const router = useRouter();
  const { refetch } = useAuth();

  const [form, setForm] = useState<SignUpForm>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);

  const passwordRules = {
    length: form.password.length >= 6,
    upper: /[A-Z]/.test(form.password),
    lower: /[a-z]/.test(form.password),
  };
  const passwordValid = Object.values(passwordRules).every(Boolean);

  function update<Field extends keyof SignUpForm>(field: Field, value: SignUpForm[Field]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file (JPG, PNG or WebP).");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error("That image is larger than 4 MB.");
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function removeImage() {
    setImageFile(null);
    setPreview("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);
    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Enter your full name and email address.");
      return;
    }
    if (!passwordValid) {
      setError("Password must be at least 6 characters and include uppercase and lowercase letters.");
      return;
    }
    if (form.role === "vendor" && !form.businessName.trim()) {
      setError("Add your business name so couples know who you are.");
      return;
    }

    setLoading(true);

    try {
      let image = "";
      if (imageFile) {
        try {
          image = await uploadImage(imageFile);
        } catch (uploadError) {
          // A profile photo is optional: never block account creation because
          // the image host is down or rejects the file. The visitor can add a
          // photo later from their profile page.
          toast.warning(
            uploadError instanceof Error
              ? `${uploadError.message} Your account will be created without a photo.`
              : "Photo upload failed. Your account will be created without a photo.",
          );
        }
      }

      const signUpPayload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        image,
        role: form.role,
        ...(form.role === "vendor" ? { businessName: form.businessName.trim() } : {}),
      };
      type SignUpEmailParams = Parameters<typeof authClient.signUp.email>[0];
      const { data, error: authError } = await authClient.signUp.email(
        signUpPayload as unknown as SignUpEmailParams,
      );

      if (authError) {
        throw new Error(authError.message || "Could not create your account.");
      }

      await refetch();
      const session = await authClient.getSession();
      const user =
        (session?.data?.user as unknown as AuthUser | undefined) ??
        (data?.user as unknown as AuthUser | undefined);

      toast.success("Your WedPlan account is ready!");
      router.replace((user && ROLE_HOME[user.role]) || "/");
      router.refresh();
    } catch (err) {
      const message =
        (err instanceof Error ? err.message : "") ||
        "Could not create your account. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    const { error: authError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/auth/callback`,
    });

    if (authError) {
      setGoogleLoading(false);
      toast.error(authError.message || "Google sign-up is not available right now.");
    }
  }

  return (
    <div className="container-page grid items-start gap-12 py-12 lg:grid-cols-[1fr_1.1fr] lg:py-16">
      <div className="relative order-2 hidden overflow-hidden rounded-3xl lg:order-1 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1000&q=80"
          alt="Bridal bouquet with soft flowers"
          className="h-full min-h-[640px] w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-9 text-cream">
          <Heart className="size-7 text-rose-light" fill="currentColor" />
          <h2 className="mt-4 font-display text-4xl leading-tight">A fresh start for your celebration.</h2>
          <p className="mt-3 max-w-sm text-sm text-cream/75">
            Join as a couple to plan, or as a vendor to share your work with couples who are ready
            to book.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-cream/90">
            {["Free to join", "Verified vendor community", "Booking requests in one inbox"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-4 text-rose-light" /> {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="order-1 w-full max-w-xl lg:order-2 lg:mx-auto"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rose">Create account</p>
        <h1 className="mt-3 font-display text-4xl">Let’s plan something beautiful</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-rose-dark hover:underline">
            Sign in
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
          <div>
            <p className="mb-2 text-sm font-medium">I’m joining as a…</p>
            <div className="grid grid-cols-2 gap-3">
              {roleOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => update("role", option.value)}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition",
                    form.role === option.value
                      ? "border-rose bg-rose-light/60 ring-2 ring-rose/15"
                      : "border-line bg-white hover:border-rose/40",
                  )}
                  aria-pressed={form.role === option.value}
                >
                  <span className="flex items-center justify-between">
                    <span className="font-display text-lg">{option.title}</span>
                    <span
                      className={cn(
                        "grid size-5 place-items-center rounded-full border",
                        form.role === option.value
                          ? "border-rose bg-rose text-white"
                          : "border-line bg-white",
                      )}
                    >
                      {form.role === option.value && <Check className="size-3" />}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs text-ink-soft">{option.text}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4">
            <Avatar src={preview} name={form.name || "New user"} size="lg" />
            <div className="flex-1">
              <p className="text-sm font-medium">Profile image <span className="text-ink-soft">(optional)</span></p>
              <p className="text-xs text-ink-soft">JPG, PNG or WebP up to 4 MB.</p>
              <div className="mt-2 flex gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium hover:border-rose hover:text-rose">
                  <Upload className="size-3.5" />
                  {preview ? "Change" : "Upload"}
                  <input type="file" accept="image/*" className="sr-only" onChange={chooseImage} />
                </label>
                {preview && (
                  <button
                    type="button"
                    onClick={removeImage}
                    className="inline-flex items-center gap-1 text-xs text-rose-dark"
                  >
                    <X className="size-3.5" /> Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <Field label="Full name" htmlFor="name">
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/60" />
              <Input
                id="name"
                className="pl-10"
                placeholder="Your full name"
                autoComplete="name"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
              />
            </div>
          </Field>

          {form.role === "vendor" && (
            <Field label="Business name" htmlFor="businessName" hint="This is what couples will see on your listings.">
              <Input
                id="businessName"
                placeholder="e.g. Lumina Weddings"
                value={form.businessName}
                onChange={(event) => update("businessName", event.target.value)}
              />
            </Field>
          )}

          <Field label="Email address" htmlFor="email">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/60" />
              <Input
                id="email"
                type="email"
                className="pl-10"
                placeholder="you@example.com"
                autoComplete="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
              />
            </div>
          </Field>

          <Field label="Password" htmlFor="password">
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/60" />
              <Input
                id="password"
                type="password"
                className="pl-10"
                placeholder="Create a password"
                autoComplete="new-password"
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
              />
            </div>
            <div className="mt-2 grid gap-1 text-xs sm:grid-cols-3">
              {passwordRuleLabels.map(({ key, label }) => (
                <span
                  key={key}
                  className={cn(
                    "flex items-center gap-1.5",
                    passwordRules[key] ? "text-sage" : "text-ink-soft/70",
                  )}
                >
                  <Check className={cn("size-3", !passwordRules[key] && "opacity-30")} /> {label}
                </span>
              ))}
            </div>
          </Field>

          {(error || (touched && !passwordValid)) && (
            <p className="rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
              {error || "Please complete the password requirements."}
            </p>
          )}

          <Button type="submit" className="w-full" loading={loading}>
            Create my account <ArrowRight className="size-4" />
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-ink-soft">
          <span className="h-px flex-1 bg-line" /> or sign up with <span className="h-px flex-1 bg-line" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-line bg-white text-sm font-medium transition hover:border-rose/40 disabled:opacity-60"
        >
          {googleLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
              <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
              <path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.1-4 1.1-3.1 0-5.7-2.1-6.7-4.9H1.3v3.1A12 12 0 0 0 12 24Z" />
              <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z" />
              <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z" />
            </svg>
          )}
          Google
        </button>

        <p className="mt-6 text-center text-xs leading-relaxed text-ink-soft">
          By creating an account you agree to treat this demo platform kindly. Admin accounts are
          assigned securely by the WedPlan team and cannot be created here.
        </p>
      </motion.div>
    </div>
  );
}
