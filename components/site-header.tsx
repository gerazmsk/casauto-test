import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { AccountButton } from "@/components/account-button";
import { CartLink } from "@/components/cart-link";
import { MobileNav } from "@/components/mobile-nav";
import { generalInquiryMessage, site, whatsAppHref } from "@/lib/site";

const links = [
  { href: "/inventory", label: "Inventory" },
  { href: "/inventory#how-it-works", label: "How it works" },
  { href: "/inventory#contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/inventory" className="flex shrink-0 items-center gap-2.5">
          <LogoMark />
          <span className="leading-tight">
            <span className="block whitespace-nowrap text-[15px] font-semibold tracking-tight text-navy">CAS Auto</span>
            <span className="hidden text-[11px] tracking-[0.14em] text-muted-foreground uppercase sm:block">
              Miami
            </span>
          </span>
        </Link>

        <nav className="ml-8 hidden items-center gap-6 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-foreground/80 transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <a
            href={`tel:${site.phoneTel}`}
            className="hidden h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium text-navy hover:bg-muted sm:inline-flex sm:px-3"
          >
            <Phone className="size-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">{site.phoneDisplay}</span>
          </a>
          <a
            href={whatsAppHref(generalInquiryMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-navy/15 bg-white px-2.5 text-sm font-medium text-navy hover:bg-muted sm:px-3"
          >
            <MessageCircle className="size-4 text-[#128C7E]" aria-hidden />
            <span className="max-sm:sr-only">WhatsApp</span>
          </a>
          <CartLink />
          <AccountButton />
          <MobileNav links={[...links, { href: "/cart", label: "Cart" }]} />
        </div>
      </div>
    </header>
  );
}

function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
      <rect width="32" height="32" rx="8" fill="#0E1C36" />
      <text
        x="16"
        y="21"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill="#ffffff"
        fontFamily="Arial, Helvetica, sans-serif"
      >
        CAS
      </text>
    </svg>
  );
}
