const ITEMS = [
  'UNSTOP QUIZZES',
  'HACKATHONS',
  'OLYMPIADS',
  'FREE CERTIFICATES',
  'SWAG DROPS',
  'AI & DEV TRACKS',
  'ZERO SPAM',
  'FREE FOREVER',
];

export function KineticMarquee() {
  return (
    <div
      aria-hidden="true"
      className="relative z-10 my-4 w-full overflow-hidden bg-[#0A0D14] py-4 text-[#F8FAFC] sm:py-5 lg:py-6"
    >
      <div className="studio-marquee-track flex w-max items-center">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {ITEMS.map((item, idx) => (
              <span
                key={`${copy}-${idx}`}
                className="inline-flex shrink-0 items-center whitespace-nowrap"
              >
                <span className="font-display text-lg font-extrabold tracking-[-0.025em] sm:text-2xl lg:text-3xl">
                  {item}
                </span>
                <span
                  className="mx-6 inline-block h-1.5 w-1.5 rounded-full bg-[#38BDF8] sm:mx-8 lg:h-2 lg:w-2"
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
