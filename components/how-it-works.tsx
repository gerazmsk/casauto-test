const steps = [
  {
    number: "01",
    title: "Choose vehicle",
    text: "Filter the Miami list by make, body, or budget and pick the units you want.",
  },
  {
    number: "02",
    title: "Get quote",
    text: "Tell us the destination country and how many units. We confirm availability and the EX Miami price.",
  },
  {
    number: "03",
    title: "Payment",
    text: "You approve the vehicle and pay against the quote. We prepare the export paperwork.",
  },
  {
    number: "04",
    title: "Shipping to your port",
    text: "We book ocean freight from Miami and keep you posted until the vehicle sails.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-t border-border bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          How it works
        </p>
        <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-navy">
          From the Miami yard to your port.
        </h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.number}>
              <p className="font-mono text-sm text-primary">{step.number}</p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
