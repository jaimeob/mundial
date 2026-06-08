"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Trophy,
  Users,
  Globe,
  Sparkles,
  CheckCircle2,
  XCircle,
  Activity,
  Loader2,
  AlertCircle,
  HelpCircle,
  Compass,
  ArrowRight,
  Shield,
  Search,
  Flag,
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
  primerPais: Country | null; // País Bueno
  segundoPais: Country | null; // País Malo
};

export default function Home() {
  const [users, setUsers] = useState<Participant[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Status messages
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Celebration modal state
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationDetails, setCelebrationDetails] = useState<{
    userName: string;
    userImageUrl: string | null;
    countryName: string;
    tier: "bueno" | "malo";
    groupLabel: string;
  } | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [resUsers, resCountries] = await Promise.all([
        fetch("/api/users", { cache: "no-store" }),
        fetch("/api/countries", { cache: "no-store" })
      ]);
      const dataUsers = await resUsers.json();
      const dataCountries = await resCountries.json();
      
      setUsers(dataUsers.users ?? []);
      setCountries(dataCountries.countries ?? []);
      
      // Auto-select first participant who hasn't completed their draft
      const pendingUser = (dataUsers.users ?? []).find((u: Participant) => !u.primerPais || !u.segundoPais);
      if (pendingUser) {
        setSelectedUserId(pendingUser.id);
      } else if ((dataUsers.users ?? []).length > 0) {
        setSelectedUserId(dataUsers.users[0].id);
      }
    } catch (err) {
      setError("Error al establecer conexión con el servidor.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const selectedUser = users.find((user) => user.id === selectedUserId) ?? null;

  // Real-time detector of all already assigned countries across the entire room
  const assignedCountryIds = useMemo(() => {
    const ids = new Set<string>();
    users.forEach((u) => {
      if (u.primerPais) ids.add(u.primerPais.id);
      if (u.segundoPais) ids.add(u.segundoPais.id);
    });
    return ids;
  }, [users]);

  // Decide current active wheel segments based on selected user status
  const currentWheelType = useMemo(() => {
    if (!selectedUser) return "bueno";
    if (!selectedUser.primerPais) return "bueno";
    if (!selectedUser.segundoPais) return "malo";
    return "completo";
  }, [selectedUser]);

  const wheelCountries = useMemo(() => {
    if (currentWheelType === "malo") {
      return countries.filter((c) => c.tier === "malo");
    }
    // Default to 'bueno' countries
    return countries.filter((c) => c.tier === "bueno");
  }, [countries, currentWheelType]);

  const SEGMENT_ANGLE = useMemo(() => {
    return wheelCountries.length > 0 ? 360 / wheelCountries.length : 30;
  }, [wheelCountries]);

  // Premium Wheel Themes
  const wheelTheme = useMemo(() => {
    if (currentWheelType === "malo") {
      return {
        title: "RULETA DE LOS MALOS",
        subtitle: "12 Selecciones Retadoras (Tier 2)",
        glowColor: "shadow-[0_0_60px_rgba(244,63,94,0.3)] border-rose-500/80 bg-rose-950/20",
        needleColor: "border-b-rose-500 drop-shadow-[0_4px_10px_rgba(244,63,94,0.5)]",
        conicGrad: "conic-gradient(from -15deg, #1e1b4b 0deg 30deg, #9f1239 30deg 60deg, #09090e 60deg 90deg, #be123c 90deg 120deg, #1e1b4b 120deg 150deg, #e11d48 150deg 180deg, #09090e 180deg 210deg, #9f1239 210deg 240deg, #1e1b4b 240deg 270deg, #be123c 270deg 300deg, #09090e 300deg 330deg, #e11d48 330deg 360deg)",
        ledColor: "bg-rose-500 shadow-[0_0_10px_#f43f5e]",
        badgeColor: "bg-rose-500/20 text-rose-400 border-rose-500/30",
        btnStyle: "from-rose-500 via-rose-600 to-purple-600 hover:shadow-[0_0_30px_rgba(244,63,94,0.4)] text-white border-rose-400"
      };
    }
    return {
      title: "RULETA DE LOS BUENOS",
      subtitle: "12 Selecciones Favoritas (Tier 1)",
      glowColor: "shadow-[0_0_60px_rgba(251,191,36,0.3)] border-amber-500/80 bg-amber-950/20",
      needleColor: "border-b-amber-400 drop-shadow-[0_4px_10px_rgba(251,191,36,0.5)]",
      conicGrad: "conic-gradient(from -15deg, #0a0f3d 0deg 30deg, #9a3412 30deg 60deg, #09090e 60deg 90deg, #b45309 90deg 120deg, #0a0f3d 120deg 150deg, #d97706 150deg 180deg, #09090e 180deg 210deg, #9a3412 210deg 240deg, #0a0f3d 240deg 270deg, #b45309 270deg 300deg, #09090e 300deg 330deg, #d97706 330deg 360deg)",
      ledColor: "bg-amber-400 shadow-[0_0_10px_#fbbf24]",
      badgeColor: "bg-amber-400/20 text-amber-300 border-amber-400/30",
      btnStyle: "from-amber-300 via-amber-400 to-orange-500 hover:shadow-[0_0_30px_rgba(251,191,36,0.4)] text-slate-950 border-amber-200"
    };
  }, [currentWheelType]);

  const assignedGoodCount = users.filter((u) => u.primerPais).length;
  const assignedBadCount = users.filter((u) => u.segundoPais).length;

  const spinWheel = async () => {
    if (!selectedUser || isSpinning) return;

    if (currentWheelType === "completo") {
      setMessage(`¡${selectedUser.name} ya completó su sorteo!`);
      return;
    }

    setIsSpinning(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          userId: selectedUser.id,
          type: currentWheelType
        }),
      });

      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Error en el sorteo");

      const result = payload.result as {
        countryId: string;
        countryName: string;
        groupLabel: string;
        tier: "bueno" | "malo";
      };

      // Find index on the wheel
      const targetIndex = wheelCountries.findIndex((c) => c.name === result.countryName);
      if (targetIndex === -1) {
        throw new Error(`El país asignado "${result.countryName}" no está en el tablero actual.`);
      }

      // Calculate smooth rotation
      const currentSteps = Math.round(rotation / SEGMENT_ANGLE) % wheelCountries.length;
      const targetSteps = (wheelCountries.length - targetIndex) % wheelCountries.length;
      const additionalSteps = (targetSteps - currentSteps + wheelCountries.length) % wheelCountries.length;
      const fullTurns = 7;
      const newRotation = rotation + fullTurns * 360 + additionalSteps * SEGMENT_ANGLE - (SEGMENT_ANGLE / 2);

      setRotation(newRotation);

      window.setTimeout(() => {
        setUsers((currentUsers) =>
          currentUsers.map((user) => {
            if (user.id !== selectedUser.id) return user;
            return {
              ...user,
              primerPais: currentWheelType === "bueno" 
                ? { id: result.countryId, name: result.countryName, groupLabel: result.groupLabel, tier: "bueno" } 
                : user.primerPais,
              segundoPais: currentWheelType === "malo" 
                ? { id: result.countryId, name: result.countryName, groupLabel: result.groupLabel, tier: "malo" } 
                : user.segundoPais,
            };
          })
        );

        setCelebrationDetails({
          userName: selectedUser.name,
          userImageUrl: selectedUser.imageUrl,
          countryName: result.countryName,
          tier: currentWheelType as "bueno" | "malo",
          groupLabel: result.groupLabel,
        });
        setShowCelebration(true);
        setIsSpinning(false);
      }, 5200);
    } catch (spinError) {
      setError(spinError instanceof Error ? spinError.message : "Error inesperado.");
      setIsSpinning(false);
    }
  };

  const filteredUsers = users.filter((u) => u.name.toLowerCase().includes(searchQuery.toLowerCase()));

  // List of players who have drafted teams
  const draftedLogs = useMemo(() => {
    return users
      .filter((u) => u.primerPais || u.segundoPais)
      .map((u) => ({
        id: u.id,
        name: u.name,
        primerPais: u.primerPais,
        segundoPais: u.segundoPais
      }))
      .slice(-6); // Last 6 activities
  }, [users]);

  return (
    <div className="min-h-screen bg-[#020314] text-slate-100 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0c103f] via-[#020314] to-[#010107] pb-12">
      {/* Stadium Grid Overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(to_right,#4f46e522_1px,transparent_1px),linear-gradient(to_bottom,#4f46e522_1px,transparent_1px)] bg-[size:30px_30px]" />
      
      {/* Header */}
      <header className="border-b border-indigo-950 bg-[#040621]/90 backdrop-blur-md sticky top-0 z-40 px-4 py-4 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-amber-400 to-orange-500 p-2.5 rounded-2xl text-[#020314] shadow-[0_0_20px_rgba(251,191,36,0.5)] transform rotate-3 hover:rotate-0 transition duration-300">
              <Trophy className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white flex items-center gap-2">
                Borrador Quiniela <span className="text-amber-300">Mundial 2026</span>
              </h1>
              <p className="text-[10px] text-indigo-300/60 font-bold uppercase tracking-widest">Sorteo Aleatorio de Selecciones</p>
            </div>
          </div>
          
          <nav className="flex items-center gap-1.5 bg-indigo-950/60 p-1.5 rounded-2xl border border-indigo-900/50">
            <span className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md flex items-center gap-2">
              <Trophy className="h-4 w-4" /> Sorteo
            </span>
            <Link href="/fixture" className="px-4 py-2 rounded-xl text-xs font-black tracking-wider uppercase text-indigo-200/70 hover:text-white hover:bg-indigo-900/40 transition flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Fixture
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

      {/* Workspace */}
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 md:py-8 lg:flex-row z-10 relative">
        
        {/* Left Side: Game Room (Wheel + Active player) */}
        <section className="flex-1 flex flex-col gap-6">
          
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-indigo-950/20 p-4 rounded-2xl border border-indigo-900/40 shadow-inner">
            <StatCard icon={<Users className="h-4.5 w-4.5 text-sky-400" />} label="Participantes" value={String(users.length)} />
            <StatCard icon={<Trophy className="h-4.5 w-4.5 text-amber-400" />} label="Buenos Sorteados" value={`${assignedGoodCount} / 12`} />
            <StatCard icon={<XCircle className="h-4.5 w-4.5 text-rose-400" />} label="Malos Sorteados" value={`${assignedBadCount} / 12`} />
            <StatCard icon={<Globe className="h-4.5 w-4.5 text-emerald-400" />} label="Cargados en BD" value={String(countries.length)} />
          </div>

          {/* Active Turn Dashboard banner */}
          <div className="rounded-2xl border border-indigo-900/60 bg-[#060828]/95 p-6 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
            
            {selectedUser ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Avatar name={selectedUser.name} imageUrl={selectedUser.imageUrl} size="lg" />
                    {selectedUser.primerPais && selectedUser.segundoPais ? (
                      <span className="absolute -bottom-1 -right-1 bg-emerald-500 p-1 rounded-full text-white border-2 border-[#060828]">
                        <CheckCircle2 className="h-3 w-3" />
                      </span>
                    ) : (
                      <span className="absolute -bottom-1 -right-1 bg-amber-400 p-1 rounded-full text-[#020314] border-2 border-[#060828] animate-bounce">
                        <Sparkles className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-[0.25em] text-amber-400">JUGADOR SELECCIONADO</span>
                    <h3 className="text-xl font-black text-white">{selectedUser.name}</h3>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 mt-1 text-xs text-indigo-200/70">
                      <p>
                        Pais Bueno:{" "}
                        {selectedUser.primerPais ? (
                          <strong className="text-amber-300 font-extrabold">{selectedUser.primerPais.name}</strong>
                        ) : (
                          <span className="text-rose-400/80 italic font-semibold">Pendiente</span>
                        )}
                      </p>
                      <p>
                        Pais Malo:{" "}
                        {selectedUser.segundoPais ? (
                          <strong className="text-rose-400 font-extrabold">{selectedUser.segundoPais.name}</strong>
                        ) : (
                          <span className="text-rose-400/80 italic font-semibold">Pendiente</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {currentWheelType !== "completo" && (
                  <div className="flex items-center gap-2 text-xs bg-amber-400/10 text-amber-300 border border-amber-400/30 px-3.5 py-2 rounded-xl font-bold animate-pulse">
                    <Activity className="h-3.5 w-3.5" />
                    <span>Sorteo de {currentWheelType === "bueno" ? "País Bueno" : "País Malo"}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-4">
                <div className="bg-indigo-950 p-3 rounded-full text-indigo-300/80 mb-3 border border-indigo-900/60 animate-bounce">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-200">Borrador sin Jugador Activo</h3>
                <p className="text-xs text-indigo-300/70 max-w-sm mt-1">
                  Por favor, selecciona un participante en el panel derecho para poder sortear sus selecciones mundialistas.
                </p>
              </div>
            )}
          </div>

          {/* CASINO PRIZE ROULETTE BOARD */}
          <div className="rounded-2xl border border-indigo-900/60 bg-[#050622]/95 p-6 md:p-8 shadow-[0_0_50px_rgba(8,10,61,0.5)] flex flex-col items-center relative">
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent ${isSpinning ? "via-amber-400 animate-pulse" : ""}`} />
            
            <div className="text-center mb-6">
              <span className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border ${wheelTheme.badgeColor}`}>
                {wheelTheme.title}
              </span>
              <p className="text-xs text-indigo-300/50 mt-2 font-semibold uppercase tracking-wider">{wheelTheme.subtitle}</p>
            </div>

            {/* Hanging pointer / Indicator */}
            <div className="relative h-10 w-12 z-20 -mb-3 flex flex-col items-center">
              <div className={`h-0 w-0 border-x-[18px] border-x-transparent border-b-[30px] ${wheelTheme.needleColor}`} />
              <div className="h-2 w-2 rounded-full bg-slate-900 absolute top-0.5 border border-slate-700 shadow-inner" />
            </div>

            {/* Glowing Volumetric Roulette Rim Case */}
            <div className={`relative rounded-full p-5 border-4 transition-all duration-700 bg-gradient-to-b from-[#11132e] to-[#04061a] ${wheelTheme.glowColor}`}>
              
              {/* Circular flashing physical chasing LEDs */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 360) / 12;
                return (
                  <div
                    key={`led-${i}`}
                    className={`absolute h-2.5 w-2.5 rounded-full transition-all duration-300 ${wheelTheme.ledColor} ${isSpinning ? "animate-pulse" : ""}`}
                    style={{
                      top: `${50 + 47.5 * Math.sin((angle * Math.PI) / 180)}%`,
                      left: `${50 + 47.5 * Math.cos((angle * Math.PI) / 180)}%`,
                      transform: "translate(-50%, -50%)",
                      animationDelay: isSpinning ? `${i * 100}ms` : "0ms",
                      opacity: isSpinning ? 1 : 0.85
                    }}
                  />
                );
              })}

              {/* Spin-wheel Canvas element */}
              <div 
                className="relative h-[min(76vw,410px)] w-[min(76vw,410px)] rounded-full overflow-hidden border-4 border-slate-950 shadow-[inset_0_0_30px_rgba(0,0,0,0.85)]"
                style={{
                  background: wheelTheme.conicGrad,
                  transform: `rotate(${rotation}deg)`,
                  transition: isSpinning ? "transform 5.2s cubic-bezier(0.12, 0.88, 0.22, 1)" : "none",
                }}
              >
                {/* Sector divider pins */}
                {wheelCountries.map((_, index) => {
                  const angle = index * SEGMENT_ANGLE - (SEGMENT_ANGLE / 2);
                  return (
                    <div
                      key={`divider-${index}`}
                      className="absolute left-1/2 top-1/2 w-[1px] h-1/2 bg-slate-950/45 origin-bottom"
                      style={{
                        transform: `translate(-50%, -100%) rotate(${angle}deg)`,
                      }}
                    />
                  );
                })}

                {/* Country label radially positioned and aligned */}
                {wheelCountries.map((country, index) => {
                  const angle = index * SEGMENT_ANGLE;
                  const isTaken = assignedCountryIds.has(country.id);
                  
                  return (
                    <div
                      key={`${country.id}-${country.name}`}
                      className="pointer-events-none absolute left-1/2 top-1/2"
                      style={{
                        transform: `translate(-50%, -50%) rotate(${angle - 90}deg)`,
                        width: "82%",
                        height: "24px",
                      }}
                    >
                      <div className="w-1/2 ml-auto text-right pr-5 flex items-center justify-end h-full">
                        <span
                          className={`inline-block text-[9.5px] font-black tracking-wider uppercase font-sans ${
                            isTaken
                              ? "line-through text-slate-500/70 font-semibold"
                              : "text-white drop-shadow-[0_2px_2.5px_rgba(0,0,0,1)]"
                          }`}
                        >
                          {isTaken ? `🔒 ${country.name}` : country.name}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* Outer sector brass pins */}
                {wheelCountries.map((_, index) => {
                  const angle = index * SEGMENT_ANGLE - (SEGMENT_ANGLE / 2);
                  return (
                    <div
                      key={`pin-${index}`}
                      className="absolute left-1/2 top-1/2 w-1.5 h-1.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 border border-slate-950 shadow-inner"
                      style={{
                        transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-194px)`,
                      }}
                    />
                  );
                })}

                {/* Inner FIFA Gold Soccer center plate */}
                <div className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-[#030416] bg-gradient-to-b from-[#161a3d] to-[#04061a] text-center shadow-[0_4px_15px_rgba(0,0,0,0.8)]">
                  <div className="bg-amber-400/10 p-1.5 rounded-full border border-amber-400/20 text-amber-400 mb-0.5">
                    <Trophy className="h-4.5 w-4.5 animate-pulse" />
                  </div>
                  <span className="text-[9px] font-black tracking-widest text-amber-300">DRAFT</span>
                </div>
              </div>
            </div>

            {/* Spin action trigger button */}
            <button
              type="button"
              onClick={spinWheel}
              disabled={!selectedUserId || isSpinning || currentWheelType === "completo"}
              className={`mt-8 w-full max-w-[420px] rounded-full py-4.5 text-xs font-black tracking-widest uppercase transition-all duration-300 border flex items-center justify-center gap-3 relative overflow-hidden ${
                !selectedUserId || currentWheelType === "completo"
                  ? "bg-slate-800/40 text-slate-500 border-slate-700/50 cursor-not-allowed opacity-50"
                  : isSpinning
                  ? "bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 border-amber-300 animate-pulse cursor-not-allowed"
                  : `bg-gradient-to-r ${wheelTheme.btnStyle} cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0`
              }`}
            >
              {isSpinning && <Loader2 className="h-4.5 w-4.5 animate-spin" />}
              <span>{isSpinning ? "SORTEANDO PAÍS..." : currentWheelType === "completo" ? "DRAFT COMPLETADO" : `🎰 SORTEAR PAÍS ${currentWheelType === "bueno" ? "BUENO" : "MALO"}`}</span>
            </button>

            {message && !isSpinning && (
              <div className="mt-5 w-full max-w-[420px] rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-center text-xs font-bold text-emerald-400 flex items-center justify-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}
            {error && (
              <div className="mt-5 w-full max-w-[420px] rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-center text-xs font-bold text-rose-400 flex items-center justify-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </section>

        {/* Right Side Sidebar: Players Roll and Logs */}
        <aside className="w-full lg:w-[400px] flex flex-col gap-6 shrink-0">
          
          {/* Active Participants panel */}
          <div className="rounded-2xl border border-indigo-900/60 bg-[#060828]/95 p-5 shadow-lg flex flex-col h-[400px]">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-xs font-black uppercase tracking-[0.25em] text-amber-400 flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>PARTICIPANTES</span>
              </h2>
              <span className="bg-indigo-950/80 px-2.5 py-0.5 text-xs text-indigo-300 font-extrabold border border-indigo-900/50 rounded-full">
                {users.length}
              </span>
            </div>

            {/* Search */}
            <div className="relative mb-3.5">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-indigo-400/40">
                <Search className="h-3.5 w-3.5" />
              </div>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar por nombre..."
                className="w-full rounded-xl border border-indigo-950 bg-[#040622] pl-9 pr-4 py-2 text-xs font-semibold placeholder:text-indigo-400/20 text-slate-100 outline-none focus:border-indigo-800"
              />
            </div>

            {/* Box listing players */}
            <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16 text-indigo-400">
                  <Loader2 className="h-8 w-8 animate-spin mb-2" />
                  <p className="text-xs font-semibold">Cargando la quiniela...</p>
                </div>
              ) : null}

              {!isLoading && filteredUsers.length === 0 ? (
                <div className="text-center py-16 text-indigo-400/50 flex flex-col items-center justify-center">
                  <Users className="h-8 w-8 mb-2 stroke-1" />
                  <p className="text-xs font-semibold">No hay participantes.</p>
                </div>
              ) : null}

              {filteredUsers.map((user) => {
                const isSelected = user.id === selectedUserId;
                const completedDraft = !!user.primerPais && !!user.segundoPais;
                
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => setSelectedUserId(user.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-all duration-200 relative overflow-hidden ${
                      isSelected
                        ? "border-amber-400 bg-amber-400/10 shadow-[0_0_12px_rgba(251,191,36,0.15)]"
                        : "border-indigo-950 bg-[#040622]/80 hover:border-indigo-800"
                    }`}
                  >
                    {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400" />}
                    
                    <Avatar name={user.name} imageUrl={user.imageUrl} size="sm" />
                    
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-100">{user.name}</p>
                      
                      <div className="flex items-center gap-1.5 mt-1 text-[10px]">
                        {user.primerPais ? (
                          <span className="text-amber-300 font-bold truncate max-w-[80px]">{user.primerPais.name}</span>
                        ) : (
                          <span className="text-slate-500 italic">Pendiente 🌟</span>
                        )}
                        <span className="text-slate-600">|</span>
                        {user.segundoPais ? (
                          <span className="text-rose-400 font-bold truncate max-w-[80px]">{user.segundoPais.name}</span>
                        ) : (
                          <span className="text-slate-500 italic">Pendiente 💀</span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {completedDraft ? (
                        <div className="bg-emerald-500/15 p-0.5 rounded-full text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </div>
                      ) : (
                        <div className="bg-indigo-950/80 px-1.5 py-0.5 rounded text-indigo-400 border border-indigo-900/30 text-[8px] font-black uppercase">
                          {user.primerPais ? "Falta 1" : "Faltan 2"}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Draft Activity Feed Logs */}
          <div className="rounded-2xl border border-indigo-900/60 bg-[#060828]/95 p-5 shadow-lg flex-1 min-h-[220px] flex flex-col">
            <h2 className="text-xs font-black uppercase tracking-[0.25em] text-amber-400 flex items-center gap-2 mb-3.5">
              <Compass className="h-4 w-4" />
              <span>ACTIVIDAD RECIENTE DEL DRAFT</span>
            </h2>

            <div className="space-y-3.5 overflow-y-auto flex-1 text-xs">
              {draftedLogs.length === 0 ? (
                <p className="text-indigo-400/50 italic text-center py-8">Aún no se han realizado sorteos en esta sesión.</p>
              ) : null}

              {draftedLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-2.5 border-b border-indigo-950/40 pb-2.5 last:border-b-0 last:pb-0">
                  <div className="p-1.5 rounded-lg bg-indigo-950 text-indigo-300 border border-indigo-900/40 mt-0.5">
                    <Trophy className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-200 font-bold leading-tight">
                      <strong className="text-white font-extrabold">{log.name}</strong> ha completado su draft:
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[11px]">
                      {log.primerPais ? (
                        <span className="px-2 py-0.5 rounded bg-amber-400/10 text-amber-300 border border-amber-400/10 font-bold flex items-center gap-1.5">
                          <span className="h-1 w-1 bg-amber-400 rounded-full" />
                          Bueno: {log.primerPais.name}
                        </span>
                      ) : null}
                      {log.segundoPais ? (
                        <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/10 font-bold flex items-center gap-1.5">
                          <span className="h-1 w-1 bg-rose-500 rounded-full" />
                          Malo: {log.segundoPais.name}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </aside>
      </main>

      {/* GLORIOUS CELEBRATION MODAL */}
      {showCelebration && celebrationDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#010108]/96 backdrop-blur-2xl transition-all duration-300">
          <div 
            className="relative w-full max-w-2xl bg-gradient-to-b from-[#0d1045] to-[#04061a] rounded-3xl border-3 p-8 md:p-12 text-center shadow-[0_0_100px_rgba(0,0,0,0.9)] animate-in scale-in duration-300 overflow-hidden"
            style={{ borderColor: celebrationDetails.tier === "bueno" ? "#fbbf24" : "#f43f5e" }}
          >
            {/* Celebration particles */}
            <div className="absolute inset-0 pointer-events-none opacity-60">
              <div className="absolute top-10 left-10 h-4 w-4 bg-amber-400 rounded-full animate-bounce" />
              <div className="absolute top-12 right-20 h-3 w-3 bg-sky-400 rounded-full animate-pulse" />
              <div className="absolute bottom-20 left-20 h-5 w-5 bg-emerald-400 rounded-full animate-bounce" />
              <div className="absolute bottom-12 right-12 h-4 w-4 bg-rose-500 rounded-full animate-pulse" />
            </div>

            {/* Background glowing sphere */}
            <div 
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl opacity-25 pointer-events-none"
              style={{ backgroundColor: celebrationDetails.tier === "bueno" ? "#fbbf24" : "#f43f5e" }}
            />

            <div className="relative z-10 flex flex-col items-center">
              
              {/* Grand Title */}
              <div className="flex items-center gap-2 mb-4">
                <Trophy className={`h-8 w-8 animate-bounce ${celebrationDetails.tier === "bueno" ? "text-amber-400" : "text-rose-400"}`} />
                <h2 className="text-sm font-black uppercase tracking-[0.4em] text-indigo-300">¡PAÍS ASIGNADO CON ÉXITO!</h2>
                <Trophy className={`h-8 w-8 animate-bounce ${celebrationDetails.tier === "bueno" ? "text-amber-400" : "text-rose-400"}`} />
              </div>

              {/* Massive Participant Profile Block */}
              <div className="flex flex-col items-center gap-4 my-4">
                <div className={`relative rounded-full p-1.5 border-4 ${celebrationDetails.tier === "bueno" ? "border-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.5)]" : "border-rose-500 shadow-[0_0_30px_rgba(244,63,94,0.5)]"}`}>
                  <Avatar name={celebrationDetails.userName} imageUrl={celebrationDetails.userImageUrl} size="lg" />
                </div>
                <div>
                  <h3 className="text-3xl font-black text-white uppercase tracking-tight">{celebrationDetails.userName}</h3>
                  <p className="text-xs text-indigo-300/80 font-bold uppercase tracking-widest mt-1">Representante del Borrador</p>
                </div>
              </div>

              {/* Direction Indicator */}
              <div className="my-2 text-indigo-400/60 animate-pulse">
                <Activity className="h-6 w-6 mx-auto" />
              </div>

              {/* MAMMOTH COUNTRY DRAFT CARD */}
              <div className="my-4 py-6 px-8 bg-gradient-to-b from-[#090b3a] to-[#04061a] border border-indigo-900 rounded-3xl w-full shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400/80">SELECCIÓN OBTENIDA</span>
                
                {/* Extraordinary giant Country Letters */}
                <h1 className={`text-6xl md:text-7xl font-black my-4 tracking-tighter uppercase drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] transition-all duration-300 ${
                  celebrationDetails.tier === "bueno" 
                    ? "text-amber-300 drop-shadow-[0_0_35px_rgba(251,191,36,0.6)]" 
                    : "text-rose-400 drop-shadow-[0_0_35px_rgba(244,63,94,0.6)]"
                }`}>
                  {celebrationDetails.countryName}
                </h1>

                <div className="flex items-center justify-center gap-2.5 mt-2">
                  <span className="text-xs font-black text-indigo-200 uppercase tracking-wider">
                    {celebrationDetails.groupLabel}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-700" />
                  <span 
                    className="px-3 py-1 text-[11px] font-black rounded-full uppercase tracking-wider"
                    style={{ 
                      backgroundColor: celebrationDetails.tier === "bueno" ? "rgba(251, 191, 36, 0.15)" : "rgba(244, 63, 94, 0.15)",
                      color: celebrationDetails.tier === "bueno" ? "#fbbf24" : "#f43f5e",
                      border: `1px solid ${celebrationDetails.tier === "bueno" ? "rgba(251, 191, 36, 0.3)" : "rgba(244, 63, 94, 0.3)"}`
                    }}
                  >
                    {celebrationDetails.tier === "bueno" ? "🌟 Favorito (Bueno)" : "💀 Retador (Malo)"}
                  </span>
                </div>
              </div>

              {/* Confirm button */}
              <button
                type="button"
                onClick={() => {
                  setShowCelebration(false);
                  setCelebrationDetails(null);
                }}
                className={`mt-6 w-full sm:w-auto min-w-[240px] rounded-full py-4 px-8 text-sm font-black uppercase tracking-widest transition duration-300 border transform hover:scale-[1.03] active:scale-100 ${
                  celebrationDetails.tier === "bueno"
                    ? "bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 hover:to-amber-300 text-slate-950 border-amber-200 shadow-[0_4px_20px_rgba(245,158,11,0.3)]"
                    : "bg-gradient-to-r from-rose-500 via-purple-600 to-rose-600 hover:to-rose-400 text-white border-rose-400 shadow-[0_4px_20px_rgba(244,63,94,0.3)]"
                }`}
              >
                CONFIRMAR Y GUARDAR DRAFT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}
function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <div className="bg-[#050622]/80 rounded-xl border border-indigo-950 p-3 text-center flex flex-col items-center justify-center hover:border-indigo-900 transition-all duration-300 shadow-inner">
      <div className="mb-1">{icon}</div>
      <p className="text-base font-black text-white leading-none">{value}</p>
      <p className="text-[8px] uppercase tracking-[0.15em] font-black text-indigo-400/50 mt-1">{label}</p>
    </div>
  );
}

interface AvatarProps {
  name: string;
  imageUrl: string | null;
  size?: "sm" | "md" | "lg";
}
function Avatar({ name, imageUrl, size = "md" }: AvatarProps) {
  const sizeClasses = {
    sm: "h-8 w-8 text-[10px]",
    md: "h-11 w-11 text-xs",
    lg: "h-16 w-16 text-sm"
  };

  if (imageUrl) {
    return (
      <Image
        src={imageUrl}
        alt={name}
        width={64}
        height={64}
        unoptimized
        className={`${sizeClasses[size]} rounded-full object-cover ring-2 ring-indigo-950 shrink-0 border border-indigo-500/20`}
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
    <div className={`flex ${sizeClasses[size]} items-center justify-center rounded-full bg-indigo-900/50 font-black text-indigo-100 ring-2 ring-indigo-950 shrink-0 border border-indigo-800/30`}>
      {initials || "?"}
    </div>
  );
}
