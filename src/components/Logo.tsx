/* eslint-disable @next/next/no-img-element */
// The client's real logo (pictogram + "CLEARPATH EXPORT LLP" wordmark), used as-is.
// logo.png is for light backgrounds, logo-light.png (wordmark in cream) for navy ones.
// Width follows the file's own proportions (1384 × 415), so it is never stretched.
const RATIO = 1384 / 415;

export function LogoMark({ size = 36 }: { size?: number; light?: boolean }) {
  return <img src="/brand/mark.png" alt="" width={Math.round(size * (439 / 415))} height={size} style={{ height: size, width: "auto" }} />;
}

export function Logo({ light = false, height = 46 }: { light?: boolean; height?: number }) {
  return (
    <img
      src={light ? "/brand/logo-light.png" : "/brand/logo.png"}
      alt="Clearpath Export LLP"
      width={Math.round(height * RATIO)}
      height={height}
      style={{ height, width: "auto", display: "block" }}
    />
  );
}
