import { describe, expect, it } from "vitest";
import { touchMoveIntent } from "@/lib/playlist-touch-sensor";

describe("full-row phone gesture rules", () => {
  it("lets immediate swipes scroll, even when they start on a song", () => {
    expect(touchMoveIntent(0, 9)).toBe("scroll");
    expect(touchMoveIntent(30, 20)).toBe("scroll");
    expect(touchMoveIntent(179, 20)).toBe("scroll");
  });
  it("starts dragging after a brief 180ms pause and filters tap jitter", () => {
    expect(touchMoveIntent(30, 8)).toBe("pending");
    expect(touchMoveIntent(180, 8)).toBe("pending");
    expect(touchMoveIntent(180, 9)).toBe("drag");
    expect(touchMoveIntent(499, 9)).toBe("drag");
  });
  it("reserves stationary 500ms holds for custom order, not dragging", () => {
    expect(touchMoveIntent(499, 0)).toBe("pending");
    expect(touchMoveIntent(500, 0)).toBe("hold");
    expect(touchMoveIntent(501, 20)).toBe("hold");
  });
  it("does not activate dragging for a quick tap", () => {
    expect(touchMoveIntent(179, 0)).toBe("pending");
  });
});