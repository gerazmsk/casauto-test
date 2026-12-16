import { generalInquiryMessage, site, whatsAppHref } from "@/lib/site";

const ports = [
  "Mexico",
  "Colombia",
  "Chile",
  "Peru",
  "Ecuador",
  "Panama",
  "Costa Rica",
  "Guatemala",
  "Dominican Republic",
  "Jamaica",
];

export function TrustBand() {
  return (
    <section id="contact" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Why CAS Auto
        </p>
        <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-navy">
          A Miami desk for buyers abroad.
        </h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          <article>
            <h3 className="text-base font-semibold">Stock you can ask about today</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              New vehicles are staged in Miami. Each card shows what is available, reserved, or still on the way.
            </p>
          </article>
          <article>
            <h3 className="text-base font-semibold">Latin America and the Caribbean</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              We work with dealers and private buyers, and ship to ports across the region.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-foreground/80">{ports.join(" · ")}</p>
          </article>
          <article>
            <h3 className="text-base font-semibold">A person on the line</h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>
                <a href={`tel:${site.phoneTel}`} className="font-medium text-navy hover:underline">
                  {site.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="font-medium text-navy hover:underline">
                  {site.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsAppHref(generalInquiryMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-navy hover:underline"
                >
                  WhatsApp
                </a>
              </li>
              <li className="text-muted-foreground">
                {site.city}, {site.region}
              </li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
