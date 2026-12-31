import { tokens } from "../generated/tokens";

/**
 * Colours of the Royal Crown Bearings interface, copied from that project's
 * theme (src/styles/global.css), so the recreated screens look like the
 * product they demonstrate. The design-tool chrome uses the portfolio palette.
 */
export const rcb = tokens.color.screen.rcb;

/** The design-tool chrome on the Design chapter's screens. */
export const tool = tokens.color.screen.tool;

/**
 * The laptop screen is designed at this size and scaled to fit, which on a
 * laptop-sized browser is roughly half size. Type on it is therefore large
 * (18px and up), and each state is composed around one readable action.
 */
export const SCREEN_W = 960;
export const SCREEN_H = 600;
export const BAR_H = 40;
