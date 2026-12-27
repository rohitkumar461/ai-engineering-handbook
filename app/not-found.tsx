import Link from "next/link";
import { ArrowRight } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-start justify-center py-20">
      <div className="kicker">404 · Off the map</div>
      <h1 className="display mt-4 max-w-2xl text-4xl leading-tight text-ink sm:text-5xl">
        This page never made it past <em>the gate.</em>
      </h1>
      <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink2">
        The page you are looking for does not exist. Head back to the handbook or the checklist and pick
        up where you left off.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">
          Back home <ArrowRight size={15} />
        </Link>
        <Link href="/handbook" className="btn btn-ghost">
          Browse modules
        </Link>
      </div>
    </div>
  );
}
