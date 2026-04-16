import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-xl bg-white border border-zinc-200 px-6 py-5">

        <h1 className="text-sm font-medium text-zinc-900 mb-1">whet2do</h1>
        <p className="text-xs text-zinc-400 mb-6">A modern to-do list</p>

        <ol className="space-y-4 text-xs text-zinc-700 mb-8">
          <li className="flex gap-3">
            <span className="text-zinc-300 shrink-0 select-none">1.</span>
            <div>
              <p className="font-medium text-zinc-800 mb-0.5">The idea</p>
              <p className="text-xs text-zinc-500 leading-relaxed">See my full write up <a href="https://www.hagitran.com/writing/whet2do.html" target="_blank" className="underline hover:text-zinc-700">here</a>. TLDR: the existing stuff doesn't work for me and I see the to-do lists of the future having value beyond text, mainly via AI.</p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="text-zinc-300 shrink-0 select-none">2.</span>
            <div>
              <p className="font-medium text-zinc-800 mb-0.5">General use</p>
              <p className="text-xs text-zinc-500 leading-relaxed">Type a task and hit enter↵ to add. Click any task to open its notes. Hover to remove. Completed tasks are accessible below until cleared.</p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="text-zinc-300 shrink-0 select-none">3.</span>
            <div>
              <p className="font-medium text-zinc-800 mb-0.5">Prefixes</p>
              <p className="text-xs text-zinc-500 leading-relaxed"><span className="font-mono text-zinc-400">!</span> pins a task to the top. <span className="font-mono text-zinc-400">#</span> pins it to the bottom.</p>
            </div>
          </li>
        </ol>

        <Link
          href="/list"
          className="block text-center border border-zinc-200 bg-white px-4 py-2 text-xs text-zinc-700 hover:border-zinc-300 hover:text-zinc-900"
        >
          go to list
        </Link>

      </div>
    </div>
  );
}
