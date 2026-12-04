import type { Modifier } from "@dnd-kit/core";

// Keep both collision detection and the visible overlay on the vertical axis.
export const verticalPlaylistDrag: Modifier = ({ transform }) => ({ ...transform, x: 0 });