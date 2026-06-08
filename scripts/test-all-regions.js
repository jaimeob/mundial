const { Client } = require("pg");

const regions = [
  "us-east-1",
  "us-east-2",
  "us-west-1",
  "us-west-2",
  "ca-central-1",
  "sa-east-1",
  "eu-central-1",
  "eu-west-1",
  "eu-west-2",
  "eu-west-3",
  "eu-north-1",
  "ap-northeast-1",
  "ap-northeast-2",
  "ap-south-1",
  "ap-southeast-1",
  "ap-southeast-2"
];

async function scan() {
  const password = "BayernMun123";
  const projectRef = "hxuigjcqmuxfsamakiir";

  console.log("=== INICIANDO ESCANEO DE TODAS LAS REGIONES DE SUPABASE ===");

  for (const region of regions) {
    const host = `aws-0-${region}.pooler.supabase.com`;
    const connectionString = `postgresql://postgres.${projectRef}:${password}@${host}:5432/postgres`;

    const client = new Client({
      connectionString,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 1500,
    });

    try {
      await client.connect();
      console.log(`\n🎉 ¡CONEXIÓN EXITOSA EN LA REGIÓN: ${region}!`);
      console.log(`Fórmula recomendada: postgresql://postgres.${projectRef}:${password}@${host}:5432/postgres`);
      await client.end();
      return;
    } catch (err) {
      if (err.message.includes("tenant/user") && err.message.includes("not found")) {
        // Tenant no existe en esta región, seguimos buscando
        process.stdout.write(".");
      } else if (err.message.includes("password authentication failed")) {
        console.log(`\n🔑 REGIÓN ENCONTRADA: ${region} (Pero falló la contraseña: ${err.message})`);
        client.end().catch(() => {});
        return;
      } else {
        console.log(`\n⚠️ Región ${region} respondió con error: ${err.message}`);
        client.end().catch(() => {});
      }
    }
  }
  console.log("\n❌ El escaneo terminó y ninguna región de Supabase reconoció el proyecto 'hxuigjcqmuxfsamakiir'.");
}

scan();
