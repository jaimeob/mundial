import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

const PAISES_MUNDIAL_2026 = [
  // Grupo A
  { name: "México", group_label: "Grupo A", tier: "malo" },
  { name: "Sudáfrica", group_label: "Grupo A", tier: "otro" },
  { name: "Corea del Sur", group_label: "Grupo A", tier: "malo" },
  { name: "República Checa", group_label: "Grupo A", tier: "otro" },
  
  // Grupo B
  { name: "Canadá", group_label: "Grupo B", tier: "malo" },
  { name: "Bosnia y Herzegovina", group_label: "Grupo B", tier: "otro" },
  { name: "Catar", group_label: "Grupo B", tier: "otro" },
  { name: "Suiza", group_label: "Grupo B", tier: "malo" },
  
  // Grupo C
  { name: "Brasil", group_label: "Grupo C", tier: "bueno" },
  { name: "Marruecos", group_label: "Grupo C", tier: "malo" },
  { name: "Haití", group_label: "Grupo C", tier: "otro" },
  { name: "Escocia", group_label: "Grupo C", tier: "malo" },
  
  // Grupo D
  { name: "Estados Unidos", group_label: "Grupo D", tier: "malo" },
  { name: "Paraguay", group_label: "Grupo D", tier: "otro" },
  { name: "Australia", group_label: "Grupo D", tier: "otro" },
  { name: "Turquía", group_label: "Grupo D", tier: "otro" },
  
  // Grupo E
  { name: "Alemania", group_label: "Grupo E", tier: "bueno" },
  { name: "Curazao", group_label: "Grupo E", tier: "otro" },
  { name: "Costa de Marfil", group_label: "Grupo E", tier: "otro" },
  { name: "Ecuador", group_label: "Grupo E", tier: "malo" },
  
  // Grupo F
  { name: "Países Bajos", group_label: "Grupo F", tier: "bueno" },
  { name: "Japón", group_label: "Grupo F", tier: "malo" },
  { name: "Suecia", group_label: "Grupo F", tier: "otro" },
  { name: "Túnez", group_label: "Grupo F", tier: "otro" },
  
  // Grupo G
  { name: "España", group_label: "Grupo G", tier: "bueno" },
  { name: "Cabo Verde", group_label: "Grupo G", tier: "otro" },
  { name: "Arabia Saudita", group_label: "Grupo G", tier: "otro" },
  { name: "Uruguay", group_label: "Grupo G", tier: "bueno" },
  
  // Grupo H
  { name: "Bélgica", group_label: "Grupo H", tier: "bueno" },
  { name: "Egipto", group_label: "Grupo H", tier: "otro" },
  { name: "Irán", group_label: "Grupo H", tier: "otro" },
  { name: "Nueva Zelanda", group_label: "Grupo H", tier: "otro" },
  
  // Grupo I
  { name: "Francia", group_label: "Grupo I", tier: "bueno" },
  { name: "Senegal", group_label: "Grupo I", tier: "malo" },
  { name: "Irak", group_label: "Grupo I", tier: "otro" },
  { name: "Noruega", group_label: "Grupo I", tier: "bueno" },
  
  // Grupo J
  { name: "Argentina", group_label: "Grupo J", tier: "bueno" },
  { name: "Argelia", group_label: "Grupo J", tier: "otro" },
  { name: "Austria", group_label: "Grupo J", tier: "malo" },
  { name: "Jordania", group_label: "Grupo J", tier: "otro" },
  
  // Grupo K
  { name: "Portugal", group_label: "Grupo K", tier: "bueno" },
  { name: "RD Congo", group_label: "Grupo K", tier: "otro" },
  { name: "Uzbekistán", group_label: "Grupo K", tier: "otro" },
  { name: "Colombia", group_label: "Grupo K", tier: "bueno" },
  
  // Grupo L
  { name: "Inglaterra", group_label: "Grupo L", tier: "bueno" },
  { name: "Croacia", group_label: "Grupo L", tier: "malo" },
  { name: "Ghana", group_label: "Grupo L", tier: "otro" },
  { name: "Panamá", group_label: "Grupo L", tier: "otro" }
];

