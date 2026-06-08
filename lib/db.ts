import { Pool } from "pg";
import fs from "fs";
import path from "path";

let pool: Pool | null = null;
let databaseInitialized = false;

export function getDbPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("Falta la variable de entorno DATABASE_URL de la base de datos.");
    }
    
    pool = new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
  }
  return pool;
}

/**
 * Verifica si las tablas existen en la base de datos de Supabase.
 * Si no existen, lee y ejecuta el archivo supabase/schema.sql de forma automática.
 */
export async function ensureTablesExist() {
  if (databaseInitialized) return;
  
  const dbPool = getDbPool();
  const client = await dbPool.connect();
  
  try {
    // Verificar si existe la tabla 'countries' en el esquema público
    const checkResult = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'countries'
      );
    `);
    
    const tablesExist = checkResult.rows[0]?.exists;
    
    if (!tablesExist) {
      console.log("🔄 Las tablas no existen en Supabase. Inicializando base de datos de forma automática...");
      
      const sqlPath = path.join(process.cwd(), "supabase", "schema.sql");
      const sql = fs.readFileSync(sqlPath, "utf8");
      
      // Ejecutar la migración en un bloque transaccional atómico
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("COMMIT");
      
      console.log("🎉 ¡Base de datos inicializada y países del Mundial 2026 cargados exitosamente!");
    } else {
      console.log("✅ Conexión con Supabase verificada (las tablas ya existen).");
    }
    
    databaseInitialized = true;
  } catch (error) {
    console.error("❌ Error durante la inicialización automática de la base de datos:", error);
  } finally {
    client.release();
  }
}

export async function query(text: string, params?: any[]) {
  // Asegura de que la base de datos está creada antes de realizar cualquier consulta
  await ensureTablesExist();
  const dbPool = getDbPool();
  return dbPool.query(text, params);
}
