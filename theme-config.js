/* ============================================================================
   REMEMBER — Design tokens (Abyssal Frost)
   Mirrors abyssal_frost.md exactly. Loaded before any screen renders.
   ============================================================================ */

window.REMEMBER_THEME = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "on-secondary-container": "#b0b8ce",
        "on-error-container": "#ffdad6",
        "on-primary-fixed-variant": "#3d484d",
        "on-surface-variant": "#c3c7c9",
        "secondary-container": "#41495b",
        "surface-variant": "#2f3445",
        "background": "#0e1322",
        "on-tertiary": "#253146",
        "surface-container-highest": "#2f3445",
        "primary-fixed": "#d8e4ea",
        "surface-dim": "#0e1322",
        "error-container": "#93000a",
        "primary": "#ffffff",
        "on-tertiary-fixed-variant": "#3b475e",
        "on-secondary-fixed": "#131c2b",
        "on-primary-fixed": "#121d21",
        "surface-container-low": "#161b2b",
        "surface-tint": "#bcc8ce",
        "outline": "#8d9194",
        "on-tertiary-container": "#59657d",
        "surface-container-high": "#25293a",
        "on-tertiary-fixed": "#0f1c31",
        "on-secondary-fixed-variant": "#3f4758",
        "surface-container": "#1a1f2f",
        "on-background": "#dee1f7",
        "inverse-on-surface": "#2b3040",
        "secondary": "#bfc6dc",
        "surface-bright": "#343949",
        "on-secondary": "#283041",
        "secondary-fixed": "#dbe2f9",
        "inverse-surface": "#dee1f7",
        "tertiary-fixed-dim": "#bac7e3",
        "error": "#ffb4ab",
        "on-error": "#690005",
        "tertiary": "#ffffff",
        "tertiary-container": "#d7e3ff",
        "on-primary": "#273237",
        "on-surface": "#dee1f7",
        "surface-container-lowest": "#090e1c",
        "tertiary-fixed": "#d7e3ff",
        "surface": "#0e1322",
        "inverse-primary": "#556065",
        "secondary-fixed-dim": "#bfc6dc",
        "primary-container": "#d8e4ea",
        "outline-variant": "#43474a",
        "on-primary-container": "#5b666b",
        "primary-fixed-dim": "#bcc8ce",
        "won": "#7ee787",
        "lost": "#ff8a80",
        "overdue": "#ffb4ab"
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        sm: "0.125rem",
        md: "0.375rem",
        lg: "0.5rem",
        xl: "0.75rem",
        full: "9999px"
      },
      spacing: {
        "stack-sm": "8px",
        "margin-desktop": "40px",
        "gutter": "24px",
        "stack-md": "16px",
        "margin-mobile": "16px",
        "container-max": "1280px",
        "stack-lg": "32px"
      },
      fontFamily: {
        "label-sm": ["JetBrains Mono", "monospace"],
        "body-md": ["Inter", "sans-serif"],
        "display": ["Hanken Grotesk", "sans-serif"],
        "display-lg": ["Hanken Grotesk", "sans-serif"],
        "body-lg": ["Inter", "sans-serif"],
        "headline-md": ["Hanken Grotesk", "sans-serif"],
        "display-lg-mobile": ["Hanken Grotesk", "sans-serif"]
      },
      fontSize: {
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.05em", fontWeight: "500" }],
        "body-md": ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "display-lg": ["48px", { lineHeight: "56px", letterSpacing: "-0.02em", fontWeight: "700" }],
        "body-lg": ["18px", { lineHeight: "28px", fontWeight: "400" }],
        "headline-md": ["24px", { lineHeight: "32px", fontWeight: "600" }],
        "display-lg-mobile": ["32px", { lineHeight: "40px", letterSpacing: "-0.02em", fontWeight: "700" }]
      }
    }
  }
};
