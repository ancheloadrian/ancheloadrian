import { tokens } from "../../generated/tokens";

/* The board in world units. One key unit (1u, 19.05 mm on a real keyboard) is 2; x runs along the rows,
   z from the number row to the space bar, y up. The middle of the board is the origin. */
export const U = 2;
/** A keycap: the gap between two at the top and at the base, its height, and how high it floats. */
export const CAP = { topGap: 0.56, baseGap: 0.14, h: 0.82, y0: 0.18 };
/** How much wider a keycap is at its base, per side. */
export const TAPER = (CAP.topGap - CAP.baseGap) / 2;
/** Resting height of every key top. */
export const TOP_Y = CAP.y0 + CAP.h;
/** The plate between the keys, and the desk mat under the case. */
export const PLATE_Y = 0;
export const DESK_Y = -1;
/** The case's rim: inner and outer half extents, top height. */
export const RIM = { ix: 15.16, iz: 5.16, ox: 15.96, oz: 5.96, y: 0.6 };

export const PAL = { ...tokens.color.keyboard, signal: tokens.color.thock.signal, body: tokens.color.thock.body } as const;

export type KeyType = "alpha" | "mod" | "space" | "bare";

/** A 60% ANSI board, 61 positions: KeyboardEvent.code, legend, width in u, type. Esc is a bare switch,
    because Thock is wearing the keycap. */
export const LAYOUT: ReadonlyArray<ReadonlyArray<readonly [code: string, legend: string, width: number, type?: KeyType]>> = [
  [["Escape", "", 1, "bare"], ["Digit1", "1", 1], ["Digit2", "2", 1], ["Digit3", "3", 1], ["Digit4", "4", 1], ["Digit5", "5", 1], ["Digit6", "6", 1], ["Digit7", "7", 1], ["Digit8", "8", 1], ["Digit9", "9", 1], ["Digit0", "0", 1], ["Minus", "-", 1], ["Equal", "=", 1], ["Backspace", "BACK", 2, "mod"]],
  [["Tab", "TAB", 1.5, "mod"], ["KeyQ", "Q", 1], ["KeyW", "W", 1], ["KeyE", "E", 1], ["KeyR", "R", 1], ["KeyT", "T", 1], ["KeyY", "Y", 1], ["KeyU", "U", 1], ["KeyI", "I", 1], ["KeyO", "O", 1], ["KeyP", "P", 1], ["BracketLeft", "[", 1], ["BracketRight", "]", 1], ["Backslash", "\\", 1.5, "mod"]],
  [["CapsLock", "CAPS", 1.75, "mod"], ["KeyA", "A", 1], ["KeyS", "S", 1], ["KeyD", "D", 1], ["KeyF", "F", 1], ["KeyG", "G", 1], ["KeyH", "H", 1], ["KeyJ", "J", 1], ["KeyK", "K", 1], ["KeyL", "L", 1], ["Semicolon", ";", 1], ["Quote", "'", 1], ["Enter", "ENTER", 2.25, "mod"]],
  [["ShiftLeft", "SHIFT", 2.25, "mod"], ["KeyZ", "Z", 1], ["KeyX", "X", 1], ["KeyC", "C", 1], ["KeyV", "V", 1], ["KeyB", "B", 1], ["KeyN", "N", 1], ["KeyM", "M", 1], ["Comma", ",", 1], ["Period", ".", 1], ["Slash", "/", 1], ["ShiftRight", "SHIFT", 2.75, "mod"]],
  [["ControlLeft", "CTRL", 1.25, "mod"], ["MetaLeft", "OS", 1.25, "mod"], ["AltLeft", "ALT", 1.25, "mod"], ["Space", "", 6.25, "space"], ["AltRight", "ALT", 1.25, "mod"], ["Fn", "FN", 1.25, "mod"], ["ContextMenu", "MENU", 1.25, "mod"], ["ControlRight", "CTRL", 1.25, "mod"]],
];
