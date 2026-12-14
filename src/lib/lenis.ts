import type Lenis from "lenis";

// Module-level handle so menus and modals can pause scrolling.
let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;
