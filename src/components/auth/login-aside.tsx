const BARS = [38, 62, 46, 78, 54, 92, 70];

export function LoginAside() {
  return (
    <aside className="sticky top-0 hidden h-svh p-3 lg:block">
      <div className="relative isolate flex h-full flex-col justify-between gap-6 overflow-hidden rounded-3xl bg-primary p-10 text-primary-foreground">
        {/* Soft background decoration */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-24 -z-10 size-96 rounded-full bg-primary-foreground/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -right-20 -bottom-24 -z-10 size-[28rem] rounded-full bg-primary-foreground/10 blur-3xl"
        />

        {/* Illustration: takes the remaining height and never overflows it */}
        <div className="flex min-h-0 flex-1 items-center justify-center">
          <div
            aria-hidden="true"
            className="relative aspect-[5/4] max-h-full w-full max-w-md"
          >
            {/* Rings */}
            <div className="absolute inset-0 m-auto size-[92%] rounded-full border border-primary-foreground/15" />
            <div className="absolute inset-0 m-auto size-[68%] rounded-full border border-primary-foreground/10" />

            {/* Main dashboard card */}
            <div className="absolute inset-x-[8%] top-[10%] bottom-[6%] flex flex-col overflow-hidden rounded-2xl border border-primary-foreground/20 bg-primary-foreground/10 p-5 shadow-2xl backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div className="space-y-1.5">
                  <div className="h-2.5 w-24 rounded-full bg-primary-foreground/60" />
                  <div className="h-2 w-14 rounded-full bg-primary-foreground/25" />
                </div>
                <div className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-primary-foreground/30" />
                  <span className="size-2.5 rounded-full bg-primary-foreground/30" />
                  <span className="size-2.5 rounded-full bg-primary-foreground/60" />
                </div>
              </div>

              {/* Bars: flexible height instead of fixed h-28 */}
              <div className="mt-4 flex min-h-0 flex-1 items-end gap-2.5">
                {BARS.map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h}%` }}
                    className={
                      i === 5
                        ? "flex-1 rounded-t-md bg-primary-foreground"
                        : "flex-1 rounded-t-md bg-primary-foreground/25"
                    }
                  />
                ))}
              </div>
              <div className="mt-1 h-px w-full shrink-0 bg-primary-foreground/20" />

              {/* Rows */}
              <div className="mt-4 shrink-0 space-y-3">
                {[70, 52].map((w) => (
                  <div key={w} className="flex items-center gap-3">
                    <span className="size-7 shrink-0 rounded-full bg-primary-foreground/25" />
                    <div className="flex-1 space-y-1.5">
                      <div
                        style={{ width: `${w}%` }}
                        className="h-2 rounded-full bg-primary-foreground/45"
                      />
                      <div className="h-1.5 w-1/3 rounded-full bg-primary-foreground/20" />
                    </div>
                    <div className="h-5 w-12 rounded-md bg-primary-foreground/20" />
                  </div>
                ))}
              </div>
            </div>

            {/* Floating: success card */}
            <div className="absolute top-0 -left-2 flex items-center gap-3 rounded-xl bg-background p-3 pe-5 text-foreground shadow-xl">
              <span className="grid size-9 place-items-center rounded-full bg-emerald-500/15 text-emerald-600">
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
              <div className="space-y-1.5">
                <div className="h-2.5 w-20 rounded-full bg-foreground/70" />
                <div className="h-2 w-12 rounded-full bg-foreground/20" />
              </div>
            </div>

            {/* Floating: progress ring */}
            <div className="absolute -right-2 bottom-0 flex items-center gap-3 rounded-xl bg-background p-3 text-foreground shadow-xl">
              <svg viewBox="0 0 36 36" className="size-12 -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  strokeWidth="4"
                  className="stroke-primary/15"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="88"
                  strokeDashoffset="25"
                  className="stroke-primary"
                />
              </svg>
              <div className="space-y-1.5 pe-1">
                <div className="h-2.5 w-14 rounded-full bg-foreground/70" />
                <div className="h-2 w-9 rounded-full bg-foreground/20" />
              </div>
            </div>
          </div>
        </div>

        <h2 className="shrink-0 text-3xl leading-snug font-extrabold">
          كل شيء تحت السيطرة،
          <br />
          في مكان واحد.
        </h2>
      </div>
    </aside>
  );
}
