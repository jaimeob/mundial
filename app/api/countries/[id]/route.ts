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
    const groupLabel = body?.groupLabel?.trim();
    const tier = body?.tier?.trim();

    if (!name || !groupLabel || !tier) {
      return NextResponse.json({ error: "Faltan campos obligatorios" }, { status: 400 });
    }

    if (!["bueno", "malo", "otro"].includes(tier)) {
      return NextResponse.json({ error: "El tier debe ser 'bueno', 'malo' o 'otro'" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("countries")
      .update({
        name,
        group_label: groupLabel,
        tier
      })
      .eq("id", id)
      .select("id, name, group_label, tier")
      .single();

    if (error) throw error;

    return NextResponse.json({
      country: {
        id: data.id,
        name: data.name,
        groupLabel: data.group_label,
        tier: data.tier,
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error al actualizar país";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { error } = await supabase.from("countries").delete().eq("id", id);

    if (error) throw error;

    return NextResponse.json({ message: "País eliminado con éxito" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error al eliminar país";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
