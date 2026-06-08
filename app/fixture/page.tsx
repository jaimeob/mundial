"use client";

import { useEffect, useState, useMemo, FormEvent } from "react";
import Link from "next/link";
import {
  Trophy,
  Users,
  Globe,
  ChevronLeft,
  Calendar,
  Layers,
  ChevronRight,
  Shield,
  Save,
  Loader2,
  RefreshCw,
  Sparkles,
  Award,
  CheckCircle2,
  AlertCircle,
  X,
  Swords,
  Search,
  Flag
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
  primerPais: Country | null;
  segundoPais: Country | null;
};

type Match = {
  id: string;
  grupo: string | null;
  fase: "grupos" | "r32" | "r16" | "cuartos" | "semis" | "final";
  bracketKey: string | null;
  targetBracketKey: string | null;
  localScore: number | null;
  visitanteScore: number | null;
  local: Country | null;
  visitante: Country | null;
  winner: Country | null;
};

type GroupStats = {
  country: Country;
  pj: number;
  pg: number;
  pe: number;
  pp: number;
  gf: number;
  gc: number;
  dg: number;
  pts: number;
};

// Fixed simulated keys for the Round of 32 Bracket
const BRACKET_KEYS_R32 = Array.from({ length: 16 }).map((_, i) => `R32_${i + 1}`);

