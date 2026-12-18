/** Four thin vertical lines aligned to the content width, fixed behind the whole site (Transiq / Movora style). */
export function GridLines() {
  return (
    <div className="gridlines" aria-hidden="true">
      <div className="wrap !px-0" style={{ maxWidth: 1920, marginInline: "auto", width: "calc(100% - 2 * clamp(16px, 2.6vw, 44px))" }}>
        <span /><span /><span /><span />
      </div>
    </div>
  );
}
