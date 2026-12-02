import Link from "next/link";
import { Camera, Globe, Heart, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-white/60">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-full bg-rose text-white">
              <Heart className="size-5" fill="currentColor" />
            </span>
            <span className="font-display text-2xl">
              Wed<span className="text-rose">Plan</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
            Thoughtful wedding planning in one calm place — discover trusted vendors, compare
            services and book with confidence.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { icon: Camera, label: "Instagram" },
              { icon: Globe, label: "Facebook" },
              { icon: MessageCircle, label: "Twitter" },
            ].map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="https://wedplan.com"
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid size-9 place-items-center rounded-full border border-line text-ink-soft transition hover:border-rose hover:text-rose"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
            <li><Link href="/" className="hover:text-rose">Home</Link></li>
            <li><Link href="/services" className="hover:text-rose">Browse Services</Link></li>
            <li><Link href="/sign-up" className="hover:text-rose">Become a Vendor</Link></li>
            <li><Link href="/sign-in" className="hover:text-rose">Sign In</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg">Categories</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
            <li><Link href="/services?category=Photography%20%26%20Videography" className="hover:text-rose">Photography</Link></li>
            <li><Link href="/services?category=Wedding%20Venues" className="hover:text-rose">Wedding Venues</Link></li>
            <li><Link href="/services?category=Catering%20Services" className="hover:text-rose">Catering</Link></li>
            <li><Link href="/services?category=Makeup%20%26%20Styling" className="hover:text-rose">Makeup & Styling</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-ink-soft">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-rose" />
              <a href="mailto:hello@wedplan.com" className="hover:text-rose">hello@wedplan.com</a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-rose" />
              <a href="tel:+8801700000000" className="hover:text-rose">+880 1700 000 000</a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-rose" />
              <span>Gulshan, Dhaka 1212, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-soft sm:flex-row">
          <p>© {new Date().getFullYear()} WedPlan. Made for happy beginnings.</p>
          <p className="flex items-center gap-1.5">
            Crafted with <Heart className="size-3.5 text-rose" fill="currentColor" /> for every
            couple.
          </p>
        </div>
      </div>
    </footer>
  );
}
