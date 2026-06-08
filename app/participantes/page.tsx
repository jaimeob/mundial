"use client";

import { useEffect, useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  User,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  Edit2,
  Image as ImageIcon,
  Loader2,
  Save,
  X,
  UploadCloud,
  ChevronLeft,
  Trophy,
  Users,
  Globe,
  Calendar
} from "lucide-react";

type Country = {
  id: string;
  name: string;
  groupLabel: string;
  tier: "bueno" | "malo" | "otro";
};

type Participant = {
  id: string;
  name: string;
  imageUrl: string | null;
  createdAt: string;
  primerPais: Country | null;
  segundoPais: Country | null;
};

export default function ParticipantesPage() {
  const [users, setUsers] = useState<Participant[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Form states
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [manualPrimerPais, setManualPrimerPais] = useState("");
  const [manualSegundoPais, setManualSegundoPais] = useState("");

  const loadData = async () => {
    setIsLoadingUsers(true);
    try {
      const [resUsers, resCountries] = await Promise.all([
        fetch("/api/users", { cache: "no-store" }),
        fetch("/api/countries", { cache: "no-store" })
      ]);
      const dataUsers = await resUsers.json();
      const dataCountries = await resCountries.json();
      
      setUsers(dataUsers.users ?? []);
      setCountries(dataCountries.countries ?? []);
    } catch (err) {
      setError("Error al cargar los datos del servidor.");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError("");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Fallo en la subida de imagen");
      setNewImageUrl(payload.imageUrl);
      setMessage("¡Imagen subida localmente con éxito!");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Error al subir imagen");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveParticipant = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsCreatingUser(true);

    try {
      const isEditing = !!editingUserId;
      const url = isEditing ? `/api/users/${editingUserId}` : "/api/users";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          imageUrl: newImageUrl,
          primerPaisId: manualPrimerPais || null,
          segundoPaisId: manualSegundoPais || null
        }),
      });

      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "No se pudo guardar el participante");

      await loadData();
      
      // Reset form
      setEditingUserId(null);
      setNewName("");
      setNewImageUrl("");
      setManualPrimerPais("");
      setManualSegundoPais("");
      setMessage(`¡Participante ${isEditing ? "actualizado" : "creado"} con éxito!`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Error desconocido");
    } finally {
      setIsCreatingUser(false);
    }
  };

  const handleEditClick = (user: Participant) => {
    setEditingUserId(user.id);
    setNewName(user.name);
    setNewImageUrl(user.imageUrl ?? "");
    setManualPrimerPais(user.primerPais?.id ?? "");
    setManualSegundoPais(user.segundoPais?.id ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteClick = async (id: string, name: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar a "${name}"? Se liberarán sus selecciones de países.`)) return;
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/users/${id}`, { method: "DELETE" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Error al eliminar");
      
      await loadData();
      setMessage(`Se eliminó a "${name}" de la quiniela.`);
    } catch (delError) {
      setError(delError instanceof Error ? delError.message : "Error de red.");
    }
  };

  const filteredUsers = users.filter((u) => u.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#020314] text-slate-100 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0c103f] via-[#020314] to-[#010107] pb-12">
      {/* Header */}
      <header className="border-b border-indigo-950 bg-[#040621]/90 backdrop-blur-md sticky top-0 z-40 px-4 py-4 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="bg-indigo-950/80 p-2 rounded-xl text-indigo-300 border border-indigo-900/40 hover:bg-indigo-900 transition">
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-xl font-black text-white flex items-center gap-2">
                Participantes <span className="text-indigo-400">Quiniela</span>
              </h1>
              <p className="text-[10px] text-indigo-300/60 font-bold uppercase tracking-widest">Gestión y Edición de Jugadores</p>
            </div>
          </div>
          
          <nav className="flex items-center gap-1.5 bg-indigo-950/60 p-1.5 rounded-2xl border border-indigo-900/50">
            <Link href="/" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Trophy className="h-4 w-4" /> Sorteo
            </Link>
            <Link href="/fixture" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Fixture
            </Link>
            <span className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md flex items-center gap-2">
              <Users className="h-4 w-4" /> Participantes
            </span>
            <Link href="/paises" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Globe className="h-4 w-4" /> Países
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Form Panel */}
        <section className="w-full lg:w-[380px] rounded-2xl border border-indigo-900/60 bg-[#060828]/95 p-6 shadow-lg h-fit">
          <h2 className="text-xs font-black uppercase tracking-[0.25em] text-amber-400 flex items-center gap-2 mb-5">
            <Plus className="h-4 w-4" />
            <span>{editingUserId ? "EDITAR PARTICIPANTE" : "NUEVO PARTICIPANTE"}</span>
          </h2>

          <form className="space-y-4" onSubmit={handleSaveParticipant}>
            
            {/* Local Image Upload Widget */}
            <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-indigo-900 bg-[#040622] mb-3">
              {newImageUrl ? (
                <div className="relative mb-3 group">
                  <Image
                    src={newImageUrl}
                    alt="Preview Profile"
                    width={80}
                    height={80}
                    unoptimized
                    className="h-20 w-20 rounded-full object-cover border-2 border-indigo-500 shadow-md"
                  />
                  <button
                    type="button"
                    onClick={() => setNewImageUrl("")}
                    className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition duration-200 hover:bg-rose-500"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-2 text-indigo-400">
                  <UploadCloud className="h-8 w-8 mb-1.5 stroke-1.5" />
                  <p className="text-[10px] font-bold text-center uppercase tracking-wide">Foto de Perfil (Local)</p>
                </div>
              )}

              <label className="cursor-pointer bg-indigo-950/80 hover:bg-indigo-900 text-indigo-200 border border-indigo-900/60 font-bold text-[10px] py-1.5 px-3 rounded-lg flex items-center gap-1.5 transition">
                <ImageIcon className="h-3 w-3" />
                <span>{isUploading ? "SUBIENDO..." : "SELECCIONAR FOTO"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
            </div>

            {/* Image URL fallback path */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">Ruta de la Foto (Opcional)</label>
              <input
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Ej: /uploads/foto.jpg"
                className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3.5 py-2.5 text-xs font-semibold placeholder:text-indigo-400/20 text-slate-100 outline-none focus:border-indigo-800"
              />
            </div>

            {/* Name */}
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">Nombre del Participante</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej: Jaime Ojeda"
                className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3.5 py-2.5 text-xs font-semibold placeholder:text-indigo-400/20 text-slate-100 outline-none focus:border-indigo-800"
                required
              />
            </div>

            {/* Manual Assignment Options (Only shown in Edit mode) */}
            {editingUserId && (
              <div className="border-t border-indigo-950 pt-3 mt-3 space-y-3.5">
                <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest">ASIGNACIÓN DE SELECCIONES</p>
                
                {/* Primer País (Bueno) */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">País Bueno (🌟)</label>
                  <select
                    value={manualPrimerPais}
                    onChange={(e) => setManualPrimerPais(e.target.value)}
                    className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3 py-2 text-xs font-semibold text-slate-200 outline-none focus:border-indigo-800"
                  >
                    <option value="">-- Sin asignar / Vacío --</option>
                    {countries
                      .filter((c) => c.tier === "bueno")
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.groupLabel})
                        </option>
                      ))}
                  </select>
                </div>

                {/* Segundo País (Malo) */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">País Malo (💀)</label>
                  <select
                    value={manualSegundoPais}
                    onChange={(e) => setManualSegundoPais(e.target.value)}
                    className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3 py-2 text-xs font-semibold text-slate-200 outline-none focus:border-indigo-800"
                  >
                    <option value="">-- Sin asignar / Vacío --</option>
                    {countries
                      .filter((c) => c.tier === "malo")
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.groupLabel})
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              {editingUserId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingUserId(null);
                    setNewName("");
                    setNewImageUrl("");
                    setManualPrimerPais("");
                    setManualSegundoPais("");
                  }}
                  className="flex-1 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold text-xs py-2.5 transition"
                >
                  CANCELAR
                </button>
              )}
              <button
                type="submit"
                disabled={isCreatingUser}
                className="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs py-2.5 shadow-md transition flex items-center justify-center gap-1.5"
              >
                {isCreatingUser ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                <span>{editingUserId ? "ACTUALIZAR" : "REGISTRAR"}</span>
              </button>
            </div>

            {message && (
              <p className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-lg text-center">
                {message}
              </p>
            )}
            {error && (
              <p className="text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-lg text-center">
                {error}
              </p>
            )}
          </form>
        </section>

        {/* Data Grid Panel */}
        <section className="flex-1 rounded-2xl border border-indigo-900/60 bg-[#060828]/95 p-6 shadow-lg flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <h2 className="text-xs font-black uppercase tracking-[0.25em] text-amber-400 flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>LISTADO DE PARTICIPANTES</span>
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-indigo-400/40" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar por nombre..."
                className="w-full rounded-xl border border-indigo-950 bg-[#040622] pl-9 pr-4 py-2 text-xs font-semibold text-slate-200 outline-none focus:border-indigo-800 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto max-h-[550px] pr-1">
            {isLoadingUsers ? (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-indigo-400">
                <Loader2 className="h-8 w-8 animate-spin mb-2" />
                <p className="text-xs font-semibold">Cargando participantes de la base de datos...</p>
              </div>
            ) : null}

            {!isLoadingUsers && filteredUsers.length === 0 ? (
              <div className="col-span-full text-center py-20 text-indigo-400/40 flex flex-col items-center justify-center">
                <Users className="h-10 w-10 mb-2 stroke-1" />
                <p className="text-sm font-semibold">No hay participantes registrados.</p>
              </div>
            ) : null}

            {filteredUsers.map((user) => (
              <div key={user.id} className="bg-[#040622]/80 border border-indigo-950/80 rounded-2xl p-4 flex flex-col justify-between hover:border-indigo-800 transition">
                <div className="flex items-center gap-3.5 mb-4">
                  <Avatar name={user.name} imageUrl={user.imageUrl} />
                  <div className="min-w-0 flex-1">
                    <h4 className="font-extrabold text-sm text-slate-100 truncate">{user.name}</h4>
                    <p className="text-[9px] font-semibold text-indigo-400/50 mt-0.5">ID: {user.id.slice(0, 8)}...</p>
                  </div>
                </div>

                <div className="space-y-2 bg-[#06082e] p-3 rounded-xl border border-indigo-950 mb-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-indigo-300">País Bueno (🌟)</span>
                    {user.primerPais ? (
                      <span className="font-black text-amber-300 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 bg-amber-400 rounded-full" />
                        {user.primerPais.name} ({user.primerPais.groupLabel})
                      </span>
                    ) : (
                      <span className="text-rose-400/50 italic font-semibold">Sin asignar</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs border-t border-indigo-950/40 pt-2">
                    <span className="font-bold text-indigo-300">País Malo (💀)</span>
                    {user.segundoPais ? (
                      <span className="font-black text-rose-400 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 bg-rose-500 rounded-full" />
                        {user.segundoPais.name} ({user.segundoPais.groupLabel})
                      </span>
                    ) : (
                      <span className="text-rose-400/50 italic font-semibold">Sin asignar</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-indigo-950/30 pt-3">
                  <button
                    type="button"
                    onClick={() => handleEditClick(user)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-950 hover:bg-indigo-900 border border-indigo-900/40 text-indigo-200 text-[10px] font-black tracking-wider uppercase flex items-center gap-1 transition"
                  >
                    <Edit2 className="h-3 w-3" />
                    <span>EDITAR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(user.id, user.name)}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 hover:text-white text-rose-400 text-[10px] font-black tracking-wider uppercase flex items-center gap-1 transition"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>ELIMINAR</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}

function Avatar({ name, imageUrl }: { name: string; imageUrl: string | null }) {
  if (imageUrl) {
    return (
      <Image
        src={imageUrl}
        alt={name}
        width={44}
        height={44}
        unoptimized
        className="h-11 w-11 rounded-full object-cover ring-2 ring-indigo-950 shrink-0 border border-indigo-500/20"
      />
    );
  }

  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-900/50 font-black text-indigo-100 ring-2 ring-indigo-950 shrink-0 border border-indigo-800/30">
      {initials || "?"}
    </div>
  );
}