export default function FixturePage() {
  const [activeTab, setActiveTab] = useState<"grupos" | "bracket" | "duelos">("duelos");
  const [countries, setCountries] = useState<Country[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSeeding] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Keep track of which match is currently being edited
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [localScoreInput, setLocalScoreInput] = useState<string>("");
  const [visitanteScoreInput, setVisitanteScoreInput] = useState<string>("");
  const [bracketWinnerId, setBracketWinnerId] = useState<string>("");

  // Duelos filter states
  const [duelosSearchParticipant, setDuelosSearchParticipant] = useState<string>("all");
  const [duelosFaseFilter, setDuelosFaseFilter] = useState<string>("all");

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [resCountries, resUsers, resPartidos] = await Promise.all([
        fetch("/api/countries", { cache: "no-store" }),
        fetch("/api/users", { cache: "no-store" }),
        fetch("/api/partidos", { cache: "no-store" })
      ]);

      const dataCountries = await resCountries.json();
      const dataUsers = await resUsers.json();
      const dataPartidos = await resPartidos.json();

      setCountries(dataCountries.countries ?? []);
      setParticipants(dataUsers.users ?? []);
      setMatches(dataPartidos.partidos ?? []);
    } catch (err) {
      setError("Error al establecer conexión con el servidor.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadAllData();
  }, []);

  // Map country ID to participant metadata for easy overlay badges in tables
  const participantCountryMap = useMemo(() => {
    const map = new Map<string, { participant: Participant; type: "bueno" | "malo" }>();
    participants.forEach((p) => {
      if (p.primerPais) {
        map.set(p.primerPais.id, { participant: p, type: "bueno" });
      }
      if (p.segundoPais) {
        map.set(p.segundoPais.id, { participant: p, type: "malo" });
      }
    });
    return map;
  }, [participants]);

  // Seeding/Initialization of all matches in 1-Click
  const handleGenerateSchedule = async () => {
    if (!confirm("¿Deseas generar el calendario oficial de los 72 partidos de fase de grupos? Esto reiniciará marcadores anteriores.")) return;
    setIsSeeding(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/countries/seed", { method: "POST" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Fallo al generar calendario");

      await loadAllData();
      setMessage("¡Calendario oficial de Fase de Grupos creado con éxito!");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSeeding(false);
    }
  };

  // Calculate Real-Time Group Standings (Posiciones de Grupo)
  const groupStandings = useMemo(() => {
    const stats: Record<string, GroupStats[]> = {};

    // Group countries by group_label
    const groupCountries: Record<string, Country[]> = {};
    countries.forEach((c) => {
      const g = c.groupLabel.replace("Grupo ", "");
      if (!groupCountries[g]) groupCountries[g] = [];
      groupCountries[g].push(c);
    });

    // Compute stats for each group
    Object.entries(groupCountries).forEach(([grupo, teamList]) => {
      const groupMatches = matches.filter((m) => m.grupo === grupo && m.fase === "grupos");
      
      const teamStatsList: GroupStats[] = teamList.map((team) => {
        let pj = 0, pg = 0, pe = 0, pp = 0, gf = 0, gc = 0, pts = 0;

        groupMatches.forEach((m) => {
          if (m.localScore === null || m.visitanteScore === null) return; // ignore unplayed

          if (m.local?.id === team.id) {
            pj++;
            gf += m.localScore;
            gc += m.visitanteScore;
            if (m.localScore > m.visitanteScore) {
              pg++;
              pts += 3;
            } else if (m.localScore === m.visitanteScore) {
              pe++;
              pts += 1;
            } else {
              pp++;
            }
          } else if (m.visitante?.id === team.id) {
            pj++;
            gf += m.visitanteScore;
            gc += m.localScore;
            if (m.visitanteScore > m.localScore) {
              pg++;
              pts += 3;
            } else if (m.localScore === m.visitanteScore) {
              pe++;
              pts += 1;
            } else {
              pp++;
            }
          }
        });

        return {
          country: team,
          pj,
          pg,
          pe,
          pp,
          gf,
          gc,
          dg: gf - gc,
          pts
        };
      });

      // Sort by Pts desc, Goal Difference desc, Goals For desc, name asc
      teamStatsList.sort((a, b) => {
        if (b.pts !== a.pts) return b.pts - a.pts;
        if (b.dg !== a.dg) return b.dg - a.dg;
        if (b.gf !== a.gf) return b.gf - a.gf;
        return a.country.name.localeCompare(b.country.name);
      });

      stats[grupo] = teamStatsList;
    });

    return stats;
  }, [countries, matches]);

  // Handle Score Edit trigger
  const handleEditMatchClick = (m: Match) => {
    setEditingMatchId(m.id);
    setLocalScoreInput(m.localScore !== null ? String(m.localScore) : "");
    setVisitanteScoreInput(m.visitanteScore !== null ? String(m.visitanteScore) : "");
    setBracketWinnerId(m.winner?.id ?? "");
  };

  // Submit and Save Match Score
  const handleSaveScoreSubmit = async (e: FormEvent, m: Match) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const localVal = localScoreInput.trim() !== "" ? parseInt(localScoreInput) : null;
    const visitanteVal = visitanteScoreInput.trim() !== "" ? parseInt(visitanteScoreInput) : null;

    if (localVal !== null && (isNaN(localVal) || localVal < 0)) return;
    if (visitanteVal !== null && (isNaN(visitanteVal) || visitanteVal < 0)) return;

    let winnerId = null;
    if (m.fase !== "grupos" && localVal !== null && visitanteVal !== null) {
      if (localVal > visitanteVal) {
        winnerId = m.local?.id || null;
      } else if (visitanteVal > localVal) {
        winnerId = m.visitante?.id || null;
      } else {
        winnerId = bracketWinnerId || m.local?.id || null; // fallback or manual penalty winner selection
      }
    }

    try {
      const response = await fetch("/api/partidos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: m.id,
          localScore: localVal,
          visitanteScore: visitanteVal,
          winnerCountryId: winnerId
        })
      });

      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Fallo al guardar partido");

      setEditingMatchId(null);
      await loadAllData();
      setMessage("Marcador actualizado con éxito.");
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Helper to render country metadata inside group tables and brackets
  const renderCountryLabel = (c: Country | null) => {
    if (!c) return <span className="text-slate-500/80 italic font-semibold">TBD</span>;
    const drafted = participantCountryMap.get(c.id);
    return (
      <span className="flex items-center gap-1.5 min-w-0">
        <span className="font-extrabold truncate text-slate-100">{c.name}</span>
        {drafted && (
          <span 
            className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider shrink-0 ${
              drafted.type === "bueno" 
                ? "bg-amber-400/20 text-amber-300 border border-amber-400/20" 
                : "bg-rose-500/20 text-rose-400 border border-rose-500/20"
            }`}
            title={`De: ${drafted.participant.name}`}
          >
            {drafted.type === "bueno" ? "🌟" : "💀"} {drafted.participant.name.split(" ")[0]}
          </span>
        )}
      </span>
    );
  };

  // Group Brackets lookup helper
  const bracketMatchesMap = useMemo(() => {
    const map: Record<string, Match> = {};
    matches.forEach((m) => {
      if (m.bracketKey) {
        map[m.bracketKey] = m;
      }
    });
    return map;
  }, [matches]);

  return (
    <div className="min-h-screen bg-[#020314] text-slate-100 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0c103f] via-[#020314] to-[#010107] pb-12">
      {/* Stadium grid overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(to_right,#4f46e522_1px,transparent_1px),linear-gradient(to_bottom,#4f46e522_1px,transparent_1px)] bg-[size:30px_30px]" />
      
      {/* Header */}
      <header className="border-b border-indigo-950 bg-[#040621]/90 backdrop-blur-md sticky top-0 z-40 px-4 py-4 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="bg-indigo-950/80 p-2 rounded-xl text-indigo-300 border border-indigo-900/40 hover:bg-indigo-900 transition">
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-xl font-black text-white flex items-center gap-2">
                Fixture <span className="text-indigo-400">Mundial 2026</span>
              </h1>
              <p className="text-[10px] text-indigo-300/60 font-bold uppercase tracking-widest">Calendario de Fase de Grupos y Eliminatorias</p>
            </div>
          </div>
          
          <nav className="flex items-center gap-1.5 bg-indigo-950/60 p-1.5 rounded-2xl border border-indigo-900/50">
            <Link href="/" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Trophy className="h-4 w-4" /> Sorteo
            </Link>
            <Link href="/participantes" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Users className="h-4 w-4" /> Participantes
            </Link>
            <Link href="/paises" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Globe className="h-4 w-4" /> Países
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 md:py-8 z-10 relative">

        {/* Big Alert Message */}
        {message && (
          <div className="mb-6 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-sm font-semibold text-emerald-400 flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{message}</span>
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 text-sm font-semibold text-rose-400 flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Mode Selector and Setup Seeder */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 bg-[#060828]/95 p-4 rounded-2xl border border-indigo-900/60 shadow-lg">
          
          {/* Tabs */}
          <div className="flex items-center gap-1.5 bg-indigo-950/80 p-1 rounded-xl border border-indigo-900/30">
            <button
              onClick={() => setActiveTab("duelos")}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-2 transition duration-200 ${
                activeTab === "duelos"
                  ? "bg-indigo-600 text-white shadow-md font-black"
                  : "text-indigo-200/60 hover:text-white"
              }`}
            >
              <Swords className="h-4 w-4" />
              <span>Duelos de Participantes</span>
            </button>
            <button
              onClick={() => setActiveTab("grupos")}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-2 transition duration-200 ${
                activeTab === "grupos"
                  ? "bg-indigo-600 text-white shadow-md font-black"
                  : "text-indigo-200/60 hover:text-white"
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>Fase de Grupos</span>
            </button>
            <button
              onClick={() => setActiveTab("bracket")}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-2 transition duration-200 ${
                activeTab === "bracket"
                  ? "bg-indigo-600 text-white shadow-md font-black"
                  : "text-indigo-200/60 hover:text-white"
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>Árbol de Eliminatorias</span>
            </button>
          </div>

          {/* Seed Button */}
          {matches.length === 0 && (
            <button
              type="button"
              onClick={handleGenerateSchedule}
              disabled={isSaving}
              className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:shadow-[0_0_15px_rgba(251,191,36,0.3)] text-slate-950 font-black text-xs py-2.5 px-5 flex items-center justify-center gap-2 transition disabled:opacity-50 shrink-0"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              <span>GENERAR FIXTURE MUNDIALISTA (72 PARTIDOS)</span>
            </button>
          )}
        </div>

        {/* Tab 1: FASE DE GRUPOS */}
        {activeTab === "grupos" && (
          <div className="space-y-12">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-32 text-indigo-400">
                <Loader2 className="h-10 w-10 animate-spin mb-3" />
                <p className="text-sm font-semibold">Cargando partidos de fase de grupos...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {Object.entries(groupStandings).map(([grupo, teamStats]) => {
                  const groupMatches = matches.filter((m) => m.grupo === grupo && m.fase === "grupos");

                  return (
                    <div key={grupo} className="rounded-2xl border border-indigo-900/60 bg-[#060828]/95 p-5 shadow-lg flex flex-col gap-6 relative">
                      {/* Badge decorative */}
                      <div className="absolute top-4 right-4 bg-indigo-950 border border-indigo-900/40 text-indigo-300 px-3 py-1 rounded-full text-xs font-black">
                        GRUPO {grupo}
                      </div>

                      <h3 className="text-lg font-black text-white flex items-center gap-2 border-b border-indigo-950 pb-3">
                        <Shield className="h-5 w-5 text-amber-400" />
                        <span>GRUPO {grupo}</span>
                      </h3>

                      {/* Standings Table */}
                      <div className="overflow-x-auto border border-indigo-950 rounded-xl">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-[#040622] border-b border-indigo-950 text-[10px] font-black text-indigo-300 uppercase tracking-wider">
                              <th className="p-3">SELECCIÓN</th>
                              <th className="p-3 text-center">PTS</th>
                              <th className="p-3 text-center">PJ</th>
                              <th className="p-3 text-center">PG</th>
                              <th className="p-3 text-center">PE</th>
                              <th className="p-3 text-center">PP</th>
                              <th className="p-3 text-center">GF</th>
                              <th className="p-3 text-center">GC</th>
                              <th className="p-3 text-center">DG</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-indigo-950/30 font-semibold">
                            {teamStats.map((stat, i) => (
                              <tr key={stat.country.id} className="hover:bg-indigo-950/10 transition">
                                <td className="p-3 flex items-center gap-2 min-w-0">
                                  <span className="text-[10px] text-slate-500 font-bold shrink-0">{i + 1}</span>
                                  {renderCountryLabel(stat.country)}
                                </td>
                                <td className="p-3 text-center font-black text-amber-300">{stat.pts}</td>
                                <td className="p-3 text-center text-slate-300">{stat.pj}</td>
                                <td className="p-3 text-center text-slate-400">{stat.pg}</td>
                                <td className="p-3 text-center text-slate-400">{stat.pe}</td>
                                <td className="p-3 text-center text-slate-400">{stat.pp}</td>
                                <td className="p-3 text-center text-slate-400">{stat.gf}</td>
                                <td className="p-3 text-center text-slate-400">{stat.gc}</td>
                                <td className={`p-3 text-center font-bold ${stat.dg > 0 ? "text-emerald-400" : stat.dg < 0 ? "text-rose-400" : "text-slate-400"}`}>
                                  {stat.dg > 0 ? `+${stat.dg}` : stat.dg}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Group Matches Schedule */}
                      <div className="space-y-2 pt-2 border-t border-indigo-950">
                        <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400">PARTIDOS Y MARCADORES</span>
                        
                        <div className="space-y-2 mt-2">
                          {groupMatches.map((m) => {
                            const isEditing = editingMatchId === m.id;
                            
                            return (
                              <div key={m.id} className="bg-[#040622]/80 border border-indigo-950 rounded-xl p-3 flex items-center justify-between gap-3 hover:border-indigo-900 transition">
                                {isEditing ? (
                                  <form className="w-full flex items-center justify-between gap-3" onSubmit={(e) => handleSaveScoreSubmit(e, m)}>
                                    {/* Local Input */}
                                    <div className="flex items-center gap-2 flex-1 justify-end min-w-0">
                                      {renderCountryLabel(m.local)}
                                      <input
                                        type="number"
                                        min="0"
                                        value={localScoreInput}
                                        onChange={(e) => setLocalScoreInput(e.target.value)}
                                        className="w-12 text-center bg-[#070b35] border border-indigo-900 rounded-lg py-1 text-sm font-black focus:border-amber-400 outline-none"
                                        required
                                      />
                                    </div>

                                    <span className="text-slate-500 font-bold shrink-0">vs</span>

                                    {/* Visitante Input */}
                                    <div className="flex items-center gap-2 flex-1 justify-start min-w-0">
                                      <input
                                        type="number"
                                        min="0"
                                        value={visitanteScoreInput}
                                        onChange={(e) => setVisitanteScoreInput(e.target.value)}
                                        className="w-12 text-center bg-[#070b35] border border-indigo-900 rounded-lg py-1 text-sm font-black focus:border-amber-400 outline-none"
                                        required
                                      />
                                      {renderCountryLabel(m.visitante)}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button type="submit" className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition">
                                        <Save className="h-3.5 w-3.5" />
                                      </button>
                                      <button type="button" onClick={() => setEditingMatchId(null)} className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition">
                                        <X className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </form>
                                ) : (
                                  <>
                                    {/* Local Team */}
                                    <div className="flex items-center gap-2 flex-1 justify-end min-w-0">
                                      <span className="truncate">{renderCountryLabel(m.local)}</span>
                                    </div>

                                    {/* Score Badge */}
                                    <button
                                      type="button"
                                      onClick={() => handleEditMatchClick(m)}
                                      className="bg-[#070b35] border border-indigo-900 hover:border-indigo-800 transition px-4 py-1.5 rounded-lg flex items-center gap-2 shrink-0 shadow-inner"
                                    >
                                      <span className="text-xs font-black text-white">
                                        {m.localScore !== null ? m.localScore : "-"}
                                      </span>
                                      <span className="text-[10px] text-indigo-400/50 font-black">:</span>
                                      <span className="text-xs font-black text-white">
                                        {m.visitanteScore !== null ? m.visitanteScore : "-"}
                                      </span>
                                    </button>

                                    {/* Visitante Team */}
                                    <div className="flex items-center gap-2 flex-1 justify-start min-w-0">
                                      <span className="truncate">{renderCountryLabel(m.visitante)}</span>
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: ELIMINATORIAS / BRACKET */}
        {activeTab === "bracket" && (
          <div className="overflow-x-auto pb-6">
            <div className="min-w-[1200px] flex gap-12 py-4">
              
              {/* STAGE 1: ROUND OF 32 */}
              <div className="flex flex-col gap-6 w-72 shrink-0 justify-around">
                <StageHeader title="Dieciseisavos de Final" desc="Round of 32" color="text-indigo-400" />
                
                {BRACKET_KEYS_R32.map((key) => {
                  const m = bracketMatchesMap[key];
                  return <BracketMatchCard key={key} match={m} bracketKey={key} />;
                })}
              </div>

              {/* STAGE 2: ROUND OF 16 */}
              <div className="flex flex-col gap-12 w-72 shrink-0 justify-around">
                <StageHeader title="Octavos de Final" desc="Round of 16" color="text-sky-400" />
                
                {Array.from({ length: 8 }).map((_, i) => {
                  const key = `R16_${i + 1}`;
                  const m = bracketMatchesMap[key];
                  return <BracketMatchCard key={key} match={m} bracketKey={key} />;
                })}
              </div>

              {/* STAGE 3: QUARTERFINALS */}
              <div className="flex flex-col gap-24 w-72 shrink-0 justify-around">
                <StageHeader title="Cuartos de Final" desc="Quarterfinals" color="text-purple-400" />
                
                {Array.from({ length: 4 }).map((_, i) => {
                  const key = `Q_${i + 1}`;
                  const m = bracketMatchesMap[key];
                  return <BracketMatchCard key={key} match={m} bracketKey={key} />;
                })}
              </div>

              {/* STAGE 4: SEMIFINALS */}
              <div className="flex flex-col gap-36 w-72 shrink-0 justify-around">
                <StageHeader title="Semifinales" desc="Semifinals" color="text-rose-400" />
                
                {Array.from({ length: 2 }).map((_, i) => {
                  const key = `S_${i + 1}`;
                  const m = bracketMatchesMap[key];
                  return <BracketMatchCard key={key} match={m} bracketKey={key} />;
                })}
              </div>

              {/* STAGE 5: CHAMPIONSHIP */}
              <div className="flex flex-col w-72 shrink-0 justify-center gap-12">
                <StageHeader title="Gran Final" desc="Championship" color="text-amber-400" />
                
                <div className="space-y-4">
                  <div className="bg-[#0b0e35] p-5 rounded-3xl border-2 border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.15)] flex flex-col items-center text-center">
                    <Award className="h-10 w-10 text-amber-300 animate-bounce mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-400">CAMPEÓN MUNDIAL 2026</span>
                    
                    {bracketMatchesMap["F_1"]?.winner ? (
                      <h4 className="text-2xl font-black text-white mt-2 uppercase tracking-tight">
                        {bracketMatchesMap["F_1"]?.winner?.name}
                      </h4>
                    ) : (
                      <span className="text-xs text-indigo-300/40 italic font-semibold mt-2">Por decidir</span>
                    )}
                  </div>

                  <BracketMatchCard match={bracketMatchesMap["F_1"]} bracketKey="F_1" />
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: DUELOS DE PARTICIPANTES */}
        {activeTab === "duelos" && (
          <div className="space-y-6">
            
            {/* Filters panel */}
            <div className="bg-[#060828]/95 p-5 rounded-2xl border border-indigo-900/60 shadow-md flex flex-col sm:flex-row gap-4">
              {/* Participant Filter */}
              <div className="flex-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-indigo-400 block mb-1.5">Filtrar por Participante</label>
                <select
                  value={duelosSearchParticipant}
                  onChange={(e) => setDuelosSearchParticipant(e.target.value)}
                  className="w-full bg-[#040622] border border-indigo-950 rounded-xl py-2.5 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-indigo-800 transition"
                >
                  <option value="all">⚔️ Mostrar todos los participantes</option>
                  {participants.map((p) => (
                    <option key={p.id} value={p.id}>
                      👤 {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Stage Filter */}
              <div className="w-full sm:w-64">
                <label className="text-[10px] font-black uppercase tracking-wider text-indigo-400 block mb-1.5">Fase del Torneo</label>
                <select
                  value={duelosFaseFilter}
                  onChange={(e) => setDuelosFaseFilter(e.target.value)}
                  className="w-full bg-[#040622] border border-indigo-950 rounded-xl py-2.5 px-3 text-xs font-semibold text-slate-200 outline-none focus:border-indigo-800 transition"
                >
                  <option value="all">🏆 Todas las fases</option>
                  <option value="grupos">Fase de Grupos</option>
                  <option value="eliminatorias">Fase Eliminatoria (Brackets)</option>
                </select>
              </div>
            </div>

            {/* Helper Onboarding if selected participant has no drafted countries */}
            {(() => {
              if (duelosSearchParticipant !== "all") {
                const targetP = participants.find((p) => p.id === duelosSearchParticipant);
                if (targetP && !targetP.primerPais && !targetP.segundoPais) {
                  return (
                    <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 text-center max-w-xl mx-auto space-y-3.5 shadow-md animate-pulse">
                      <Sparkles className="h-10 w-10 text-amber-400 mx-auto" />
                      <h3 className="text-lg font-black text-slate-100 uppercase tracking-tight">Sorteo Pendiente para {targetP.name}</h3>
                      <p className="text-xs text-indigo-200/70 leading-relaxed font-semibold">
                        Este participante aún no tiene ningún país asignado en la quiniela. Ve a la sección de **Sorteo de la Ruleta** en la barra superior para asignarle su Selección Buena (🌟) y su Selección Mala (💀). ¡Los duelos aparecerán aquí de forma automática tan pronto como gire la ruleta!
                      </p>
                      <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs py-2.5 px-5 shadow-md hover:brightness-110 transition uppercase tracking-wider"
                      >
                        <span>Ir al Sorteo ahora</span>
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </div>
                  );
                }
              }
              return null;
            })()}

            {/* Duelos List */}
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-24 text-indigo-400">
                <Loader2 className="h-8 w-8 animate-spin mb-2" />
                <p className="text-xs font-semibold">Cargando encuentros de la quiniela...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {(() => {
                  // Filter matches based on selections
                  const filteredMatches = matches.filter((m) => {
                    const localDraft = m.local ? participantCountryMap.get(m.local.id) : null;
                    const visitanteDraft = m.visitante ? participantCountryMap.get(m.visitante.id) : null;

                    // If filter is active, check if participant owns either local or visitor
                    if (duelosSearchParticipant !== "all") {
                      const matchLocal = localDraft?.participant.id === duelosSearchParticipant;
                      const matchVisitante = visitanteDraft?.participant.id === duelosSearchParticipant;
                      if (!matchLocal && !matchVisitante) return false;
                    }

                    // Fase filter
                    if (duelosFaseFilter === "grupos" && m.fase !== "grupos") return false;
                    if (duelosFaseFilter === "eliminatorias" && m.fase === "grupos") return false;

                    return true;
                  });

                  if (filteredMatches.length === 0) {
                    return (
                      <div className="text-center py-20 bg-[#060828]/60 border border-indigo-950 rounded-3xl text-indigo-400/50 flex flex-col items-center justify-center">
                        <Swords className="h-10 w-10 mb-3 stroke-1" />
                        <p className="text-sm font-semibold">No se encontraron encuentros para este filtro.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {filteredMatches.map((m, index) => {
                        const localDraft = m.local ? participantCountryMap.get(m.local.id) : null;
                        const visitanteDraft = m.visitante ? participantCountryMap.get(m.visitante.id) : null;
                        
                        // Human phase label
                        const phaseLabels = {
                          grupos: `GRUPO ${m.grupo}`,
                          r32: "ROUND OF 32",
                          r16: "OCTAVOS DE FINAL",
                          cuartos: "CUARTOS DE FINAL",
                          semis: "SEMIFINALES",
                          final: "GRAN FINAL"
                        };

                        // Calculate realistic date and time for group stage matches
                        const getMatchDateTimeString = () => {
                          if (m.fase !== "grupos") {
                            return m.fase === "final" ? "Domingo 5 de Julio, 2026 · 3:00 PM" : "Fase de Eliminatorias · 6:00 PM";
                          }
                          const baseDays = {
                            A: 11, B: 12, C: 13, D: 14, E: 15, F: 16,
                            G: 17, H: 18, I: 19, J: 20, K: 21, L: 22
                          };
                          const baseDay = baseDays[m.grupo as keyof typeof baseDays] || 11;
                          // Use the match index inside the list of 72 to distribute days
                          const dayOffset = Math.floor(index / 12);
                          const day = baseDay + dayOffset;
                          const times = ["12:00 PM", "3:00 PM", "6:00 PM"];
                          const time = times[index % 3];
                          const daysOfWeek = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
                          const dateObj = new Date(2026, 5, day); // June is month index 5
                          const dayName = daysOfWeek[dateObj.getDay()];
                          return `${dayName.toUpperCase()} ${day} DE JUNIO · ${time}`;
                        };

                        return (
                          <div key={m.id} className="bg-gradient-to-b from-[#0e114a] to-[#04061a] border-2 border-indigo-950 rounded-3xl p-6 flex flex-col justify-between shadow-2xl relative overflow-hidden transition duration-300 hover:border-indigo-800">
                            {/* Broadcast top bar */}
                            <div className="flex items-center justify-between gap-2 border-b border-indigo-950 pb-3 mb-4">
                              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#38bdf8] flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                                <span>{phaseLabels[m.fase]}</span>
                              </span>
                              <span className="text-[9px] font-black tracking-widest text-indigo-400/80">TV TRANSMISIÓN OFICIAL</span>
                            </div>

                            {/* Center Date & Time (Promo style) */}
                            <div className="text-center mb-5">
                              <h3 className="text-sm font-black tracking-widest text-amber-300 uppercase">
                                {getMatchDateTimeString()}
                              </h3>
                            </div>

                            {/* Main Head-to-Head Block */}
                            <div className="flex items-center justify-between gap-4 py-1">
                              
                              {/* Left Participant (Local) */}
                              <div className="flex flex-col items-center text-center flex-1 min-w-0">
                                {localDraft ? (
                                  <>
                                    <div className="relative mb-3.5">
                                      <img
                                        src={localDraft.participant.imageUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${localDraft.participant.name}`}
                                        alt={localDraft.participant.name}
                                        className="h-16 w-16 rounded-full object-cover border-2 border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.3)] shrink-0 bg-indigo-950"
                                      />
                                      <span className={`absolute -bottom-1 -right-1 px-2 py-0.5 rounded text-[8px] font-black border shrink-0 ${
                                        localDraft.type === "bueno" 
                                          ? "bg-amber-400 text-slate-950 border-amber-300" 
                                          : "bg-rose-500 text-white border-rose-400"
                                      }`}>
                                        {localDraft.type === "bueno" ? "🌟 BUENO" : "💀 MALO"}
                                      </span>
                                    </div>
                                    <h4 className="font-black text-sm text-slate-100 truncate max-w-[130px] uppercase tracking-tight">{localDraft.participant.name}</h4>
                                    <span className="text-xs font-extrabold text-[#38bdf8] uppercase tracking-wider mt-1 block">
                                      {m.local?.name}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="h-16 w-16 rounded-full border-2 border-dashed border-indigo-950/80 flex items-center justify-center bg-indigo-950/10 mb-3.5 shrink-0">
                                      <Flag className="h-5 w-5 text-indigo-900" />
                                    </div>
                                    <h4 className="font-black text-[11px] text-indigo-400/50 uppercase tracking-widest">Sin Dueño (Libre)</h4>
                                    <span className="text-xs font-extrabold text-[#38bdf8]/50 uppercase tracking-wider mt-1 block">
                                      {m.local?.name || "TBD"}
                                    </span>
                                  </>
                                )}
                              </div>

                              {/* Center VS Section */}
                              <div className="flex flex-col items-center justify-center shrink-0 px-2">
                                {m.localScore !== null && m.visitanteScore !== null ? (
                                  <div className="bg-[#030419] border-2 border-indigo-900 rounded-xl px-4 py-2 flex items-center gap-2.5 shadow-inner">
                                    <span className="text-xl font-black text-white">{m.localScore}</span>
                                    <span className="text-xs text-indigo-500 font-bold">:</span>
                                    <span className="text-xl font-black text-white">{m.visitanteScore}</span>
                                  </div>
                                ) : (
                                  <span className="text-sm font-black tracking-widest text-[#020314] bg-amber-400 px-3.5 py-1.5 rounded-full border border-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.3)] animate-pulse">
                                    VS
                                  </span>
                                )}
                              </div>

                              {/* Right Participant (Visitante) */}
                              <div className="flex flex-col items-center text-center flex-1 min-w-0">
                                {visitanteDraft ? (
                                  <>
                                    <div className="relative mb-3.5">
                                      <img
                                        src={visitanteDraft.participant.imageUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${visitanteDraft.participant.name}`}
                                        alt={visitanteDraft.participant.name}
                                        className="h-16 w-16 rounded-full object-cover border-2 border-indigo-500/30 shadow-[0_0_15px_rgba(79,70,229,0.3)] shrink-0 bg-indigo-950"
                                      />
                                      <span className={`absolute -bottom-1 -right-1 px-2 py-0.5 rounded text-[8px] font-black border shrink-0 ${
                                        visitanteDraft.type === "bueno" 
                                          ? "bg-amber-400 text-slate-950 border-amber-300" 
                                          : "bg-rose-500 text-white border-rose-400"
                                      }`}>
                                        {visitanteDraft.type === "bueno" ? "🌟 BUENO" : "💀 MALO"}
                                      </span>
                                    </div>
                                    <h4 className="font-black text-sm text-slate-100 truncate max-w-[130px] uppercase tracking-tight">{visitanteDraft.participant.name}</h4>
                                    <span className="text-xs font-extrabold text-[#38bdf8] uppercase tracking-wider mt-1 block">
                                      {m.visitante?.name}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="h-16 w-16 rounded-full border-2 border-dashed border-indigo-950/80 flex items-center justify-center bg-indigo-950/10 mb-3.5 shrink-0">
                                      <Flag className="h-5 w-5 text-indigo-900" />
                                    </div>
                                    <h4 className="font-black text-[11px] text-indigo-400/50 uppercase tracking-widest">Sin Dueño (Libre)</h4>
                                    <span className="text-xs font-extrabold text-[#38bdf8]/50 uppercase tracking-wider mt-1 block">
                                      {m.visitante?.name || "TBD"}
                                    </span>
                                  </>
                                )}
                              </div>

                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

          </div>
        )}

      </main>
    </div>
  );

  // Sub-component for stage header titles
  function StageHeader({ title, desc, color }: { title: string; desc: string; color: string }) {
    return (
      <div className="text-center py-2 bg-[#040622]/40 rounded-xl border border-indigo-950/50 mb-2">
        <h4 className={`text-xs font-black uppercase tracking-wider ${color}`}>{title}</h4>
        <p className="text-[9px] font-semibold text-slate-500 uppercase tracking-widest mt-0.5">{desc}</p>
      </div>
    );
  }

  // Knockout match layout
  function BracketMatchCard({ match, bracketKey }: { match: Match | undefined; bracketKey: string }) {
    if (!match) {
      return (
        <div className="bg-[#040622]/30 border border-indigo-950/40 rounded-2xl p-4 text-center text-[10px] font-bold text-slate-500 italic">
          Llave {bracketKey} vacía
        </div>
      );
    }

    const isEditing = editingMatchId === match.id;

    return (
      <div className="bg-[#040622]/80 border border-indigo-950 rounded-2xl p-3 flex flex-col gap-2 hover:border-indigo-800 transition shadow-md relative">
        <span className="absolute top-1.5 right-3 text-[8px] font-black text-indigo-400/40">{bracketKey}</span>
        
        {isEditing ? (
          <form className="space-y-2.5 pt-2" onSubmit={(e) => handleSaveScoreSubmit(e, match)}>
            <div className="space-y-1.5">
              {/* Local Input */}
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs truncate max-w-[120px]">{renderCountryLabel(match.local)}</span>
                <input
                  type="number"
                  min="0"
                  value={localScoreInput}
                  onChange={(e) => setLocalScoreInput(e.target.value)}
                  className="w-10 text-center bg-[#070b35] border border-indigo-900 rounded-lg py-0.5 text-xs font-black focus:border-amber-400 outline-none"
                  required
                />
              </div>

              {/* Visitante Input */}
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs truncate max-w-[120px]">{renderCountryLabel(match.visitante)}</span>
                <input
                  type="number"
                  min="0"
                  value={visitanteScoreInput}
                  onChange={(e) => setVisitanteScoreInput(e.target.value)}
                  className="w-10 text-center bg-[#070b35] border border-indigo-900 rounded-lg py-0.5 text-xs font-black focus:border-amber-400 outline-none"
                  required
                />
              </div>
            </div>

            {/* Tie-breaker penalty selection */}
            {localScoreInput === visitanteScoreInput && localScoreInput !== "" && (
              <div className="space-y-1">
                <label className="text-[9px] font-black text-amber-400 uppercase tracking-wider block">GANADOR DE PENALES</label>
                <select
                  value={bracketWinnerId}
                  onChange={(e) => setBracketWinnerId(e.target.value)}
                  className="w-full bg-[#040622] border border-indigo-900 rounded-lg py-1 px-2 text-[10px] font-bold text-slate-200 outline-none focus:border-amber-400"
                  required
                >
                  <option value="">Selecciona ganador</option>
                  {match.local && <option value={match.local.id}>{match.local.name}</option>}
                  {match.visitante && <option value={match.visitante.id}>{match.visitante.name}</option>}
                </select>
              </div>
            )}

            {/* Controls */}
            <div className="flex items-center gap-1.5 pt-1.5 border-t border-indigo-950">
              <button
                type="submit"
                className="flex-1 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] uppercase transition flex items-center justify-center gap-1"
              >
                <Save className="h-3 w-3" />
                <span>GUARDAR</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingMatchId(null)}
                className="py-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[10px] transition"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => handleEditMatchClick(match)}
            className="space-y-2 text-left w-full group pt-1"
          >
            {/* Team Local Row */}
            <div className={`flex items-center justify-between gap-1 text-xs ${match.winner?.id === match.local?.id ? "font-black" : "opacity-80"}`}>
              <span className="truncate max-w-[170px]">{renderCountryLabel(match.local)}</span>
              <span className="font-black bg-[#070b35] px-2 py-0.5 rounded border border-indigo-950 group-hover:border-indigo-900 text-slate-200 shrink-0">
                {match.localScore !== null ? match.localScore : "-"}
              </span>
            </div>

            {/* Team Visitante Row */}
            <div className={`flex items-center justify-between gap-1 text-xs ${match.winner?.id === match.visitante?.id ? "font-black" : "opacity-80"}`}>
              <span className="truncate max-w-[170px]">{renderCountryLabel(match.visitante)}</span>
              <span className="font-black bg-[#070b35] px-2 py-0.5 rounded border border-indigo-950 group-hover:border-indigo-900 text-slate-200 shrink-0">
                {match.visitanteScore !== null ? match.visitanteScore : "-"}
              </span>
            </div>
          </button>
        )}
      </div>
    );
  }
}
