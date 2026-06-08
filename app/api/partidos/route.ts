import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

export async function GET() {
  try {
    const { data: dbPartidos, error } = await supabase
      .from("partidos")
      .select(`
        id,
        grupo,
        fase,
        bracket_key,
        target_bracket_key,
        local_score,
        visitante_score,
        local:local_country_id(id, name, group_label, tier),
        visitante:visitante_country_id(id, name, group_label, tier),
        winner:winner_country_id(id, name, group_label, tier)
      `)
      .order("created_at", { ascending: true });

    if (error) throw error;

    const partidos = (dbPartidos ?? []).map((p: any) => ({
      id: p.id,
      grupo: p.grupo,
      fase: p.fase,
      bracketKey: p.bracket_key,
      targetBracketKey: p.target_bracket_key,
      localScore: p.local_score,
      visitanteScore: p.visitante_score,
      local: p.local ? { id: p.local.id, name: p.local.name, groupLabel: p.local.group_label, tier: p.local.tier } : null,
      visitante: p.visitante ? { id: p.visitante.id, name: p.visitante.name, groupLabel: p.visitante.group_label, tier: p.visitante.tier } : null,
      winner: p.winner ? { id: p.winner.id, name: p.winner.name, groupLabel: p.winner.group_label, tier: p.winner.tier } : null,
    }));

    return NextResponse.json({ partidos });
  } catch (error: any) {
    const message = error?.message || error?.details || "Error al obtener partidos";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const partidoId = body?.id;
    const localScore = body?.localScore !== undefined ? parseInt(body.localScore) : null;
    const visitanteScore = body?.visitanteScore !== undefined ? parseInt(body.visitanteScore) : null;
    const winnerCountryId = body?.winnerCountryId || null;

    if (!partidoId) {
      return NextResponse.json({ error: "id del partido es obligatorio" }, { status: 400 });
    }

    // Actualizar el partido
    const { data, error } = await supabase
      .from("partidos")
      .update({
        local_score: localScore,
        visitante_score: visitanteScore,
        winner_country_id: winnerCountryId
      })
      .eq("id", partidoId)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ message: "Partido guardado con éxito", partido: data });
  } catch (error: any) {
    const message = error?.message || error?.details || "Error al guardar el partido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
