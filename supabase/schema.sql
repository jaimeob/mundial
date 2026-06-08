-- Habilitar pgcrypto para UUIDs
create extension if not exists "pgcrypto";

-- Eliminar tablas antiguas si existen (para recrear esquema limpio)
drop table if exists public.partidos cascade;
drop table if exists public.participantes cascade;
drop table if exists public.countries cascade;

-- Tabla de países del Mundial 2026
create table public.countries (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  group_label text not null, -- Grupo A, Grupo B, etc.
  tier text not null check (tier in ('bueno', 'malo', 'otro')), -- Clasificación para sorteos
  created_at timestamptz not null default now()
);

-- Tabla de participantes
create table public.participantes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  primer_pais_id uuid references public.countries(id) on delete set null, -- Relación País Bueno
  segundo_pais_id uuid references public.countries(id) on delete set null, -- Relación País Malo
  image_url text, -- Ruta de la foto local /uploads/archivo.png
  created_at timestamptz not null default now(),
  unique (primer_pais_id), -- Un país bueno solo puede ser asignado una vez
  unique (segundo_pais_id) -- Un país malo solo puede ser asignado una vez
);

-- Tabla de Partidos (Group Stage and Brackets)
create table public.partidos (
  id uuid primary key default gen_random_uuid(),
  grupo text, -- 'A', 'B', ..., 'L', null para eliminatorias
  local_country_id uuid references public.countries(id) on delete cascade,
  visitante_country_id uuid references public.countries(id) on delete cascade,
  local_score integer,
  visitante_score integer,
  fase text not null check (fase in ('grupos', 'r32', 'r16', 'cuartos', 'semis', 'final')),
  bracket_key text, -- Clave del partido en eliminatorias (ej: 'R32_1', 'R16_1')
  target_bracket_key text, -- Siguiente llave a la que avanza el ganador (ej: 'R16_1')
  winner_country_id uuid references public.countries(id) on delete set null, -- Ganador del partido
  fecha text, -- Fecha formateada del encuentro
  hora text,  -- Hora del encuentro
  sede text,  -- Estadio sede del encuentro
  created_at timestamptz not null default now()
);

-- Crear índices de velocidad
create index if not exists participantes_primer_pais_idx on public.participantes(primer_pais_id);
create index if not exists participantes_segundo_pais_idx on public.participantes(segundo_pais_id);
create index if not exists partidos_local_country_idx on public.partidos(local_country_id);
create index if not exists partidos_visitante_country_idx on public.partidos(visitante_country_id);

-- Desactivar Row Level Security (RLS) por completo para libre edición desde Next.js
alter table public.countries disable row level security;
alter table public.participantes disable row level security;
alter table public.partidos disable row level security;

-- Insertar los 48 países del Mundial de Fútbol 2026 distribuidos por grupos y clasificados por tiers
insert into public.countries (name, group_label, tier)
values
  -- Grupo A
  ('México', 'Grupo A', 'malo'),
  ('Sudáfrica', 'Grupo A', 'otro'),
  ('Corea del Sur', 'Grupo A', 'malo'),
  ('República Checa', 'Grupo A', 'otro'),
  
  -- Grupo B
  ('Canadá', 'Grupo B', 'malo'),
  ('Bosnia y Herzegovina', 'Grupo B', 'otro'),
  ('Catar', 'Grupo B', 'otro'),
  ('Suiza', 'Grupo B', 'malo'),
  
  -- Grupo C
  ('Brasil', 'Grupo C', 'bueno'),
  ('Marruecos', 'Grupo C', 'malo'),
  ('Haití', 'Grupo C', 'otro'),
  ('Escocia', 'Grupo C', 'malo'),
  
  -- Grupo D
  ('Estados Unidos', 'Grupo D', 'malo'),
  ('Paraguay', 'Grupo D', 'otro'),
  ('Australia', 'Grupo D', 'otro'),
  ('Turquía', 'Grupo D', 'otro'),
  
  -- Grupo E
  ('Alemania', 'Grupo E', 'bueno'),
  ('Curazao', 'Grupo E', 'otro'),
  ('Costa de Marfil', 'Grupo E', 'otro'),
  ('Ecuador', 'Grupo E', 'malo'),
  
  -- Grupo F
  ('Países Bajos', 'Grupo F', 'bueno'),
  ('Japón', 'Grupo F', 'malo'),
  ('Suecia', 'Grupo F', 'otro'),
  ('Túnez', 'Grupo F', 'otro'),
  
  -- Grupo G
  ('España', 'Grupo G', 'bueno'),
  ('Cabo Verde', 'Grupo G', 'otro'),
  ('Arabia Saudita', 'Grupo G', 'otro'),
  ('Uruguay', 'Grupo G', 'bueno'),
  
  -- Grupo H
  ('Bélgica', 'Grupo H', 'bueno'),
  ('Egipto', 'Grupo H', 'otro'),
  ('Irán', 'Grupo H', 'otro'),
  ('Nueva Zelanda', 'Grupo H', 'otro'),
  
  -- Grupo I
  ('Francia', 'Grupo I', 'bueno'),
  ('Senegal', 'Grupo I', 'malo'),
  ('Irak', 'Grupo I', 'otro'),
  ('Noruega', 'Grupo I', 'bueno'),
  
  -- Grupo J
  ('Argentina', 'Grupo J', 'bueno'),
  ('Argelia', 'Grupo J', 'otro'),
  ('Austria', 'Grupo J', 'malo'),
  ('Jordania', 'Grupo J', 'otro'),
  
  -- Grupo K
  ('Portugal', 'Grupo K', 'bueno'),
  ('RD Congo', 'Grupo K', 'otro'),
  ('Uzbekistán', 'Grupo K', 'otro'),
  ('Colombia', 'Grupo K', 'bueno'),
  
  -- Grupo L
  ('Inglaterra', 'Grupo L', 'bueno'),
  ('Croacia', 'Grupo L', 'malo'),
  ('Ghana', 'Grupo L', 'otro'),
  ('Panamá', 'Grupo L', 'otro')
on conflict (name) do update
set group_label = excluded.group_label,
    tier = excluded.tier;
