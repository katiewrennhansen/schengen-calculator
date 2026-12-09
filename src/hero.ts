import { heroui } from "@heroui/react";

/*
 * One colour per status, used for all of its text, icons, borders and fills
 * (progress bar, banners, chips, days remaining, errors). Each is HeroUI's own
 * hue, lightened as far as it can go while still meeting WCAG AA everywhere
 * it's used: 4.5:1 as text on the grey cards and on its light -50 tint, 4.5:1
 * with white text on it, and 3:1 as the progress bar against its track. Red
 * also has to read on the overstay row's tint and the Reset/trash hover tint.
 * The light backgrounds (the -50 to -200 shades) keep HeroUI's tints.
 */
export default heroui({
  themes: {
    light: {
      colors: {
        success: { DEFAULT: "#0f8140", foreground: "#ffffff" },
        warning: { DEFAULT: "#9c6307", foreground: "#ffffff" },
        danger: { DEFAULT: "#d40b51", foreground: "#ffffff" },
      },
    },
  },
});
