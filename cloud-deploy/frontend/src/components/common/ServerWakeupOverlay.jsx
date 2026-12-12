import React, { useEffect, useRef, useState } from 'react';
import { Bot, Camera, CheckCircle2, Cpu, Minimize2, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { apiUrl } from '../../apiBase';

const TARGET_TYPES = [
  { kind: 'ai', label: 'AI Artifact', points: 10, weight: 0.55 },
  { kind: 'glitch', label: 'Deepfake Glitch', points: 25, weight: 0.2 },
  { kind: 'real', label: 'Authentic', points: -5, weight: 0.25 },
];

function pickTargetType() {
  const r = Math.random();
  let acc = 0;
  for (const t of TARGET_TYPES) {
    acc += t.weight;
    if (r <= acc) return t;
  }
  return TARGET_TYPES[0];
}

export default function ServerWakeupOverlay() {
  const [serverState, setServerState] = useState('checking'); // checking | ready | waking | unconfigured
  const [ec2State, setEc2State] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [minimized, setMinimized] = useState(true);
  const [justReady, setJustReady] = useState(false);

  // Mini-game state
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [targets, setTargets] = useState([]);
  const [feedback, setFeedback] = useState('Click AI Artifacts & Deepfake Glitches — avoid Authentic photos!');
  const nextIdRef = useRef(1);

  useEffect(() => {
    let active = true;
    let pollTimer = null;

    async function checkStatus(wake) {
      try {
        const res = await fetch(`/api/server-status${wake ? '?wake=1' : ''}`, {
          cache: 'no-store',
        });
        if (!res.ok) throw new Error('status_unavailable');
        const data = await res.json();
        if (!active) return;

        if (data.state === 'unconfigured') {
          setServerState('unconfigured');
          return;
        }
        if (data.state === 'ready') {
          setServerState((prev) => {
            if (prev === 'waking') {
              setJustReady(true);
              setTimeout(() => {
                if (active) setJustReady(false);
              }, 3500);
            }
            return 'ready';
          });
          return;
        }

        setServerState('waking');
        setEc2State(data.ec2State || '');
        pollTimer = setTimeout(() => checkStatus(false), 4000);
      } catch {
        // Fallback for local dev without Vercel /api routes
        try {
          const healthRes = await fetch(apiUrl('/api/health'), { signal: AbortSignal.timeout(3000) });
          if (active && healthRes.ok) {
            setServerState('ready');
            return;
          }
        } catch {}
        if (active) {
          setServerState('ready');
        }
      }
    }

    checkStatus(true);
    return () => {
      active = false;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, []);

  // Elapsed seconds counter while waking
  useEffect(() => {
    if (serverState !== 'waking') return undefined;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [serverState]);

  // Spawn & expire mini-game targets while overlay is open
  useEffect(() => {
    if (serverState !== 'waking' || minimized) return undefined;

    const spawn = () => {
      const spec = pickTargetType();
      const id = nextIdRef.current++;
      const ttl = spec.kind === 'glitch' ? 1400 : 2000;
      const item = {
        id,
        ...spec,
        x: 10 + Math.random() * 76,
        y: 14 + Math.random() * 68,
      };
      setTargets((prev) => [...prev.slice(-4), item]);
      setTimeout(() => {
        setTargets((prev) => prev.filter((t) => t.id !== id));
      }, ttl);
    };

    spawn();
    const interval = setInterval(spawn, 750);
    return () => clearInterval(interval);
  }, [serverState, minimized]);

  function handleTargetClick(target) {
    setTargets((prev) => prev.filter((t) => t.id !== target.id));
    if (target.kind === 'real') {
      setStreak(0);
      setScore((s) => Math.max(0, s + target.points));
      setFeedback('Oops! That was an Authentic photo (-5 pts, streak reset).');
      return;
    }
    const nextStreak = streak + 1;
    const mult = nextStreak >= 6 ? 3 : nextStreak >= 3 ? 2 : 1;
    const gained = target.points * mult;
    setStreak(nextStreak);
    setScore((s) => {
      const updated = s + gained;
      setBestScore((b) => Math.max(b, updated));
      return updated;
    });
    setFeedback(`Caught ${target.label}! +${gained} pts${mult > 1 ? ` (${mult}x streak!)` : ''}`);
  }

  function resetGame() {
    setScore(0);
    setStreak(0);
    setTargets([]);
    setFeedback('Game reset! Catch AI Artifacts & Glitches.');
  }

  if (justReady) {
    return (
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-500/40 bg-slate-900/95 px-4 py-3 text-sm font-medium text-emerald-300 shadow-2xl backdrop-blur">
        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
        <span>AI Forensics Server is online! All detection models are ready.</span>
      </div>
    );
  }

  if (serverState !== 'waking') return null;

  const progressPct = Math.min(95, Math.round((elapsed / 90) * 100));
  const statusLabel =
    ec2State === 'starting' || ec2State === 'stopped' || ec2State === 'pending'
      ? 'Starting cloud server...'
      : ec2State === 'running'
      ? 'Loading AI detection models into memory...'
      : 'Waking up AI Forensics Server...';

  if (minimized) {
    return (
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-cyan-500/40 bg-slate-900/95 px-4 py-3 text-left text-sm text-slate-100 shadow-2xl backdrop-blur">
        <Cpu className="h-5 w-5 shrink-0 animate-pulse text-cyan-400" />
        <div>
          <div className="font-semibold">AI server is waking up ({elapsed}s / ~90s)</div>
          <div className="text-xs text-slate-400">Starting cloud backend &amp; loading models</div>
        </div>
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="ml-2 shrink-0 rounded-lg bg-cyan-500/20 border border-cyan-400/40 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/30 hover:text-white"
        >
          Play Mini-Game
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <Cpu className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Wait while the AI server is loading (~60–90s)
              </h2>
              <p className="text-xs text-slate-400">
                {statusLabel} ({elapsed}s elapsed)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMinimized(true)}
            title="Minimize and browse"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <Minimize2 className="h-4 w-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="bg-slate-950/60 px-5 py-3">
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
            <span>Auto-starting cloud backend &amp; loading PyTorch models</span>
            <span className="font-mono text-cyan-300">{progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Mini-Game */}
        <div className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-cyan-300">
              <Sparkles className="h-4 w-4" />
              <span>Forensic Signal Catcher</span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono">
                Score: <strong className="text-white">{score}</strong>
              </span>
              <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono">
                Streak: <strong className="text-amber-300">{streak}x</strong>
              </span>
              <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono">
                Best: <strong className="text-emerald-300">{bestScore}</strong>
              </span>
              <button
                type="button"
                onClick={resetGame}
                className="rounded-md bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
                title="Reset score"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative h-56 w-full overflow-hidden rounded-xl border border-slate-700/80 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60 select-none">
            {targets.map((t) => {
              const styleMap = {
                ai: 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/35',
                glitch: 'border-amber-400/80 bg-amber-500/25 text-amber-200 hover:bg-amber-500/40',
                real: 'border-rose-400/70 bg-rose-500/20 text-rose-200 hover:bg-rose-500/35',
              };
              const Icon = t.kind === 'ai' ? Bot : t.kind === 'glitch' ? Zap : Camera;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleTargetClick(t)}
                  style={{ left: `${t.x}%`, top: `${t.y}%`, transform: 'translate(-50%, -50%)' }}
                  className={`absolute flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-lg transition active:scale-90 ${styleMap[t.kind]}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setMinimized(true)}
              className="shrink-0 font-medium text-cyan-400 hover:text-cyan-300"
            >
              Browse in background →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