const ARRAY_PARTIDOS_OFICIALES = [
  {
    "fecha": "2026-06-11",
    "hora": "12:00 PM",
    "local": "México",
    "visitante": "Sudáfrica",
    "grupo": "A",
    "sede": "Estadio Azteca (Ciudad de México)"
  },
  {
    "fecha": "2026-06-11",
    "hora": "07:00 PM",
    "local": "Corea del Sur",
    "visitante": "República Checa",
    "grupo": "A",
    "sede": "Estadio Guadalajara"
  },
  {
    "fecha": "2026-06-12",
    "hora": "12:00 PM",
    "local": "Canadá",
    "visitante": "Bosnia y Herzegovina",
    "grupo": "B",
    "sede": "Estadio de Toronto"
  },
  {
    "fecha": "2026-06-12",
    "hora": "06:00 PM",
    "local": "Estados Unidos",
    "visitante": "Paraguay",
    "grupo": "D",
    "sede": "Estadio de Los Ángeles"
  },
  {
    "fecha": "2026-06-13",
    "hora": "12:00 PM",
    "local": "Catar",
    "visitante": "Suiza",
    "grupo": "B",
    "sede": "Estadio del Área de la Bahía de San Francisco"
  },
  {
    "fecha": "2026-06-13",
    "hora": "03:00 PM",
    "local": "Brasil",
    "visitante": "Marruecos",
    "grupo": "C",
    "sede": "Estadio de Nueva York/Nueva Jersey"
  },
  {
    "fecha": "2026-06-13",
    "hora": "06:00 PM",
    "local": "Haití",
    "visitante": "Escocia",
    "grupo": "C",
    "sede": "Estadio de Boston"
  },
  {
    "fecha": "2026-06-13",
    "hora": "09:00 PM",
    "local": "Australia",
    "visitante": "Turquía",
    "grupo": "D",
    "sede": "BC Place (Vancouver)"
  },
  {
    "fecha": "2026-06-14",
    "hora": "10:00 AM",
    "local": "Alemania",
    "visitante": "Curazao",
    "grupo": "E",
    "sede": "Estadio de Houston"
  },
  {
    "fecha": "2026-06-14",
    "hora": "01:00 PM",
    "local": "Países Bajos",
    "visitante": "Japón",
    "grupo": "F",
    "sede": "Estadio de Dallas"
  },
  {
    "fecha": "2026-06-14",
    "hora": "04:00 PM",
    "local": "Costa de Marfil",
    "visitante": "Ecuador",
    "grupo": "E",
    "sede": "Estadio de Filadelfia"
  },
  {
    "fecha": "2026-06-14",
    "hora": "07:00 PM",
    "local": "Suecia",
    "visitante": "Túnez",
    "grupo": "F",
    "sede": "Estadio Monterrey"
  },
  {
    "fecha": "2026-06-15",
    "hora": "09:00 AM",
    "local": "España",
    "visitante": "Cabo Verde",
    "grupo": "H",
    "sede": "Estadio de Atlanta"
  },
  {
    "fecha": "2026-06-15",
    "hora": "12:00 PM",
    "local": "Bélgica",
    "visitante": "Egipto",
    "grupo": "G",
    "sede": "Estadio de Seattle"
  },
  {
    "fecha": "2026-06-15",
    "hora": "03:00 PM",
    "local": "Arabia Saudita",
    "visitante": "Uruguay",
    "grupo": "H",
    "sede": "Estadio de Miami"
  },
  {
    "fecha": "2026-06-15",
    "hora": "06:00 PM",
    "local": "Irán",
    "visitante": "Nueva Zelanda",
    "grupo": "G",
    "sede": "Estadio de Los Ángeles"
  },
  {
    "fecha": "2026-06-16",
    "hora": "12:00 PM",
    "local": "Francia",
    "visitante": "Senegal",
    "grupo": "I",
    "sede": "Estadio de Nueva York/Nueva Jersey"
  },
  {
    "fecha": "2026-06-16",
    "hora": "03:00 PM",
    "local": "Irak",
    "visitante": "Noruega",
    "grupo": "I",
    "sede": "Estadio de Boston"
  },
  {
    "fecha": "2026-06-16",
    "hora": "06:00 PM",
    "local": "Argentina",
    "visitante": "Argelia",
    "grupo": "J",
    "sede": "Estadio de Kansas City"
  },
  {
    "fecha": "2026-06-16",
    "hora": "09:00 PM",
    "local": "Austria",
    "visitante": "Jordania",
    "grupo": "J",
    "sede": "Estadio del Área de la Bahía de San Francisco"
  },
  {
    "fecha": "2026-06-17",
    "hora": "10:00 AM",
    "local": "Portugal",
    "visitante": "RD Congo",
    "grupo": "K",
    "sede": "Estadio de Houston"
  },
  {
    "fecha": "2026-06-17",
    "hora": "01:00 PM",
    "local": "Inglaterra",
    "visitante": "Croacia",
    "grupo": "L",
    "sede": "Estadio de Dallas"
  },
  {
    "fecha": "2026-06-17",
    "hora": "04:00 PM",
    "local": "Ghana",
    "visitante": "Panamá",
    "grupo": "L",
    "sede": "Estadio de Toronto"
  },
  {
    "fecha": "2026-06-17",
    "hora": "07:00 PM",
    "local": "Uzbekistán",
    "visitante": "Colombia",
    "grupo": "K",
    "sede": "Estadio Azteca (Ciudad de México)"
  },
  {
    "fecha": "2026-06-18",
    "hora": "09:00 AM",
    "local": "República Checa",
    "visitante": "Sudáfrica",
    "grupo": "A",
    "sede": "Estadio de Atlanta"
  },
  {
    "fecha": "2026-06-18",
    "hora": "12:00 PM",
    "local": "Suiza",
    "visitante": "Bosnia y Herzegovina",
    "grupo": "B",
    "sede": "Estadio de Los Ángeles"
  },
  {
    "fecha": "2026-06-18",
    "hora": "03:00 PM",
    "local": "Canadá",
    "visitante": "Catar",
    "grupo": "B",
    "sede": "BC Place (Vancouver)"
  },
  {
    "fecha": "2026-06-18",
    "hora": "06:00 PM",
    "local": "México",
    "visitante": "Corea del Sur",
    "grupo": "A",
    "sede": "Estadio Guadalajara"
  },
  {
    "fecha": "2026-06-19",
    "hora": "12:00 PM",
    "local": "Estados Unidos",
    "visitante": "Australia",
    "grupo": "D",
    "sede": "Estadio de Seattle"
  },
  {
    "fecha": "2026-06-19",
    "hora": "03:00 PM",
    "local": "Escocia",
    "visitante": "Marruecos",
    "grupo": "C",
    "sede": "Estadio de Boston"
  },
  {
    "fecha": "2026-06-19",
    "hora": "05:30 PM",
    "local": "Brasil",
    "visitante": "Haití",
    "grupo": "C",
    "sede": "Estadio de Filadelfia"
  },
  {
    "fecha": "2026-06-19",
    "hora": "08:00 PM",
    "local": "Turquía",
    "visitante": "Paraguay",
    "grupo": "D",
    "sede": "Estadio del Área de la Bahía de San Francisco"
  },
  {
    "fecha": "2026-06-20",
    "hora": "10:00 AM",
    "local": "Países Bajos",
    "visitante": "Suecia",
    "grupo": "F",
    "sede": "Estadio de Houston"
  },
  {
    "fecha": "2026-06-20",
    "hora": "01:00 PM",
    "local": "Alemania",
    "visitante": "Costa de Marfil",
    "grupo": "E",
    "sede": "Estadio de Toronto"
  },
  {
    "fecha": "2026-06-20",
    "hora": "05:00 PM",
    "local": "Ecuador",
    "visitante": "Curazao",
    "grupo": "E",
    "sede": "Estadio de Kansas City"
  },
  {
    "fecha": "2026-06-20",
    "hora": "07:00 PM",
    "local": "Túnez",
    "visitante": "Japón",
    "grupo": "F",
    "sede": "Estadio Monterrey"
  },
  {
    "fecha": "2026-06-21",
    "hora": "09:00 AM",
    "local": "España",
    "visitante": "Arabia Saudita",
    "grupo": "H",
    "sede": "Estadio de Atlanta"
  },
  {
    "fecha": "2026-06-21",
    "hora": "12:00 PM",
    "local": "Bélgica",
    "visitante": "Irán",
    "grupo": "G",
    "sede": "Estadio de Los Ángeles"
  },
  {
    "fecha": "2026-06-21",
    "hora": "03:00 PM",
    "local": "Uruguay",
    "visitante": "Cabo Verde",
    "grupo": "H",
    "sede": "Estadio de Miami"
  },
  {
    "fecha": "2026-06-21",
    "hora": "06:00 PM",
    "local": "Nueva Zelanda",
    "visitante": "Egipto",
    "grupo": "G",
    "sede": "BC Place (Vancouver)"
  },
  {
    "fecha": "2026-06-22",
    "hora": "10:00 AM",
    "local": "Argentina",
    "visitante": "Austria",
    "grupo": "J",
    "sede": "Estadio de Dallas"
  },
  {
    "fecha": "2026-06-22",
    "hora": "02:00 PM",
    "local": "Francia",
    "visitante": "Irak",
    "grupo": "I",
    "sede": "Estadio de Filadelfia"
  },
  {
    "fecha": "2026-06-22",
    "hora": "05:00 PM",
    "local": "Noruega",
    "visitante": "Senegal",
    "grupo": "I",
    "sede": "Estadio de Nueva York/Nueva Jersey"
  },
  {
    "fecha": "2026-06-22",
    "hora": "08:00 PM",
    "local": "Jordania",
    "visitante": "Argelia",
    "grupo": "J",
    "sede": "Estadio del Área de la Bahía de San Francisco"
  },
  {
    "fecha": "2026-06-23",
    "hora": "10:00 AM",
    "local": "Portugal",
    "visitante": "Uzbekistán",
    "grupo": "K",
    "sede": "Estadio de Houston"
  },
  {
    "fecha": "2026-06-23",
    "hora": "01:00 PM",
    "local": "Inglaterra",
    "visitante": "Ghana",
    "grupo": "L",
    "sede": "Estadio de Boston"
  },
  {
    "fecha": "2026-06-23",
    "hora": "04:00 PM",
    "local": "Panamá",
    "visitante": "Croacia",
    "grupo": "L",
    "sede": "Estadio de Toronto"
  },
  {
    "fecha": "2026-06-23",
    "hora": "07:00 PM",
    "local": "Colombia",
    "visitante": "RD Congo",
    "grupo": "K",
    "sede": "Estadio Guadalajara"
  }
];

