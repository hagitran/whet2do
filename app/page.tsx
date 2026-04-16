import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Link
        href="/list"
        className="border border-zinc-300 bg-white px-4 py-2 text-sm text-zinc-700 hover:border-zinc-400 hover:text-zinc-900 transition-colors"
      >
        go to list
      </Link>
    </div>
  );
}
