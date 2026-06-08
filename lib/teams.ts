export const EQUIPOS = {
  Anfitriones: ["México", "Estados Unidos", "Canadá"],
  CONMEBOL: ["Argentina", "Brasil", "Uruguay", "Colombia", "Ecuador", "Paraguay"],
  UEFA: [
    "España",
    "Francia",
    "Inglaterra",
    "Alemania",
    "Países Bajos",
    "Portugal",
    "Bélgica",
    "Croacia",
    "Austria",
    "Suiza",
    "Escocia",
    "Noruega",
    "República Checa",
    "Bosnia y Herzegovina",
    "Suecia",
    "Turquía",
  ],
  "AFC (Asia)": ["Japón", "Corea del Sur", "Irán", "Arabia Saudí", "Australia", "Qatar", "Uzbekistán", "Jordania", "Irak"],
  "CAF (África)": ["Marruecos", "Senegal", "Egipto", "Argelia", "Costa de Marfil", "Túnez", "Sudáfrica", "Ghana", "Cabo Verde", "RD Congo"],
  CONCACAF: ["Panamá", "Haití", "Curazao"],
  "OFC (Oceanía)": ["Nueva Zelanda"],
} as const;

export const COUNTRIES = Object.entries(EQUIPOS).flatMap(([confederation, countries]) =>
  countries.map((name) => ({ name, confederation }))
);

export const COUNTRY_NAMES = COUNTRIES.map((country) => country.name);

export const CONFEDERATION_COLORS: Record<string, string> = {
  Anfitriones: "#38bdf8",
  CONMEBOL: "#facc15",
  UEFA: "#60a5fa",
  "AFC (Asia)": "#c084fc",
  "CAF (África)": "#4ade80",
  CONCACAF: "#fb7185",
  "OFC (Oceanía)": "#fb923c",
};