const BRACKET_MIGRATIONS = [
  // Dieciseisavos (Round of 32) -> Octavos (Round of 16)
  { fase: "r32", bracket_key: "R32_1", target_bracket_key: "R16_1" },
  { fase: "r32", bracket_key: "R32_2", target_bracket_key: "R16_1" },
  { fase: "r32", bracket_key: "R32_3", target_bracket_key: "R16_2" },
  { fase: "r32", bracket_key: "R32_4", target_bracket_key: "R16_2" },
  { fase: "r32", bracket_key: "R32_5", target_bracket_key: "R16_3" },
  { fase: "r32", bracket_key: "R32_6", target_bracket_key: "R16_3" },
  { fase: "r32", bracket_key: "R32_7", target_bracket_key: "R16_4" },
  { fase: "r32", bracket_key: "R32_8", target_bracket_key: "R16_4" },
  { fase: "r32", bracket_key: "R32_9", target_bracket_key: "R16_5" },
  { fase: "r32", bracket_key: "R32_10", target_bracket_key: "R16_5" },
  { fase: "r32", bracket_key: "R32_11", target_bracket_key: "R16_6" },
  { fase: "r32", bracket_key: "R32_12", target_bracket_key: "R16_6" },
  { fase: "r32", bracket_key: "R32_13", target_bracket_key: "R16_7" },
  { fase: "r32", bracket_key: "R32_14", target_bracket_key: "R16_7" },
  { fase: "r32", bracket_key: "R32_15", target_bracket_key: "R16_8" },
  { fase: "r32", bracket_key: "R32_16", target_bracket_key: "R16_8" },

  // Octavos -> Cuartos
  { fase: "r16", bracket_key: "R16_1", target_bracket_key: "Q_1" },
  { fase: "r16", bracket_key: "R16_2", target_bracket_key: "Q_1" },
  { fase: "r16", bracket_key: "R16_3", target_bracket_key: "Q_2" },
  { fase: "r16", bracket_key: "R16_4", target_bracket_key: "Q_2" },
  { fase: "r16", bracket_key: "R16_5", target_bracket_key: "Q_3" },
  { fase: "r16", bracket_key: "R16_6", target_bracket_key: "Q_3" },
  { fase: "r16", bracket_key: "R16_7", target_bracket_key: "Q_4" },
  { fase: "r16", bracket_key: "R16_8", target_bracket_key: "Q_4" },

  // Cuartos -> Semis
  { fase: "cuartos", bracket_key: "Q_1", target_bracket_key: "S_1" },
  { fase: "cuartos", bracket_key: "Q_2", target_bracket_key: "S_1" },
  { fase: "cuartos", bracket_key: "Q_3", target_bracket_key: "S_2" },
  { fase: "cuartos", bracket_key: "Q_4", target_bracket_key: "S_2" },

  // Semis -> Final
  { fase: "semis", bracket_key: "S_1", target_bracket_key: "F_1" },
  { fase: "semis", bracket_key: "S_2", target_bracket_key: "F_1" },

  // Final
  { fase: "final", bracket_key: "F_1", target_bracket_key: null }
];

