export function Avatar({
  initials,
  hue = 30,
  size = 40,
}: {
  initials: string;
  hue?: number;
  size?: number;
}) {
  return (
    <div
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, hsl(${hue}, 85%, 65%), hsl(${
          (hue + 30) % 360
        }, 75%, 55%))`,
        fontSize: size * 0.38,
      }}
      className="rounded-full text-white font-semibold flex items-center justify-center shrink-0"
    >
      {initials}
    </div>
  );
}
