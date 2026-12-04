import { describe, expect, it } from "vitest";
import { verticalPlaylistDrag } from "@/lib/playlist-drag";

describe("playlist drag axis", () => {
  it("discards horizontal movement while retaining vertical movement", () => {
    const transform = { x: 1500, y: 42, scaleX: 1, scaleY: 1 };
    expect(verticalPlaylistDrag({ transform, active: null, activeNodeRect: null, draggingNodeRect: null, containerNodeRect: null, overlayNodeRect: null, over: null, scrollableAncestors: [], scrollableAncestorRects: [], windowRect: null, activatorEvent: null })).toEqual({ ...transform, x: 0 });
  });
});