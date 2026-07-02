export default function Marquee({ text = "FALLEN ANGELS · ", outline = false }) {
  const items = Array.from({ length: 8 }).map((_, i) => (
    <span
      key={i}
      className={`font-heading text-6xl md:text-8xl leading-none px-6 whitespace-nowrap ${
        outline ? "outline-text" : "text-white"
      }`}
    >
      {text}
    </span>
  ));
  return (
    <div
      data-testid="marquee-band"
      className="overflow-hidden py-4 border-y border-white/10 bg-black"
    >
      <div className="marquee-track flex w-max">
        {items}
        {items}
      </div>
    </div>
  );
}
