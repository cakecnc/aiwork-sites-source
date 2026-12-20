const end = 0.91;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
function ease(value: number) {
  const p = clamp(value);
  return p * p * (3 - 2 * p);
}

// A fixed scroll position always has the same pose. Only smooth the intermediate
// frames of wheel steps. No wheel/touch interception or continuous render loop.
export function mountMotion(
  track: HTMLElement,
  onFace: (back: boolean) => void,
) {
  const pin = track.querySelector<HTMLElement>(".pin")!;
  const device = track.querySelector<HTMLElement>(".device")!;
  const intro = track.querySelector<HTMLElement>(".intro")!;
  const later = track.querySelector<HTMLElement>(".later")!;
  const degree = track.querySelector<HTMLElement>("#degree")!;
  const button = track.querySelector<HTMLButtonElement>("#turn")!;
  const media = matchMedia(
    "(prefers-reduced-motion: reduce), (max-height: 549px)",
  );
  let still = false,
    back = false,
    frame = 0,
    last = 0,
    position = 0,
    span = 1,
    lift = 0;
  const set = (key: string, value: string | number) =>
    device.style.setProperty("--" + key, String(value));
  function paint(time: number, snap = false) {
    frame = 0;
    const target = still
      ? Number(back)
      : clamp(-track.getBoundingClientRect().top / span);
    const dt = last ? Math.min(48, time - last) : 16;
    last = time;
    if (
      snap ||
      still ||
      Math.abs(target - position) < 0.0004 ||
      (Math.abs(target - position) > 0.55 && (target === 0 || target === 1))
    )
      position = target;
    else {
      position += (target - position) * (1 - Math.exp(-dt / 46));
      schedule();
    }
    const t = position;
    const angle = 180 * (t - (0.4 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI));
    const side = Math.sin((angle * Math.PI) / 180);
    const phase = still ? 0 : ease(t / 0.35);
    const rise = -lift * phase;
    set("angle", angle + "deg");
    set("tilt", -6 * side + "deg");
    set("zoom", 1 - 0.224 * side);
    set("rise", rise + "px");
    set("fall", rise + 20 * side + "px");
    set("spread", 1 - 0.78 * side);
    set("glint", 0.38 * side * side);
    set("pct", t);
    intro.style.opacity = String(still ? 1 : 1 - ease(t / 0.22));
    intro.style.transform = "translateY(" + -38 * phase + "px)";
    intro.inert = !still && t > 0.21;
    later.style.opacity = String(still ? 0 : ease((t - 0.21) / 0.15));
    later.setAttribute("aria-hidden", String(still || t < 0.27));
    const label = Math.round(angle) + "°";
    if (degree.textContent !== label) degree.textContent = label;
    const next = angle >= 90;
    if (next !== back) {
      back = next;
      onFace(back);
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function measure() {
    cancelAnimationFrame(frame);
    still = media.matches;
    track.classList.toggle("still", still);
    track.classList.toggle("flipped", still && back);
    const height = pin.offsetHeight;
    span = Math.max(1, (track.offsetHeight - height) * end);
    lift = Math.min(
      118,
      intro.offsetHeight * 0.36,
      Math.max(0, (height - device.offsetHeight) * 0.19),
    );
    set("eye", Math.max(900, device.offsetWidth * 1.95) + "px");
    paint(performance.now(), true);
  }
  function turn() {
    if (still) {
      back = !back;
      onFace(back);
      measure();
      return;
    }
    window.scrollTo({
      top: scrollY + track.getBoundingClientRect().top + (back ? 0 : span + 1),
      behavior: "smooth",
    });
  }
  const observer = new ResizeObserver(measure);
  observer.observe(device);
  observer.observe(intro);
  media.addEventListener("change", measure);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("pageshow", measure);
  button.addEventListener("click", turn);
  track.classList.add("ready");
  measure();
  return () => {
    track.classList.remove("ready");
    observer.disconnect();
    media.removeEventListener("change", measure);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", measure);
    window.removeEventListener("pageshow", measure);
    button.removeEventListener("click", turn);
    cancelAnimationFrame(frame);
  };
}
