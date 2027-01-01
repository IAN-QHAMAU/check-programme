const line = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const ProjectsIcon = () => (
  <svg {...line}><path d="M5 19v-4M12 19V9M19 19V5" strokeWidth="3" /></svg>
);
export const AccountsIcon = () => (
  <svg {...line}><circle cx="8" cy="15" r="4" /><path d="M11 12l8-8M16 7l3 3" /></svg>
);
export const SettingsIcon = () => (
  <svg {...line}><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.5" /><circle cx="8" cy="17" r="2.5" /></svg>
);
export const ChevronIcon = () => (
  <svg {...line} width={18} height={18}><path d="M9 6l6 6-6 6" /></svg>
);
export const CloseIcon = () => (
  <svg {...line}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
