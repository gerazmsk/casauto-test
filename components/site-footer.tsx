import Link from "next/link";
import { generalInquiryMessage, site, whatsAppHref } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-semibold tracking-tight">CAS Auto</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70">
            New vehicles from Miami for dealers and private buyers across Latin America and the Caribbean.
          </p>
        </div>
        <div>
          <p className="text-xs font-medium tracking-[0.14em] text-white/50 uppercase">Navigate</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/inventory" className="text-white/85 hover:text-white">
                Inventory
              </Link>
            </li>
            <li>
              <Link href="/inventory#how-it-works" className="text-white/85 hover:text-white">
                How it works
              </Link>
            </li>
            <li>
              <Link href="/inventory#contact" className="text-white/85 hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-medium tracking-[0.14em] text-white/50 uppercase">Contact</p>
          <ul className="mt-3 space-y-2 text-sm text-white/85">
            <li>{site.city}, {site.region}</li>
            <li>
              <a href={`tel:${site.phoneTel}`} className="hover:text-white">
                {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="hover:text-white">
                {site.email}
              </a>
            </li>
            <li>
              <a
                href={whatsAppHref(generalInquiryMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-white/45 sm:px-6">
          Prices marked EX Miami are the vehicle at our Miami yard, before ocean freight.
        </p>
      </div>
    </footer>
  );
}
