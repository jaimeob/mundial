import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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
      .update({
        nombre: name,
        image_url: imageUrl,
        primer_pais_id: primerPaisId,
        segundo_pais_id: segundoPaisId
      })
      .eq("id", id)
      .select("id, nombre, image_url, created_at")
      .single();

    if (error) throw error;

    return NextResponse.json({
      user: {
        id: data.id,
        name: data.nombre,
        imageUrl: data.image_url,
        createdAt: data.created_at,
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error al actualizar participante";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { error } = await supabase.from("participantes").delete().eq("id", id);

    if (error) throw error;

    return NextResponse.json({ message: "Participante eliminado con éxito" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error al eliminar participante";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
