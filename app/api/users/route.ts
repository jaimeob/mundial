import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("participantes")
      .select(`
        id,
        nombre,
        image_url,
        created_at,
        primerPais:primer_pais_id(id, name, group_label, tier),
        segundoPais:segundo_pais_id(id, name, group_label, tier)
      `)
      .order("created_at", { ascending: true });

    if (error) throw error;

    const users = (data ?? []).map((row: any) => ({
      id: row.id,
      name: row.nombre,
      imageUrl: row.image_url,
      createdAt: row.created_at,
      primerPais: row.primerPais
        ? {
            id: row.primerPais.id,
            name: row.primerPais.name,
            groupLabel: row.primerPais.group_label,
            tier: row.primerPais.tier,
          }
        : null,
      segundoPais: row.segundoPais
        ? {
            id: row.segundoPais.id,
            name: row.segundoPais.name,
            groupLabel: row.segundoPais.group_label,
            tier: row.segundoPais.tier,
          }
        : null,
    }));

    return NextResponse.json({ users });
  } catch (error: any) {
    const message = error?.message || error?.details || "Error al obtener participantes";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const name = body?.name?.trim();
    const imageUrl = body?.imageUrl?.trim() || null;
    const primerPaisId = body?.primerPaisId || null;
    const segundoPaisId = body?.segundoPaisId || null;

    if (!name) {
      return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("participantes")
      .insert({
        nombre: name,
        image_url: imageUrl,
        primer_pais_id: primerPaisId,
        segundo_pais_id: segundoPaisId
      })
      .select("id, nombre, image_url, created_at")
      .single();

    if (error) throw error;

    return NextResponse.json({
      user: {
        id: data.id,
        name: data.nombre,
        imageUrl: data.image_url,
        createdAt: data.created_at,
        primerPais: null,
        segundoPais: null,
      },
    });
  } catch (error: any) {
    const message = error?.message || error?.details || "Error al crear participante";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
