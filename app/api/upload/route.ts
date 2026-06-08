import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No se subió ningún archivo" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Generar un nombre único para evitar colisiones
    const timestamp = Date.now();
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filename = `${timestamp}_${safeName}`;
    
    const publicPath = path.join(process.cwd(), "public", "uploads");
    const filePath = path.join(publicPath, filename);

    // Asegurar que el directorio existe
    await fs.mkdir(publicPath, { recursive: true });

    // Guardar el archivo en disco
    await fs.writeFile(filePath, buffer);

    // Retornar la ruta accesible públicamente
    return NextResponse.json({ imageUrl: `/uploads/${filename}` });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error al subir la imagen";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
