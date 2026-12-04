import { act, fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { emptyPlaylist } from "@/lib/playlists";

const song = { title: "A new song", artist: "Artist", videoId: "abcdefghijk" };
const search = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => search }));
vi.mock("@/lib/playlists.functions", () => ({ searchSongs: vi.fn() }));
import MoodPlaylist from "@/components/MoodPlaylist";

afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); });

async function addSong() {
  fireEvent.change(screen.getByRole("textbox", { name: "Search songs" }), { target: { value: "A new song" } });
  fireEvent.click(await screen.findByRole("button", { name: "Add A new song" }));
}

describe("playlist changes apply only on Play", () => {
  it.each(["Play in order", "Random"])("toggles active %s off, then selects it again", (label) => {
    const playlist = { ...emptyPlaylist(), mode: label === "Random" ? "random" as const : "ordered" as const };
    render(<MoodPlaylist mood="happy" playlist={playlist} onSave={vi.fn()} onPlay={vi.fn()} onClose={vi.fn()} error={null} />);
    const button = screen.getByRole("button", { name: label });
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: label === "Random" ? "Play in order" : "Random" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Save & Play" })).toBeDisabled();
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Play" })).toBeEnabled();
  });

  it("a stationary 500ms hold adds to custom order without a following click toggling it off", () => {
    vi.useFakeTimers();
    const playlist = { ...emptyPlaylist(), mode: "selected" as const, excludeDefaults: true, selectedIds: ["lmnopqrstuv"], songs: [{ ...song, mood: "calm" as const }, { ...song, title: "Another song", videoId: "lmnopqrstuv", mood: "calm" as const }] };
    const onPlay = vi.fn();
    render(<MoodPlaylist mood="calm" playlist={playlist} onSave={vi.fn()} onPlay={onPlay} onClose={vi.fn()} error={null} />);
    const button = screen.getByRole("button", { name: `Select ${song.title}` });
    fireEvent(button, new MouseEvent("pointerdown", { button: 0, clientX: 20, clientY: 20, bubbles: true }));
    act(() => { vi.advanceTimersByTime(499); });
    expect(button).toHaveAttribute("aria-pressed", "false");
    act(() => { vi.advanceTimersByTime(1); });
    fireEvent.pointerUp(button);
    fireEvent.click(button);
    fireEvent.click(screen.getByRole("button", { name: "Save & Play" }));
    expect(onPlay).toHaveBeenCalledExactlyOnceWith({ ...playlist, selectedIds: ["lmnopqrstuv", song.videoId] });
  });

  it("selecting a song applies exactly one selection and removal does not select another song", () => {
    const onPlay = vi.fn();
    const secondSong = { ...song, title: "Another song", videoId: "lmnopqrstuv", mood: "calm" as const };
    const playlist = { ...emptyPlaylist(), mode: "random" as const, excludeDefaults: true, songs: [{ ...song, mood: "calm" as const }, secondSong] };
    render(<MoodPlaylist mood="calm" playlist={playlist} onSave={vi.fn()} onPlay={onPlay} onClose={vi.fn()} error={null} />);
    fireEvent.click(screen.getByRole("button", { name: `Select ${song.title}` }));
    fireEvent.click(screen.getByRole("button", { name: `Remove ${secondSong.title}` }));
    fireEvent.click(screen.getByRole("button", { name: "Save & Play" }));
    expect(onPlay).toHaveBeenCalledExactlyOnceWith({ ...playlist, mode: "selected", selectedIds: [song.videoId], songs: [playlist.songs[0]] });
  });

  it("adding a song is saved and played only after Save & Play", async () => {
    search.mockResolvedValue({ songs: [song], error: null });
    const onSave = vi.fn(); const onPlay = vi.fn();
    const playlist = { ...emptyPlaylist(), mode: "random" as const, excludeDefaults: true };
    render(<MoodPlaylist mood="calm" playlist={playlist} onSave={onSave} onPlay={onPlay} onClose={vi.fn()} error={null} />);
    expect(screen.getByRole("button", { name: "Play" })).toBeDisabled();
    await addSong();
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Save & Play" }));
    const expected = { ...playlist, songs: [{ ...song, mood: "calm" }] };
    expect(onSave).toHaveBeenCalledExactlyOnceWith(expected);
    expect(onPlay).toHaveBeenCalledExactlyOnceWith(expected);
    await waitFor(() => expect(search).toHaveBeenCalledTimes(1));
  });

  it("closing without Play discards changes", async () => {
    search.mockResolvedValue({ songs: [song], error: null });
    const onSave = vi.fn(); const onClose = vi.fn();
    const playlist = { ...emptyPlaylist(), songs: [{ ...song, mood: "calm" as const }], mode: "selected" as const, selectedIds: [song.videoId] };
    render(<MoodPlaylist mood="calm" playlist={playlist} onSave={onSave} onPlay={vi.fn()} onClose={onClose} error={null} />);
    fireEvent.click(screen.getByRole("button", { name: `Remove ${song.title}` }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("shows Play when nothing changed and Save & Play after a change", () => {
    const playlist = { ...emptyPlaylist(), mode: "random" as const };
    render(<MoodPlaylist mood="happy" playlist={playlist} onSave={vi.fn()} onPlay={vi.fn()} onClose={vi.fn()} error={null} />);
    expect(screen.getByRole("button", { name: "Play" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Play in order" }));
    expect(screen.getByRole("button", { name: "Save & Play" })).toBeEnabled();
  });
});
