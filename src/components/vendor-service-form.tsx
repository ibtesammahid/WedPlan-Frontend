"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImagePlus, Link2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { api, uploadImage } from "@/lib/api";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Badge from "@/components/ui/badge";
import Button, { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import StatusBadge from "@/components/ui/status-badge";
import type { ApiResponse, Service } from "@/types";

const MAX_IMAGES = 6;

interface ServiceForm {
  serviceName: string;
  category: string;
  description: string;
  price: string;
  location: string;
  images: string[];
}

type ServiceFormErrors = Partial<Record<keyof ServiceForm, string>>;

interface VendorServiceFormProps {
  initialService?: Service | null;
  mode?: "create" | "edit";
}

/** Only accept normal web links, so the backend validation cannot surprise us. */
function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function buildInitialForm(service: Service | null): ServiceForm {
  return {
    serviceName: service?.serviceName ?? "",
    category: service?.category ?? "",
    description: service?.description ?? "",
    price:
      service?.price !== undefined && service?.price !== null ? String(service.price) : "",
    location: service?.location ?? "",
    images: Array.isArray(service?.images) ? service.images : [],
  };
}

function validate(form: ServiceForm): ServiceFormErrors {
  const errors: ServiceFormErrors = {};

  if (form.serviceName.trim().length < 3) {
    errors.serviceName = "Service name must be at least 3 characters.";
  }

  if (!form.category) {
    errors.category = "Choose a category.";
  }

  if (form.description.trim().length < 20) {
    errors.description = "Description must be at least 20 characters.";
  }

  if (form.price === "" || Number.isNaN(Number(form.price))) {
    errors.price = "Enter a price.";
  } else if (Number(form.price) < 0) {
    errors.price = "Price cannot be negative.";
  } else if (Number(form.price) > 10000000) {
    errors.price = "Price is too high.";
  }

  if (form.location.trim().length < 2) {
    errors.location = "Location is required.";
  }

  if (form.images.length === 0) {
    errors.images = "Add at least one image.";
  } else if (form.images.length > MAX_IMAGES) {
    errors.images = `You can add up to ${MAX_IMAGES} images.`;
  } else if (form.images.some((image) => !isValidUrl(image))) {
    errors.images = "Every image must be a valid http or https URL.";
  }

  return errors;
}

export default function VendorServiceForm({
  initialService = null,
  mode = "create",
}: VendorServiceFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<ServiceForm>(() => buildInitialForm(initialService));
  const [errors, setErrors] = useState<ServiceFormErrors>({});
  const [formError, setFormError] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isEdit = mode === "edit";
  const isFull = form.images.length >= MAX_IMAGES;

  function update<Field extends keyof ServiceForm>(field: Field, value: ServiceForm[Field]) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  function addImage(url: string) {
    const clean = url.trim();
    if (!clean) return;

    if (!isValidUrl(clean)) {
      toast.error("Paste a valid image URL starting with http or https.");
      return;
    }
    if (form.images.includes(clean)) {
      toast.error("That image is already in your list.");
      return;
    }
    if (isFull) {
      toast.error(`You can add up to ${MAX_IMAGES} images.`);
      return;
    }

    setForm((current) => ({ ...current, images: [...current.images, clean] }));
    setErrors((current) => ({ ...current, images: "" }));
  }

  function handleUrlAdd() {
    addImage(imageUrl);
    setImageUrl("");
  }

  function removeImage(index: number) {
    setForm((current) => ({
      ...current,
      images: current.images.filter((_, imageIndex) => imageIndex !== index),
    }));
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow choosing the same file again later

    if (!file) return;
    if (isFull) {
      toast.error(`You can add up to ${MAX_IMAGES} images.`);
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImage(file);
      setForm((current) => {
        if (current.images.length >= MAX_IMAGES || current.images.includes(url)) {
          return current;
        }
        return { ...current, images: [...current.images, url] };
      });
      setErrors((current) => ({ ...current, images: "" }));
      toast.success("Image uploaded.");
    } catch (err) {
      // Image hosting may not be configured in local development.
      toast.error(
        (err instanceof Error ? err.message : "") ||
          "Image upload failed. You can paste an image URL instead.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFormError("Please fix the highlighted fields below.");
      return;
    }

    const payload = {
      serviceName: form.serviceName.trim(),
      category: form.category,
      description: form.description.trim(),
      price: Number(form.price),
      location: form.location.trim(),
      images: form.images,
    };

    setSubmitting(true);
    try {
      if (isEdit) {
        if (!initialService) throw new Error("Missing service to edit.");
        await api<ApiResponse<Service>>(`/services/${initialService.id}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Service updated.");
      } else {
        await api<ApiResponse<Service>>("/services", { method: "POST", body: payload });
        toast.success("Submitted for review.");
      }
      router.push("/dashboard/vendor/services");
    } catch (err) {
      const message =
        (err instanceof Error ? err.message : "") || "Could not save this service.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {formError && (
        <p className="rounded-xl border border-rose/20 bg-rose-light px-4 py-3 text-sm text-rose-dark">
          {formError}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardHeader>
            <h2 className="font-display text-2xl">Service details</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Clear, warm descriptions help couples picture their day with you.
            </p>
          </CardHeader>

          <CardContent className="space-y-5">
            <Field
              label="Service name"
              htmlFor="serviceName"
              required
              error={errors.serviceName}
              hint="For example: Golden Hour Wedding Photography."
            >
              <Input
                id="serviceName"
                value={form.serviceName}
                maxLength={120}
                placeholder="Name your service"
                onChange={(event) => update("serviceName", event.target.value)}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Category" htmlFor="category" required error={errors.category}>
                <Select
                  id="category"
                  value={form.category}
                  onChange={(event) => update("category", event.target.value)}
                >
                  <option value="">Choose a category</option>
                  {SERVICE_CATEGORIES.map((category) => (
                    <option key={category.name} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field
                label="Starting price (USD)"
                htmlFor="price"
                required
                error={errors.price}
                hint="Use the price couples will see on your listing."
              >
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="decimal"
                  value={form.price}
                  placeholder="e.g. 1200"
                  onChange={(event) => update("price", event.target.value)}
                />
              </Field>
            </div>

            <Field label="Location" htmlFor="location" required error={errors.location}>
              <Input
                id="location"
                value={form.location}
                maxLength={160}
                placeholder="City or service area, e.g. Dhaka"
                onChange={(event) => update("location", event.target.value)}
              />
            </Field>

            <Field
              label="Description"
              htmlFor="description"
              required
              error={errors.description}
              hint={`${form.description.trim().length}/3000 characters · at least 20 required`}
            >
              <Textarea
                id="description"
                value={form.description}
                maxLength={3000}
                className="min-h-40"
                placeholder="Describe your style, what is included, and what makes your service special…"
                onChange={(event) => update("description", event.target.value)}
              />
            </Field>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="font-display text-2xl">Images</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Add 1 to {MAX_IMAGES} photos. The first image becomes the cover.
              </p>
            </CardHeader>

            <CardContent>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={uploading}
                  disabled={uploading || isFull}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadCloud className="size-4" /> Upload image
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="sr-only"
                  onChange={handleUpload}
                />
              </div>
              <p className="mt-2 text-xs text-ink-soft/70">
                Uploads use our image host. If it is not configured, paste a public image URL
                below instead.
              </p>

              <div className="mt-4 flex gap-2">
                <Input
                  value={imageUrl}
                  placeholder="https://example.com/photo.jpg"
                  aria-label="Image URL"
                  onChange={(event) => setImageUrl(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleUrlAdd();
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="soft"
                  size="icon"
                  aria-label="Add image URL"
                  disabled={isFull}
                  onClick={handleUrlAdd}
                >
                  <Link2 className="size-4" />
                </Button>
              </div>

              {errors.images && <p className="mt-2 text-xs text-rose-dark">{errors.images}</p>}

              <div className="mt-4 grid grid-cols-2 gap-3">
                {form.images.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-cream-dark"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt={`Service image ${index + 1}`}
                      className="size-full object-cover"
                    />
                    {index === 0 && (
                      <Badge tone="ink" className="absolute left-1.5 top-1.5">
                        Cover
                      </Badge>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-ink/75 text-white transition hover:bg-ink"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}

                {form.images.length === 0 && (
                  <div className="col-span-2 grid place-items-center rounded-xl border border-dashed border-line bg-cream px-4 py-8 text-center">
                    <ImagePlus className="size-5 text-rose" />
                    <p className="mt-2 text-xs text-ink-soft">
                      Your images will appear here. Add at least one to continue.
                    </p>
                  </div>
                )}
              </div>

              <p
                className={cn(
                  "mt-3 text-[11px]",
                  isFull ? "font-medium text-rose-dark" : "text-ink-soft/70",
                )}
              >
                {form.images.length} of {MAX_IMAGES} images added
              </p>
            </CardContent>
          </Card>

          {isEdit && initialService && (
            <Card>
              <CardContent>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-medium">Listing status</p>
                  <StatusBadge status={initialService.status} />
                </div>
                {initialService.status === "rejected" && initialService.rejectionReason && (
                  <p className="mt-3 rounded-xl bg-rose-light px-3 py-2 text-xs text-rose-dark">
                    <strong>Admin note:</strong> {initialService.rejectionReason}
                  </p>
                )}
                {initialService.isActive === false && (
                  <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs text-ink-soft">
                    This listing is currently paused. You can switch it back on from My Services.
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="space-y-3">
              <Button
                type="submit"
                className="w-full"
                loading={submitting}
                disabled={submitting || uploading}
              >
                {isEdit ? "Save changes" : "Submit for review"}
              </Button>
              <Link
                href="/dashboard/vendor/services"
                className={buttonClasses({ variant: "ghost", size: "sm", className: "w-full" })}
              >
                Cancel
              </Link>
              <p className="text-center text-[11px] leading-relaxed text-ink-soft">
                {isEdit
                  ? "Changes are saved immediately. You can pause or reactivate this listing from My Services."
                  : "New listings are reviewed by our admin team before couples can see them."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
