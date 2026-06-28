import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-widest text-[#4a7c59] mb-2">
          TOWNSQUARE
        </h1>
        <p className="text-[#6a8060] text-sm tracking-wide">
          A living world where you can see what everyone is reading
        </p>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Link
          href="/game"
          className="block text-center px-8 py-3 border border-[#3a6a3a] bg-[#1a3d1a] text-[#7dc87d] hover:bg-[#2a4d2a] transition-colors tracking-widest text-sm"
        >
          ENTER WORLD
        </Link>
        <button className="px-8 py-3 border border-[#2a3a2a] text-[#4a6040] tracking-widest text-sm cursor-not-allowed">
          SIGN IN (COMING SOON)
        </button>
      </div>

      <p className="text-[#334433] text-xs tracking-wider">
        12 explorers online
      </p>
    </div>
  );
}
