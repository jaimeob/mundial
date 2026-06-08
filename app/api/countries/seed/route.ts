import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

const PAISES_MUNDIAL_2026 = [
  // Grupo A
  { name: "México", group_label: "Grupo A", tier: "malo" },
  { name: "Sudáfrica", group_label: "Grupo A", tier: "otro" },
  { name: "Corea del Sur", group_label: "Grupo A", tier: "malo" },
  { name: "Chequia", group_label: "Grupo A", tier: "otro" },
  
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
  { name: "España", group_label: "Grupo H", tier: "bueno" }, // Note: Seeding to Grupo G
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

const CALENDARIO_FASE_DE_GRUPOS = [
  {
    grupo: "A",
    partidos: [
      { local: "México", visitante: "Sudáfrica" },
      { local: "Corea del Sur", visitante: "Chequia" },
      { local: "Chequia", visitante: "Sudáfrica" },
      { local: "México", visitante: "Corea del Sur" },
      { local: "Chequia", visitante: "México" },
      { local: "Sudáfrica", visitante: "Corea del Sur" }
    ]
  },
  {
    grupo: "B",
    partidos: [
      { local: "Canadá", visitante: "Bosnia y Herzegovina" },
      { local: "Catar", visitante: "Suiza" },
      { local: "Suiza", visitante: "Bosnia y Herzegovina" },
      { local: "Canadá", visitante: "Catar" },
      { local: "Suiza", visitante: "Canadá" },
      { local: "Bosnia y Herzegovina", visitante: "Catar" }
    ]
  },
  {
    grupo: "C",
    partidos: [
      { local: "Brasil", visitante: "Marruecos" },
      { local: "Haití", visitante: "Escocia" },
      { local: "Escocia", visitante: "Marruecos" },
      { local: "Brasil", visitante: "Haití" },
      { local: "Brasil", visitante: "Escocia" },
      { local: "Marruecos", visitante: "Haití" }
    ]
  },
  {
    grupo: "D",
    partidos: [
      { local: "Estados Unidos", visitante: "Paraguay" },
      { local: "Australia", visitante: "Turquía" },
      { local: "Estados Unidos", visitante: "Australia" },
      { local: "Turquía", visitante: "Paraguay" },
      { local: "Estados Unidos", visitante: "Turquía" },
      { local: "Paraguay", visitante: "Australia" }
    ]
  },
  {
    grupo: "E",
    partidos: [
      { local: "Alemania", visitante: "Curazao" },
      { local: "Costa de Marfil", visitante: "Ecuador" },
      { local: "Alemania", visitante: "Costa de Marfil" },
      { local: "Ecuador", visitante: "Curazao" },
      { local: "Alemania", visitante: "Ecuador" },
      { local: "Curazao", visitante: "Costa de Marfil" }
    ]
  },
  {
    grupo: "F",
    partidos: [
      { local: "Países Bajos", visitante: "Japón" },
      { local: "Suecia", visitante: "Túnez" },
      { local: "Países Bajos", visitante: "Suecia" },
      { local: "Japón", visitante: "Túnez" },
      { local: "Países Bajos", visitante: "Túnez" },
      { local: "Japón", visitante: "Suecia" }
    ]
  },
  {
    grupo: "G",
    partidos: [
      { local: "España", visitante: "Cabo Verde" },
      { local: "Arabia Saudita", visitante: "Uruguay" },
      { local: "España", visitante: "Arabia Saudita" },
      { local: "Uruguay", visitante: "Cabo Verde" },
      { local: "España", visitante: "Uruguay" },
      { local: "Cabo Verde", visitante: "Arabia Saudita" }
    ]
  },
  {
    grupo: "H",
    partidos: [
      { local: "Bélgica", visitante: "Egipto" },
      { local: "Irán", visitante: "Nueva Zelanda" },
      { local: "Bélgica", visitante: "Irán" },
      { local: "Nueva Zelanda", visitante: "Egipto" },
      { local: "Bélgica", visitante: "Nueva Zelanda" },
      { local: "Egipto", visitante: "Irán" }
    ]
  },
  {
    grupo: "I",
    partidos: [
      { local: "Francia", visitante: "Senegal" },
      { local: "Irak", visitante: "Noruega" },
      { local: "Noruega", visitante: "Francia" },
      { local: "Senegal", visitante: "Irak" },
      { local: "Francia", visitante: "Irak" },
      { local: "Noruega", visitante: "Senegal" }
    ]
  },
  {
    grupo: "J",
    partidos: [
      { local: "Argentina", visitante: "Argelia" },
      { local: "Austria", visitante: "Jordania" },
      { local: "Argentina", visitante: "Austria" },
      { local: "Argelia", visitante: "Jordania" },
      { local: "Argentina", visitante: "Jordania" },
      { local: "Argelia", visitante: "Austria" }
    ]
  },
  {
    grupo: "K",
    partidos: [
      { local: "Portugal", visitante: "RD Congo" },
      { local: "Uzbekistán", visitante: "Colombia" },
      { local: "Portugal", visitante: "Uzbekistán" },
      { local: "Colombia", visitante: "RD Congo" },
      { local: "Colombia", visitante: "Portugal" },
      { local: "RD Congo", visitante: "Uzbekistán" }
    ]
  },
  {
    grupo: "L",
    partidos: [
      { local: "Inglaterra", visitante: "Croacia" },
      { local: "Ghana", visitante: "Panamá" },
      { local: "Inglaterra", visitante: "Ghana" },
      { local: "Panamá", visitante: "Croacia" },
      { local: "Panamá", visitante: "Inglaterra" },
      { local: "Croacia", visitante: "Ghana" }
    ]
  }
];

export async function POST() {
  try {
    console.log("Soli-sembrando países...");
    // 1. Asegurar países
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

    // 2. Limpiar partidos antiguos de fase de grupos
    await supabase.from("partidos").delete().eq("fase", "grupos");

    // 3. Generar y sembrar los 72 partidos de fase de grupos
    const partidosInsert = [];
    for (const grupoInfo of CALENDARIO_FASE_DE_GRUPOS) {
      for (const p of grupoInfo.partidos) {
        const localId = countryMap.get(p.local);
        const visitanteId = countryMap.get(p.visitante);

        if (!localId || !visitanteId) {
          console.warn(`No se encontró UUID para ${p.local} o ${p.visitante}`);
          continue;
        }

        partidosInsert.push({
          grupo: grupoInfo.grupo,
          local_country_id: localId,
          visitante_country_id: visitanteId,
          fase: "grupos",
        });
      }
    }

    const { error: pError } = await supabase.from("partidos").insert(partidosInsert);
    if (pError) throw pError;

    return NextResponse.json({ 
      message: "¡Se cargaron los 48 países y se generaron los 72 partidos de Fase de Grupos con éxito!" 
    });
  } catch (error: any) {
    const message = error?.message || error?.details || "Error durante la siembra de partidos";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
