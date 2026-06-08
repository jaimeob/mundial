"use client";

import { useEffect, useState, FormEvent, useMemo } from "react";
import Link from "next/link";
import {
  Globe,
  Plus,
  Search,
  Trash2,
  Edit2,
  Loader2,
  Save,
  X,
  ChevronLeft,
  Trophy,
  Users,
  Flag,
  Sparkles,
  RefreshCw,
  Calendar
} from "lucide-react";

type Country = {
  id: string;
  name: string;
  groupLabel: string;
  tier: "bueno" | "malo" | "otro";
};

export default function PaisesPage() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setCountryTierFilter] = useState("all");
  const [groupFilter, setCountryGroupFilter] = useState("all");

  // Inline Country editing states
  const [editingCountryId, setEditingCountryId] = useState<string | null>(null);
  const [editCountryName, setEditCountryName] = useState("");
  const [editCountryGroup, setEditCountryGroup] = useState("");
  const [editCountryTier, setEditCountryTier] = useState<"bueno" | "malo" | "otro">("otro");

  // New Country form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCountryName, setNewCountryName] = useState("");
  const [newCountryGroup, setNewCountryGroup] = useState("Grupo A");
  const [newCountryTier, setNewCountryTier] = useState<"bueno" | "malo" | "otro">("otro");
  const [isCreating, setIsCreating] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  const loadCountries = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/countries", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Error al obtener países");
      setCountries(payload.countries ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de red.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadCountries();
  }, []);

  const handleSaveCountry = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingCountryId) return;
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/countries/${editingCountryId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editCountryName,
          groupLabel: editCountryGroup,
          tier: editCountryTier
        })
      });

      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Error al actualizar país");

      await loadCountries();
      setEditingCountryId(null);
      setMessage(`País "${editCountryName}" actualizado correctamente.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar país");
    }
  };

  const handleCreateCountry = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsCreating(true);

    try {
      const response = await fetch("/api/countries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCountryName,
          groupLabel: newCountryGroup,
          tier: newCountryTier
        })
      });

      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Error al crear país");

      await loadCountries();
      setNewCountryName("");
      setShowAddForm(false);
      setMessage(`País "${payload.country.name}" creado con éxito.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear país");
    } finally {
      setIsCreating(false);
    }
  };

  const handleSeedCountries = async () => {
    if (!confirm("¿Deseas inicializar los 48 países del Mundial 2026? Se clasificarán automáticamente los 12 favoritos y 12 retadores prediseñados.")) return;
    setIsSeeding(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/countries/seed", { method: "POST" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Error al sembrar países");

      await loadCountries();
      setMessage(payload.message ?? "¡Países sembrados con éxito!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al sembrar países");
    } finally {
      setIsSeeding(false);
    }
  };

  const handleDeleteCountry = async (id: string, name: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar a "${name}"? Se perderán las relaciones asociadas.`)) return;
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/countries/${id}`, { method: "DELETE" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Error al eliminar");

      await loadCountries();
      setMessage(`Selección "${name}" eliminada.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de red.");
    }
  };

  const filteredCountries = useMemo(() => {
    return countries.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTier = tierFilter === "all" || c.tier === tierFilter;
      const matchesGroup = groupFilter === "all" || c.groupLabel === groupFilter;
      return matchesSearch && matchesTier && matchesGroup;
    });
  }, [countries, searchQuery, tierFilter, groupFilter]);

  const uniqueGroups = useMemo(() => {
    const groups = countries.map((c) => c.groupLabel);
    return Array.from(new Set(groups)).sort();
  }, [countries]);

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
                Países del <span className="text-indigo-400">Mundial 2026</span>
              </h1>
              <p className="text-[10px] text-indigo-300/60 font-bold uppercase tracking-widest">Base de Datos de Selecciones ({countries.length})</p>
            </div>
          </div>
          
          <nav className="flex items-center gap-1.5 bg-indigo-950/60 p-1.5 rounded-2xl border border-indigo-900/50">
            <Link href="/" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Trophy className="h-4 w-4" /> Sorteo
            </Link>
            <Link href="/fixture" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Fixture
            </Link>
            <Link href="/participantes" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Users className="h-4 w-4" /> Participantes
            </Link>
            <span className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md flex items-center gap-2">
              <Globe className="h-4 w-4" /> Países
            </span>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Side: Create/Edit Column */}
        <section className="w-full lg:w-[320px] flex flex-col gap-6">
          
          {/* Carga automática de países del Mundial 2026 */}
          <div className="rounded-2xl border border-amber-900/40 bg-amber-950/10 p-5 shadow-lg flex flex-col gap-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" />
              <span>Instalación del Mundial</span>
            </h3>
            <p className="text-[11px] text-indigo-200/60 leading-relaxed font-semibold">
              Carga y clasifica automáticamente los 48 países de la Copa del Mundo 2026 en tu base de datos (con los 12 favoritos y 12 retadores prediseñados).
            </p>
            <button
              type="button"
              onClick={handleSeedCountries}
              disabled={isSeeding}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:shadow-[0_0_15px_rgba(251,191,36,0.3)] text-slate-950 font-black text-xs py-2.5 px-4 flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {isSeeding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>CARGANDO EQUIPOS...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin-slow" />
                  <span>⚡ CARGAR 48 PAÍSES</span>
                </>
              )}
            </button>
          </div>

          {/* Edit form (Floating) */}
          {editingCountryId && (
            <div className="rounded-2xl border border-indigo-900/60 bg-[#060828]/95 p-6 shadow-lg">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="text-xs font-black uppercase tracking-[0.25em] text-amber-400 flex items-center gap-1.5">
                  <Edit2 className="h-4 w-4" />
                  <span>EDITAR PAÍS</span>
                </h2>
                <button type="button" onClick={() => setEditingCountryId(null)} className="text-indigo-400/60 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form className="space-y-4" onSubmit={handleSaveCountry}>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">Nombre Oficial</label>
                  <input
                    value={editCountryName}
                    onChange={(e) => setEditCountryName(e.target.value)}
                    className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3.5 py-2.5 text-xs font-semibold text-slate-100 outline-none focus:border-indigo-800"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">Grupo / Bombo</label>
                  <input
                    value={editCountryGroup}
                    onChange={(e) => setEditCountryGroup(e.target.value)}
                    className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3.5 py-2.5 text-xs font-semibold text-slate-100 outline-none focus:border-indigo-800"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">Clasificación de Borrador (Tier)</label>
                  <select
                    value={editCountryTier}
                    onChange={(e) => setEditCountryTier(e.target.value as "bueno" | "malo" | "otro")}
                    className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3 py-2 text-xs font-semibold text-slate-100 outline-none focus:border-indigo-800"
                  >
                    <option value="bueno">🌟 BUENO (Favorito)</option>
                    <option value="malo">💀 MALO (Retador)</option>
                    <option value="otro">🏳️ OTRO (Restante)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs py-3 px-4 shadow-md transition flex items-center justify-center gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>GUARDAR PAÍS</span>
                </button>
              </form>
            </div>
          )}

          {/* Add Form toggler */}
          <div className="rounded-2xl border border-indigo-900/60 bg-[#060828]/95 p-6 shadow-lg">
            {!showAddForm ? (
              <button
                type="button"
                onClick={() => {
                  setEditingCountryId(null);
                  setShowAddForm(true);
                }}
                className="w-full rounded-xl border border-dashed border-indigo-900 bg-indigo-950/20 hover:bg-indigo-950/40 text-indigo-300 font-extrabold text-xs py-4 px-4 flex items-center justify-center gap-2 transition"
              >
                <Plus className="h-4 w-4" />
                <span>AGREGAR NUEVO PAÍS</span>
              </button>
            ) : (
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h2 className="text-xs font-black uppercase tracking-[0.25em] text-amber-400 flex items-center gap-1.5">
                    <Plus className="h-4 w-4" />
                    <span>NUEVO PAÍS</span>
                  </h2>
                  <button type="button" onClick={() => setShowAddForm(false)} className="text-indigo-400/60 hover:text-white">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form className="space-y-4" onSubmit={handleCreateCountry}>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">Nombre Oficial</label>
                    <input
                      value={newCountryName}
                      onChange={(e) => setNewCountryName(e.target.value)}
                      placeholder="Ej: Italia"
                      className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3.5 py-2.5 text-xs font-semibold text-slate-100 outline-none focus:border-indigo-800"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">Grupo / Confederación</label>
                    <input
                      value={newCountryGroup}
                      onChange={(e) => setNewCountryGroup(e.target.value)}
                      placeholder="Ej: Grupo A"
                      className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3.5 py-2.5 text-xs font-semibold text-slate-100 outline-none focus:border-indigo-800"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-wider text-indigo-300">Tier del Draft</label>
                    <select
                      value={newCountryTier}
                      onChange={(e) => setNewCountryTier(e.target.value as "bueno" | "malo" | "otro")}
                      className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3 py-2 text-xs font-semibold text-slate-100 outline-none focus:border-indigo-800"
                    >
                      <option value="bueno">🌟 BUENO (Favorito)</option>
                      <option value="malo">💀 MALO (Retador)</option>
                      <option value="otro">🏳️ OTRO (Restante)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isCreating}
                    className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs py-3 px-4 shadow-md transition flex items-center justify-center gap-1.5"
                  >
                    {isCreating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    <span>CREAR PAÍS</span>
                  </button>
                </form>
              </div>
            )}

            {message && (
              <p className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-lg text-center mt-4">
                {message}
              </p>
            )}
            {error && (
              <p className="text-xs font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-lg text-center mt-4">
                {error}
              </p>
            )}
          </div>
        </section>

        {/* Right Side: Countries Table */}
        <section className="flex-1 rounded-2xl border border-indigo-900/60 bg-[#060828]/95 p-6 shadow-lg flex flex-col">
          
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-950/50 pb-4">
              <h2 className="text-xs font-black uppercase tracking-[0.25em] text-amber-400 flex items-center gap-2">
                <Globe className="h-4 w-4" />
                <span>SELECCIONES NACIONALES DEL MUNDIAL</span>
              </h2>
              <span className="text-[10px] font-bold text-indigo-300/60">Mostrando {filteredCountries.length} de {countries.length} países</span>
            </div>

            {/* Filtering Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-indigo-400/40" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar país..."
                  className="w-full rounded-xl border border-indigo-950 bg-[#040622] pl-9 pr-4 py-2 text-xs font-semibold text-slate-200 outline-none focus:border-indigo-800"
                />
              </div>

              <div className="relative">
                <select
                  value={tierFilter}
                  onChange={(e) => setCountryTierFilter(e.target.value)}
                  className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3.5 py-2 text-xs font-semibold text-slate-300 outline-none focus:border-indigo-800"
                >
                  <option value="all">Filtro: Todos los Tiers</option>
                  <option value="bueno">Filtro: Buenos (Favoritos)</option>
                  <option value="malo">Filtro: Malos (Retadores)</option>
                  <option value="otro">Filtro: Otros (Normales)</option>
                </select>
              </div>

              <div className="relative">
                <select
                  value={groupFilter}
                  onChange={(e) => setCountryGroupFilter(e.target.value)}
                  className="w-full rounded-xl border border-indigo-950 bg-[#040622] px-3.5 py-2 text-xs font-semibold text-slate-300 outline-none focus:border-indigo-800"
                >
                  <option value="all">Filtro: Todos los Grupos</option>
                  {uniqueGroups.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          <div className="overflow-y-auto max-h-[500px] border border-indigo-950/60 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#040622] border-b border-indigo-950 text-[10px] font-black text-indigo-300 uppercase tracking-wider">
                  <th className="p-4">PAÍS / SELECCIÓN</th>
                  <th className="p-4">GRUPO</th>
                  <th className="p-4">TIER DEL DRAFT</th>
                  <th className="p-4 text-right">ACCIONES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-950/30 text-xs font-semibold">
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-indigo-400">
                      <div className="flex flex-col items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin mb-2" />
                        <p className="text-xs font-semibold">Cargando países de la base de datos...</p>
                      </div>
                    </td>
                  </tr>
                ) : null}

                {!isLoading && filteredCountries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-indigo-400/50">
                      No se encontraron países en esta clasificación.
                    </td>
                  </tr>
                ) : null}

                {filteredCountries.map((c) => (
                  <tr key={c.id} className="hover:bg-indigo-950/15 transition">
                    <td className="p-4 font-black text-slate-100 flex items-center gap-2">
                      <Flag className="h-4 w-4 text-indigo-400 stroke-[1.5]" />
                      <span>{c.name}</span>
                    </td>
                    <td className="p-4 text-indigo-200">{c.groupLabel}</td>
                    <td className="p-4">
                      {c.tier === "bueno" ? (
                        <span className="bg-amber-400/10 text-amber-300 border border-amber-400/20 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase">
                          🌟 Bueno (Favorito)
                        </span>
                      ) : c.tier === "malo" ? (
                        <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase">
                          💀 Malo (Retador)
                        </span>
                      ) : (
                        <span className="bg-indigo-950/80 text-indigo-400 border border-indigo-900/30 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase">
                          🏳️ Otro (Normal)
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCountryId(c.id);
                            setEditCountryName(c.name);
                            setEditCountryGroup(c.groupLabel);
                            setEditCountryTier(c.tier);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="p-1.5 rounded-lg bg-indigo-950 text-indigo-200 hover:text-white transition"
                          title="Editar"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCountry(c.id, c.name)}
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition"
                          title="Eliminar"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </section>

      </main>
    </div>
  );
}
