import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex max-w-xl flex-col items-start px-4 py-24 sm:px-6">
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">This page is not on the lot.</h1>
      <p className="mt-3 text-muted-foreground">
        The link may be out of date. The Miami inventory is still available.
      </p>
      <Link
        href="/inventory"
        className="mt-8 inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[#9a3412]"
      >
        View inventory
      </Link>
    </main>
  );
}
