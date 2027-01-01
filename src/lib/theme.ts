export const THEMES = ["light", "dark", "auto"] as const;
export type Theme = (typeof THEMES)[number];

/** Runs before the first paint, so the saved theme never flashes. public/offline.html reads the same key. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark"||t==="auto")document.documentElement.dataset.theme=t}catch(e){}`;
