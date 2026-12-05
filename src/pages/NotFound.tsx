import { Link, useLocation } from "react-router-dom";
import { useMeta } from "../hooks/useTitle";

export function NotFound() {
  const { pathname } = useLocation();
  useMeta({ path: pathname, title: "Page not found · Naruto Shippuden Archive", description: "This page does not exist.", noindex: true });

  return (
    <section className="grid min-h-svh place-items-center px-5 py-32 text-center">
      <div>
        <p className="font-display text-[clamp(6rem,22vw,16rem)] font-bold leading-none text-ink-3">404</p>
        <h1 className="-mt-6 font-brush text-4xl text-paper md:-mt-12 md:text-6xl">Substitution jutsu.</h1>
        <p className="mx-auto mt-4 max-w-md text-paper-2">Whatever was here swapped itself for a log and disappeared.</p>
        <Link to="/" className="label mt-8 inline-block text-leaf underline decoration-2 underline-offset-8">
          Back to the village
        </Link>
      </div>
    </section>
  );
}
