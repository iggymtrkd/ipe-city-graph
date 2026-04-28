import CityGraphPage from "@/pages/CityGraphPage";

export default function App() {
  return (
    <div className="hub-shell min-h-screen">
      <header className="sticky top-0 z-[1200] border-b border-white/10 bg-[#021423]/82 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div>
            <p className="heading text-sm tracking-[0.22em] text-ipe-lime">Ipê</p>
            <h1 className="text-sm font-semibold text-white/80">City Graph</h1>
          </div>
          <nav className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/52">
            <span className="rounded-full border border-ipe-aqua/20 bg-ipe-aqua/10 px-3 py-1.5 text-ipe-aqua">
              Live Map
            </span>
          </nav>
        </div>
      </header>

      <CityGraphPage />
    </div>
  );
}
