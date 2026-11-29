import { createPreference } from "./preference";

export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

const THEME_KEY = "planificador-cosecha:theme";

/** Claro por defecto, sin importar el tema del sistema operativo. */
export const themePreference = createPreference<Theme>({
  key: THEME_KEY,
  values: THEMES,
  fallback: "light",
});

/** Se ejecuta antes del primer pintado para que el modo oscuro no parpadee en claro. */
export const THEME_SCRIPT = `try{if(localStorage.getItem(${JSON.stringify(THEME_KEY)})==="dark")document.documentElement.dataset.theme="dark"}catch{}`;