export async function POST() {
  try {
    console.log("Insertando / actualizando países en Supabase...");
    const { error: cError } = await supabase
      .from("countries")
      .upsert(PAISES_MUNDIAL_2026, { onConflict: "name" });

    if (cError) throw cError;

    // Obtener los países mapeados por nombre para encontrar sus UUIDs
    const { data: dbCountries, error: fetchError } = await supabase
      .from("countries")
      .select("id, name");

    if (fetchError) throw fetchError;

    const countryMap = new Map<string, string>();
    (dbCountries ?? []).forEach((c) => {
      countryMap.set(c.name, c.id);
    });

    // 1. Limpiar partidos antiguos de fase de grupos y playoffs
    await supabase.from("partidos").delete().neq("id", "00000000-0000-0000-0000-000000000000");

    // 2. Generar y sembrar los 48 partidos de fase de grupos con fecha, hora y sede
    const partidosInsert = ARRAY_PARTIDOS_OFICIALES.map((p) => {
      const localId = countryMap.get(p.local);
      const visitanteId = countryMap.get(p.visitante);

      if (!localId || !visitanteId) {
        throw new Error(`No se encontró UUID para ${p.local} o ${p.visitante}. Asegúrate de que estén registrados.`);
      }

      return {
        grupo: p.grupo,
        local_country_id: localId,
        visitante_country_id: visitanteId,
        local_score: null,
        visitante_score: null,
        fase: "grupos",
        fecha: p.fecha,
        hora: p.hora,
        sede: p.sede
      };
    });

    const { error: pError } = await supabase.from("partidos").insert(partidosInsert);
    if (pError) throw pError;

    // 3. Inicializar toda la fase de eliminatoria (Round of 32 hasta la Final) vacía
    const bracketInsert = BRACKET_MIGRATIONS.map((b) => ({
      fase: b.fase,
      bracket_key: b.bracket_key,
      target_bracket_key: b.target_bracket_key,
      local_country_id: null,
      visitante_country_id: null,
      local_score: null,
      visitante_score: null
    }));

    const { error: bError } = await supabase.from("partidos").insert(bracketInsert);
    if (bError) throw bError;

    return NextResponse.json({ 
      message: "¡Se cargaron los 48 países, se sembraron los 48 partidos oficiales de Fase de Grupos y se configuró el árbol de eliminatorias con éxito!" 
    });
  } catch (error: any) {
    const message = error?.message || error?.details || "Error durante la siembra de la quiniela";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
