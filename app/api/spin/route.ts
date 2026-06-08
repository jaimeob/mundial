import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const userId = body?.userId?.trim();
    const type = body?.type?.trim(); // 'bueno' o 'malo'

    if (!userId) {
      return NextResponse.json({ error: "userId es obligatorio" }, { status: 400 });
    }

    if (!type || !["bueno", "malo"].includes(type)) {
      return NextResponse.json({ error: "El tipo de sorteo debe ser 'bueno' o 'malo'" }, { status: 400 });
    }

    // 1. Obtener datos del participante
    const { data: participant, error: pError } = await supabase
      .from("participantes")
      .select("id, nombre, primer_pais_id, segundo_pais_id")
      .eq("id", userId)
      .single();

    if (pError || !participant) {
      return NextResponse.json({ error: "Participante no encontrado" }, { status: 404 });
    }

    if (type === "bueno" && participant.primer_pais_id) {
      return NextResponse.json({ error: "Este participante ya tiene asignado un país bueno." }, { status: 400 });
    }

    if (type === "malo" && participant.segundo_pais_id) {
      return NextResponse.json({ error: "Este participante ya tiene asignado un país malo." }, { status: 400 });
    }

    // 2. Obtener lista de IDs de países ya asignados del tipo solicitado
    const colName = type === "bueno" ? "primer_pais_id" : "segundo_pais_id";
    const { data: takenResult, error: tError } = await supabase
      .from("participantes")
      .select(colName)
      .not(colName, "is", null);

    if (tError) throw tError;

    const takenIds = (takenResult ?? []).map((r: any) => r[colName]);

    // 3. Buscar los países disponibles del tier solicitado
    let queryBuilder = supabase
      .from("countries")
      .select("id, name, group_label, tier")
      .eq("tier", type);

    if (takenIds.length > 0) {
      // Filtrar los países que ya han sido asignados
      queryBuilder = queryBuilder.not("id", "in", `(${takenIds.join(",")})`);
    }

    const { data: availableCountries, error: cError } = await queryBuilder;

    if (cError) throw cError;

    if (!availableCountries || availableCountries.length === 0) {
      return NextResponse.json(
        { error: `No hay más países ${type === "bueno" ? "buenos" : "malos"} disponibles en este momento.` },
        { status: 409 }
      );
    }

    // 4. Seleccionar un país aleatorio de los disponibles
    const randomIndex = Math.floor(Math.random() * availableCountries.length);
    const assignedCountry = availableCountries[randomIndex];

    // 5. Asignar el país al participante en la base de datos
    const updatePayload = type === "bueno" 
      ? { primer_pais_id: assignedCountry.id }
      : { segundo_pais_id: assignedCountry.id };

    const { error: uError } = await supabase
      .from("participantes")
      .update(updatePayload)
      .eq("id", userId);

    if (uError) throw uError;

    return NextResponse.json({
      result: {
        countryId: assignedCountry.id,
        countryName: assignedCountry.name,
        groupLabel: assignedCountry.group_label,
        tier: assignedCountry.tier,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error al realizar el sorteo";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
