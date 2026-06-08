import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

export async function GET() {
  try {
    const { data, error } = await supabase
      .from("countries")
      .select("id, name, group_label, tier")
      .order("group_label", { ascending: true })
      .order("name", { ascending: true });

    if (error) throw error;

    const countries = (data ?? []).map((row: any) => ({
      id: row.id,
      name: row.name,
      groupLabel: row.group_label,
      tier: row.tier,
    }));

    return NextResponse.json({ countries });
  } catch (error: any) {
    const message = error?.message || error?.details || "Error al obtener países";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const name = body?.name?.trim();
    const groupLabel = body?.groupLabel?.trim() || "Grupo A";
    const tier = body?.tier?.trim() || "otro";

    if (!name) {
      return NextResponse.json({ error: "El nombre del país es obligatorio" }, { status: 400 });
    }

    if (!["bueno", "malo", "otro"].includes(tier)) {
      return NextResponse.json({ error: "El tier debe ser 'bueno', 'malo' o 'otro'" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("countries")
      .insert({
        name,
        group_label: groupLabel,
        tier
      })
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
  } catch (error: any) {
    const message = error?.message || error?.details || "Error al crear país";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
