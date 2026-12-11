import Link from "next/link";
import { Home, ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-black via-zinc-900 to-zinc-950 px-6 text-white">
      <div className="max-w-md text-center">
        <div className="mb-6 flex justify-center">
          <div className="rounded-full border border-zinc-700 bg-zinc-800 p-5 shadow-lg">
            <SearchX className="h-14 w-14 text-red-400" />
          </div>
        </div>

        <h1 className="text-7xl font-extrabold">404</h1>

        <h2 className="mt-4 text-2xl font-semibold">Page Not Found</h2>

        <p className="mt-3 text-zinc-400">
          Sorry, the page you are looking for doesn&apos;t exist.
        </p>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-medium text-black transition hover:scale-105 hover:bg-zinc-200"
          >
            <Home className="h-4 w-4" />
            Go Home
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 font-medium text-white transition hover:scale-105 hover:bg-zinc-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </div>
      </div>
    </div>
  );
}
