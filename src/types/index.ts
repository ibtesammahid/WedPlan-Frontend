/**
 * Shared TypeScript shapes for the WedPlan client.
 *
 * These are intentionally readable: they describe the JSON returned by the
 * Express API so pages can rely on autocomplete instead of guessing field names.
 */

export type Role = "customer" | "vendor" | "admin";
export type SubscriptionPlan = "free" | "premium";
export type ServiceStatus = "pending" | "approved" | "rejected";
export type BookingStatus = "pending" | "accepted" | "rejected" | "cancelled";
export type TransactionStatus = "pending" | "success" | "failed" | "expired";

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  businessName?: string | null;
  subscriptionPlan: SubscriptionPlan;
  subscriptionExpiresAt?: string | null;
  isBlocked?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Service {
  id: string;
  vendorId: string;
  vendor?: User | null;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: ServiceStatus;
  isActive: boolean;
  rejectionReason?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Booking {
  id: string;
  serviceId: string;
  vendorId: string;
  customerId: string;
  service?: Service | null;
  customer?: User | null;
  vendor?: User | null;
  eventDate: string;
  eventLocation: string;
  message?: string;
  status: BookingStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Transaction {
  id: string;
  vendorId: string;
  vendor?: User | null;
  plan: string;
  amount: number;
  currency: string;
  status: TransactionStatus;
  sessionId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CheckoutStatus {
  id: string;
  status: TransactionStatus | "complete";
  plan: SubscriptionPlan;
  amount: number;
  currency: string;
  sessionId: string;
  expiresAt?: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Most API responses are wrapped in `{ success, message, data }`. */
export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data: T;
  pagination?: Pagination;
}

export interface ApiListResponse<T> {
  success?: boolean;
  message?: string;
  data: T[];
  pagination: Pagination;
}

/** Value returned by `authClient.useSession()` in the auth provider. */
export interface AuthContextValue {
  user: User | null;
  isPending: boolean;
  refetch: () => Promise<unknown> | void;
  signOut: () => Promise<void>;
}
