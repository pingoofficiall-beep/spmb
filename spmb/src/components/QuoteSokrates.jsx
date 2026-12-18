const SERIF = "'Cormorant Garamond', Georgia, serif"
const MASK = "radial-gradient(ellipse 72% 78% at 50% 46%, #000 52%, transparent 100%)"

export default function QuoteSokrates() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-28">
      <div className="reveal grid items-center gap-10 overflow-hidden rounded-2xl border border-border bg-card/60 p-8 backdrop-blur-sm md:grid-cols-[300px_1fr] md:gap-14 md:p-14">
        <figure className="mx-auto w-full max-w-[260px] overflow-hidden">
          <img
            src="/sokrates.jpg"
            alt="Patung dada Sokrates"
            className="w-full opacity-90 transition-transform duration-700 hover:scale-105"
            style={{ WebkitMaskImage: MASK, maskImage: MASK }}
          />
        </figure>

        <blockquote>
          <span aria-hidden="true" className="block text-8xl leading-none text-foreground/25" style={{ fontFamily: SERIF }}>&ldquo;</span>
          <p className="-mt-8 text-4xl italic leading-tight md:text-6xl" style={{ fontFamily: SERIF, fontWeight: 500 }}>
            Kehidupan yang tidak diuji tidak layak dijalani.
          </p>
          <footer className="mt-8 flex items-center gap-4">
            <span className="h-px w-12 bg-foreground/40" />
            <div>
              <cite className="text-sm font-semibold uppercase not-italic tracking-[0.25em]">Sokrates</cite>
              <p className="mt-1 text-xs text-muted-foreground">Filsuf Yunani, 470-399 SM · dalam Apologia karya Plato</p>
            </div>
          </footer>
        </blockquote>
      </div>
    </section>
  )
}
