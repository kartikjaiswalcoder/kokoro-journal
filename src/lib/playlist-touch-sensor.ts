import { TouchSensor, type SensorInstance, type SensorProps, type TouchSensorOptions } from "@dnd-kit/core";

// Early movement yields to native scrolling; a brief pause arms dragging.
// Remaining stationary reserves the separate 500ms custom-order gesture.
export function touchMoveIntent(elapsed: number, distance: number) {
  if (elapsed >= 500) return "hold";
  if (distance <= 8) return "pending";
  return elapsed < 180 ? "scroll" : "drag";
}

export class PlaylistTouchSensor implements SensorInstance {
  static activators = TouchSensor.activators;
  static setup = TouchSensor.setup;
  autoScrollEnabled = true;
  private readonly started = Date.now();
  private readonly document: Document;
  private readonly origin: Touch | undefined;
  private readonly timer: ReturnType<typeof setTimeout>;

  constructor(private readonly props: SensorProps<TouchSensorOptions>) {
    this.document = props.activeNode.node.current?.ownerDocument ?? document;
    this.origin = (props.event as TouchEvent).touches[0];
    this.document.addEventListener("touchmove", this.move, { passive: false });
    this.document.addEventListener("touchend", this.abort);
    this.document.addEventListener("touchcancel", this.abort);
    this.document.addEventListener("keydown", this.keydown);
    this.timer = setTimeout(this.abort, 500);
  }

  private detach = () => {
    clearTimeout(this.timer);
    this.document.removeEventListener("touchmove", this.move);
    this.document.removeEventListener("touchend", this.abort);
    this.document.removeEventListener("touchcancel", this.abort);
    this.document.removeEventListener("keydown", this.keydown);
  };

  private abort = () => {
    this.detach();
    this.props.onAbort(this.props.active);
    this.props.onCancel();
  };

  private keydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") this.abort();
  };

  private move = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (!touch || !this.origin || event.touches.length !== 1) { this.abort(); return; }
    const elapsed = Date.now() - this.started;
    const distance = Math.hypot(touch.clientX - this.origin.clientX, touch.clientY - this.origin.clientY);
    const intent = touchMoveIntent(elapsed, distance);
    if (intent === "hold" || intent === "scroll") { this.abort(); return; }
    // Keep initial swipes native, including momentum, even over a song button.
    // After the micro-pause, prevent the browser claiming the drag gesture.
    if (elapsed >= 180 && event.cancelable) event.preventDefault();
    if (intent !== "drag") return;
    this.detach();
    // Let the proven dnd-kit sensor own movement, drop, cancellation and scroll.
    new TouchSensor({ ...this.props, options: { ...this.props.options, bypassActivationConstraint: () => true } });
    this.props.onMove({ x: touch.clientX, y: touch.clientY });
  };
}