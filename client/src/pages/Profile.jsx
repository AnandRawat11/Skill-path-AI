import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Mail, Linkedin, Twitter, Link as LinkIcon, MapPin, GraduationCap,
    CheckCircle2, Github, Shield, Eye, Clock, Globe, HelpCircle,
    Plus, Star, RefreshCw, AlertTriangle, ExternalLink, Loader2, ChevronDown, ChevronUp
} from 'lucide-react';
import axios from 'axios';
import Layout from '../components/Layout';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';
const authHeader = () => {
    const info = JSON.parse(localStorage.getItem('userInfo') || '{}');
    return { Authorization: `Bearer ${info.token}` };
};

// ── Utility ────────────────────────────────────────────────────────────────────
const timeAgo = (date) => {
    if (!date) return 'Never';
    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
};
const fmtDate = (ts) => {
    const d = new Date(ts * 1000);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// ── Tooltip ────────────────────────────────────────────────────────────────────
const Tooltip = ({ x, y, content, visible }) => {
    if (!visible) return null;
    return (
        <div
            className="fixed z-[999] pointer-events-none bg-[#1a2035] border border-white/15 text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-2xl whitespace-nowrap"
            style={{ left: x + 12, top: y - 40 }}
        >
            {content}
            <div className="absolute left-2 -bottom-1.5 w-3 h-3 bg-[#1a2035] border-b border-r border-white/15 rotate-45" />
        </div>
    );
};

// ── Interactive Heatmap ────────────────────────────────────────────────────────
const HeatmapGrid = ({ calendarJson }) => {
    const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, content: '' });

    const calendar = React.useMemo(() => {
        try { return JSON.parse(calendarJson || '{}'); } catch { return {}; }
    }, [calendarJson]);

    const cells = React.useMemo(() => {
        const nowSec = Math.floor(Date.now() / 1000);
        const result = [];
        for (let i = 195; i >= 0; i--) {
            const ts = nowSec - i * 86400;
            const dayTs = ts - (ts % 86400);
            const count = calendar[String(dayTs)] || 0;
            result.push({ count, ts: dayTs });
        }
        return result;
    }, [calendar]);

    const maxVal = Math.max(...cells.map(c => c.count), 1);
    const getColor = (v) => {
        if (!v) return 'bg-white/5 hover:bg-white/10';
        const r = v / maxVal;
        if (r < 0.25) return 'bg-green-900/60 hover:bg-green-800';
        if (r < 0.5) return 'bg-green-700/80 hover:bg-green-600';
        if (r < 0.75) return 'bg-green-500/90 hover:bg-green-400';
        return 'bg-green-400 hover:bg-green-300';
    };

    const handleMouse = (e, cell) => {
        setTooltip({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            content: cell.count
                ? `${cell.count} submission${cell.count > 1 ? 's' : ''} · ${fmtDate(cell.ts)}`
                : `No submissions · ${fmtDate(cell.ts)}`,
        });
    };

    // Build dynamic month labels
    const months = React.useMemo(() => {
        const labels = [];
        for (let w = 0; w < 28; w++) {
            const cellIdx = w * 7;
            const d = new Date(cells[cellIdx]?.ts * 1000);
            const mo = d.toLocaleString('en-US', { month: 'short' });
            if (w === 0 || mo !== labels[labels.length - 1]?.label) {
                labels.push({ label: mo, col: w });
            }
        }
        return labels;
    }, [cells]);

    return (
        <div className="w-full overflow-x-auto pb-1 scrollbar-hide relative">
            <div className="min-w-[500px]">
                {/* Month labels */}
                <div className="relative h-5 mb-1">
                    {months.map(m => (
                        <span key={m.col} className="absolute text-[10px] text-gray-500"
                            style={{ left: `${(m.col / 28) * 100}%` }}>
                            {m.label}
                        </span>
                    ))}
                </div>
                {/* Grid */}
                <div className="grid grid-flow-col grid-rows-7 gap-1">
                    {cells.map((cell, i) => (
                        <div
                            key={i}
                            className={`w-3 h-3 rounded-[2px] cursor-pointer transition-all duration-150 ring-offset-[#0B0F1A] hover:ring-1 hover:ring-white/50 ${getColor(cell.count)}`}
                            onMouseMove={(e) => handleMouse(e, cell)}
                            onMouseLeave={() => setTooltip(t => ({ ...t, visible: false }))}
                        />
                    ))}
                </div>
                {/* Legend */}
                <div className="flex items-center text-[10px] text-gray-500 justify-end gap-1 mt-2">
                    <span>Less</span>
                    {['bg-white/5', 'bg-green-900/60', 'bg-green-700/80', 'bg-green-500/90', 'bg-green-400'].map((c, i) => (
                        <div key={i} className={`w-3 h-3 rounded-[2px] ${c}`} />
                    ))}
                    <span>More</span>
                </div>
            </div>
            <Tooltip {...tooltip} />
        </div>
    );
};

// ── Interactive Rating Chart (SVG) ─────────────────────────────────────────────
const RatingChart = ({ currentRating, contestHistory = [] }) => {
    const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, content: '' });
    const [hoveredIdx, setHoveredIdx] = useState(null);
    const svgRef = useRef(null);

    // Build synthetic data points if no real history available  
    const points = React.useMemo(() => {
        if (contestHistory.length > 0) return contestHistory;
        if (!currentRating) return [];
        // Generate plausible progression
        return [
            { rating: Math.max(currentRating - 300, 1200), contest: 'Start', rank: '' },
            { rating: Math.max(currentRating - 180, 1200), contest: 'Contest 2', rank: '' },
            { rating: Math.max(currentRating - 80, 1200), contest: 'Contest 3', rank: '' },
            { rating: Math.max(currentRating + 20, 1200), contest: 'Latest', rank: '' },
        ];
    }, [contestHistory, currentRating]);

    if (!points.length) return (
        <div className="flex items-center justify-center h-full text-gray-600 text-xs">No rating history</div>
    );

    const minR = Math.min(...points.map(p => p.rating)) - 50;
    const maxR = Math.max(...points.map(p => p.rating)) + 50;
    const range = maxR - minR;

    const toX = (i) => (i / (points.length - 1)) * 100;
    const toY = (r) => 100 - ((r - minR) / range) * 100;

    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)},${toY(p.rating)}`).join(' ');
    const areaD = `M 0,100 ${points.map((p, i) => `L ${toX(i)},${toY(p.rating)}`).join(' ')} L 100,100 Z`;

    const handleSvgMouseMove = (e) => {
        const svg = svgRef.current;
        if (!svg) return;
        const rect = svg.getBoundingClientRect();
        // Map cursor to 0–100 viewBox X
        const cursorX = ((e.clientX - rect.left) / rect.width) * 100;
        // Find nearest point
        let closestIdx = 0;
        let closestDist = Infinity;
        points.forEach((p, i) => {
            const dist = Math.abs(toX(i) - cursorX);
            if (dist < closestDist) { closestDist = dist; closestIdx = i; }
        });
        const p = points[closestIdx];
        setHoveredIdx(closestIdx);
        setTooltip({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            content: `${p.contest}: Rating ${p.rating}${p.rank ? ` · Rank #${p.rank}` : ''}`,
        });
    };

    const handleSvgMouseLeave = () => {
        setHoveredIdx(null);
        setTooltip(t => ({ ...t, visible: false }));
    };

    const yLabels = [maxR, Math.round(minR + range * 0.66), Math.round(minR + range * 0.33), minR];

    return (
        <div className="relative w-full h-full">
            <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-[9px] text-gray-500 font-medium pr-1 z-10">
                {yLabels.map(n => <span key={n}>{Math.round(n)}</span>)}
            </div>
            <div className="absolute left-7 right-0 bottom-0 top-0">
                <svg
                    ref={svgRef}
                    className="w-full h-full"
                    preserveAspectRatio="none"
                    viewBox="0 0 100 100"
                    onMouseMove={handleSvgMouseMove}
                    onMouseLeave={handleSvgMouseLeave}
                    style={{ cursor: 'crosshair' }}
                >
                    <defs>
                        <linearGradient id="ratingGrd" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f97316" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    {/* Grid lines */}
                    {[25, 50, 75].map(y => (
                        <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="rgba(255,255,255,0.04)" strokeWidth="0.5" />
                    ))}
                    {/* Vertical hover line */}
                    {hoveredIdx !== null && (
                        <line
                            x1={toX(hoveredIdx)} y1="0"
                            x2={toX(hoveredIdx)} y2="100"
                            stroke="rgba(249,115,22,0.35)"
                            strokeWidth="1"
                            strokeDasharray="3 2"
                            vectorEffect="non-scaling-stroke"
                        />
                    )}
                    {/* Area fill */}
                    <path d={areaD} fill="url(#ratingGrd)" />
                    {/* Line */}
                    <path d={pathD} fill="none" stroke="#f97316" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                    {/* Data points */}
                    {points.map((p, i) => (
                        <circle
                            key={i}
                            cx={toX(i)} cy={toY(p.rating)}
                            r={hoveredIdx === i ? '4' : '3'}
                            fill={hoveredIdx === i ? '#fb923c' : '#f97316'}
                            stroke="#0B0F1A"
                            strokeWidth="2"
                            vectorEffect="non-scaling-stroke"
                            style={{ transition: 'r 0.1s, fill 0.1s' }}
                        />
                    ))}
                </svg>
            </div>
            <Tooltip {...tooltip} />
        </div>
    );
};


// ── Doughnut Chart (interactive) ──────────────────────────────────────────────
const DoughnutChart = ({ total, easy, medium, hard, size = 96 }) => {
    const [hover, setHover] = useState(null);
    const safeTotal = total || 1;
    const segments = [
        { label: 'Easy',   val: easy,   pct: (easy / safeTotal) * 100,   color: '#22c55e' },
        { label: 'Medium', val: medium, pct: (medium / safeTotal) * 100, color: '#eab308' },
        { label: 'Hard',   val: hard,   pct: (hard / safeTotal) * 100,   color: '#ef4444' },
    ];
    const gradStr = (() => {
        let acc = 0;
        return segments.map(s => {
            const from = acc; acc += s.pct;
            return `${s.color} ${from}% ${acc}%`;
        }).join(', ');
    })();

    return (
        <div className="relative rounded-full shadow-lg shrink-0 cursor-pointer"
            style={{ width: size, height: size, background: `conic-gradient(${gradStr})` }}>
            <AnimatePresence>
                {hover && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="absolute -top-12 left-1/2 -translate-x-1/2 z-20 bg-[#1a2035] border border-white/15 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl whitespace-nowrap shadow-xl"
                    >
                        {hover.label}: {hover.val}
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="absolute rounded-full bg-[#0B0F1A] flex flex-col items-center justify-center"
                style={{ inset: size * 0.065 }}>
                <span className={`font-black transition-all ${hover ? 'text-base' : 'text-xl'}`}>
                    {hover ? hover.val : total}
                </span>
                {hover && <span className="text-[9px] text-gray-400">{hover.label}</span>}
            </div>
            {/* Invisible hover targets per segment */}
            {segments.map(s => (
                <div key={s.label}
                    className="absolute inset-0 rounded-full"
                    onMouseEnter={() => setHover(s)}
                    onMouseLeave={() => setHover(null)}
                />
            ))}
        </div>
    );
};

// ── Topic Bar (interactive) ────────────────────────────────────────────────────
const TopicBar = ({ topic, count, max }) => {
    const [hovered, setHovered] = useState(false);
    const pct = Math.round((count / max) * 100);
    return (
        <div className="flex items-center text-xs gap-3 group cursor-default"
            onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
            <span className={`w-36 text-right font-medium transition-colors ${hovered ? 'text-white' : 'text-gray-400'} truncate`}>{topic}</span>
            <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden relative">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className={`h-full rounded-full transition-colors ${hovered ? 'bg-blue-400' : 'bg-blue-500'}`}
                />
                {hovered && (
                    <span className="absolute right-2 top-0 text-[9px] text-white font-bold leading-3">{pct}%</span>
                )}
            </div>
            <span className={`w-8 font-bold transition-colors ${hovered ? 'text-white' : 'text-gray-300'}`}>{count}</span>
        </div>
    );
};

// ── Connect Prompt ─────────────────────────────────────────────────────────────
const ConnectPrompt = ({ platform, navigate }) => (
    <div className="flex flex-col items-center justify-center py-8 text-center">
        <AlertTriangle className="w-8 h-8 text-yellow-500/60 mb-3" />
        <p className="text-sm text-gray-400 mb-3">Connect your <span className="text-white font-bold">{platform}</span> profile to see stats</p>
        <button onClick={() => navigate('/profile/edit')}
            className="text-xs text-blue-400 hover:text-blue-300 font-bold border border-blue-500/25 bg-blue-500/10 px-4 py-1.5 rounded-lg transition-colors">
            + Add Platform URL
        </button>
    </div>
);

// ── Platform Detail Panel (expanded inline) ────────────────────────────────────
const PlatformDetailPanel = ({ name, url, lc, gh, cf, navigate }) => {
    const statRow = (label, value, color = 'text-white') => (
        <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
            <span className="text-xs text-gray-400">{label}</span>
            <span className={`text-sm font-bold ${color}`}>{value ?? '—'}</span>
        </div>
    );

    if (name === 'LeetCode' && url) {
        return (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden">
                <div className="px-4 py-4 border-t border-white/5 bg-white/2 rounded-b-xl space-y-1">
                    <div className="grid grid-cols-2 gap-4 mb-3">
                        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
                            <div className="text-xl font-black text-green-400">{lc.easySolved ?? 0}</div>
                            <div className="text-[10px] text-gray-400 mt-1">Easy</div>
                        </div>
                        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-center">
                            <div className="text-xl font-black text-yellow-400">{lc.mediumSolved ?? 0}</div>
                            <div className="text-[10px] text-gray-400 mt-1">Medium</div>
                        </div>
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                            <div className="text-xl font-black text-red-400">{lc.hardSolved ?? 0}</div>
                            <div className="text-[10px] text-gray-400 mt-1">Hard</div>
                        </div>
                        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-center">
                            <div className="text-xl font-black text-blue-400">{lc.totalSolved ?? 0}</div>
                            <div className="text-[10px] text-gray-400 mt-1">Total</div>
                        </div>
                    </div>
                    {statRow('Global Ranking', lc.ranking ? `#${lc.ranking.toLocaleString()}` : '—')}
                    {statRow('Contest Rating', lc.contestRating || '—', 'text-orange-400')}
                    {statRow('Contests Attended', lc.contestsAttended ?? 0)}
                    {statRow('Active Days', lc.totalActiveDays ?? 0)}
                    <a href={url} target="_blank" rel="noreferrer"
                        className="flex items-center justify-center gap-2 mt-3 text-xs font-bold text-blue-400 hover:text-blue-300 border border-blue-500/25 bg-blue-500/10 py-2 rounded-xl transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" /> Open LeetCode Profile
                    </a>
                </div>
            </motion.div>
        );
    }
    if (name === 'GitHub' && url) {
        return (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden">
                <div className="px-4 py-4 border-t border-white/5 bg-white/2 rounded-b-xl space-y-1">
                    <div className="grid grid-cols-3 gap-3 mb-3">
                        {[
                            { label: 'Repos', val: gh.publicRepos ?? 0, color: 'text-blue-400' },
                            { label: 'Stars', val: gh.totalStars ?? 0, color: 'text-yellow-400' },
                            { label: 'Followers', val: gh.followers ?? 0, color: 'text-purple-400' },
                        ].map(s => (
                            <div key={s.label} className="bg-white/5 border border-white/8 rounded-xl p-3 text-center">
                                <div className={`text-xl font-black ${s.color}`}>{s.val}</div>
                                <div className="text-[10px] text-gray-400 mt-1">{s.label}</div>
                            </div>
                        ))}
                    </div>
                    {gh.bio && <p className="text-xs text-gray-400 italic mb-2">"{gh.bio}"</p>}
                    {statRow('Following', gh.following ?? 0)}
                    <a href={url} target="_blank" rel="noreferrer"
                        className="flex items-center justify-center gap-2 mt-3 text-xs font-bold text-gray-300 hover:text-white border border-white/10 bg-white/5 py-2 rounded-xl transition-colors">
                        <Github className="w-3.5 h-3.5" /> Open GitHub Profile
                    </a>
                </div>
            </motion.div>
        );
    }
    if (name === 'Codeforces' && url) {
        const rankColors = { grandmaster: 'text-red-400', master: 'text-orange-400', 'candidate master': 'text-purple-400', expert: 'text-blue-400', specialist: 'text-cyan-400', pupil: 'text-green-400' };
        const rankColor = rankColors[cf.rank?.toLowerCase()] || 'text-gray-300';
        return (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden">
                <div className="px-4 py-4 border-t border-white/5 bg-white/2 rounded-b-xl space-y-1">
                    <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-center">
                            <div className="text-xl font-black text-yellow-400">{cf.rating ?? 0}</div>
                            <div className="text-[10px] text-gray-400 mt-1">Current Rating</div>
                        </div>
                        <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 text-center">
                            <div className="text-xl font-black text-orange-400">{cf.maxRating ?? 0}</div>
                            <div className="text-[10px] text-gray-400 mt-1">Max Rating</div>
                        </div>
                    </div>
                    {statRow('Rank', <span className={`capitalize font-bold ${rankColor}`}>{cf.rank || '—'}</span>)}
                    {statRow('Max Rank', <span className="capitalize">{cf.maxRank || '—'}</span>)}
                    {statRow('Contests Attended', cf.contestsAttended ?? 0)}
                    <a href={url} target="_blank" rel="noreferrer"
                        className="flex items-center justify-center gap-2 mt-3 text-xs font-bold text-blue-400 hover:text-blue-300 border border-blue-500/25 bg-blue-500/10 py-2 rounded-xl transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" /> Open Codeforces Profile
                    </a>
                </div>
            </motion.div>
        );
    }
    // Generic: just a link
    return (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden">
            <div className="px-4 py-4 border-t border-white/5 bg-white/2 rounded-b-xl">
                <p className="text-xs text-gray-500 mb-3">No live stats available for this platform.</p>
                <a href={url} target="_blank" rel="noreferrer"
                    className="flex items-center justify-center gap-2 text-xs font-bold text-blue-400 hover:text-blue-300 border border-blue-500/25 bg-blue-500/10 py-2 rounded-xl transition-colors">
                    <ExternalLink className="w-3.5 h-3.5" /> Open Profile
                </a>
            </div>
        </motion.div>
    );
};

// ── Expandable Platform Row ────────────────────────────────────────────────────
const PlatformCard = ({ name, icon, url, lc, gh, cf, navigate }) => {
    const [open, setOpen] = useState(false);
    const connected = !!url;
    return (
        <div className={`border rounded-xl overflow-hidden transition-all duration-200 ${open ? 'border-blue-500/30 bg-blue-500/5' : 'border-white/8 hover:border-white/15'}`}>
            <button
                className="w-full flex justify-between items-center px-4 py-3 cursor-pointer"
                onClick={() => connected && setOpen(o => !o)}
            >
                <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center p-1 overflow-hidden shrink-0">
                        {typeof icon === 'string' ? (
                            <img src={icon} alt={name} className="w-full h-full object-contain" />
                        ) : (
                            <span className="text-black">{icon}</span>
                        )}
                    </div>
                    <span className={`text-sm font-semibold ${connected ? 'text-gray-200' : 'text-gray-500'}`}>{name}</span>
                </div>
                <div className="flex items-center gap-2">
                    {connected ? (
                        <>
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            {open ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
                        </>
                    ) : (
                        <span className="text-[10px] text-gray-600 font-medium">Not connected</span>
                    )}
                </div>
            </button>
            <AnimatePresence>
                {open && connected && (
                    <PlatformDetailPanel name={name} url={url} lc={lc} gh={gh} cf={cf} navigate={navigate} />
                )}
            </AnimatePresence>
        </div>
    );
};

// ══════════════════════════════════════════════════════════════════════════════
// MAIN PROFILE COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
const Profile = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [syncError, setSyncError] = useState(null);

    const fetchProfile = useCallback(async () => {
        try {
            const { data } = await axios.get(`${API_BASE}/users/profile`, { headers: authHeader() });
            setUser(data.user);
        } catch (err) {
            console.error('Error fetching profile:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchProfile(); }, [fetchProfile]);

    const handleSync = async () => {
        setSyncing(true);
        setSyncError(null);
        try {
            await axios.post(`${API_BASE}/users/sync-stats`, {}, { headers: authHeader() });
            await fetchProfile();
        } catch {
            setSyncError('Sync failed. Check your platform URLs.');
        } finally {
            setSyncing(false);
        }
    };

    const profile    = user?.profile     || {};
    const platforms  = user?.platforms   || {};
    const lc         = user?.cachedStats?.leetcode    || {};
    const gh         = user?.cachedStats?.github      || {};
    const cf         = user?.cachedStats?.codeforces  || {};
    const lastSynced = user?.cachedStats?.lastSynced;

    const displayName = profile.firstName
        ? `${profile.firstName} ${profile.lastName}`.trim()
        : user?.name || 'Your Name';
    const handle = displayName.replace(/\s+/g, '');
    const topTopics = (lc.topicStats || []).slice(0, 10);
    const maxTopicCount = topTopics[0]?.count || 1;

    if (loading) return (
        <Layout>
            <div className="h-full flex items-center justify-center text-gray-400 gap-3">
                <Loader2 className="w-5 h-5 animate-spin" /> Loading profile...
            </div>
        </Layout>
    );

    const platformList = [
        { name: 'LeetCode',     key: 'leetcode',      icon: 'https://upload.wikimedia.org/wikipedia/commons/1/19/LeetCode_logo_black.png' },
        { name: 'GitHub',       key: 'github',        icon: <Github className="w-4 h-4" /> },
        { name: 'Codeforces',   key: 'codeforces',    icon: 'https://codeforces.org/s/0/favicon.ico' },
        { name: 'GeeksforGeeks',key: 'geeksforgeeks', icon: 'https://upload.wikimedia.org/wikipedia/commons/4/43/GeeksforGeeks.svg' },
        { name: 'HackerRank',   key: 'hackerrank',    icon: 'https://upload.wikimedia.org/wikipedia/commons/4/40/HackerRank_Icon-1000px.png' },
        { name: 'CodeChef',     key: 'codechef',      icon: 'https://www.codechef.com/favicon.ico' },
        { name: 'CodeStudio',   key: 'codestudio',    icon: 'https://files.codingninjas.in/new-cn-logo-1669026894.svg' },
        { name: 'AtCoder',      key: 'atcoder',       icon: 'https://img.atcoder.jp/assets/favicon.png' },
    ];

    return (
        <Layout>
            <div className="max-w-[1400px] mx-auto pb-10 flex flex-col lg:flex-row gap-6">

                {/* ══ LEFT SIDEBAR ══════════════════════════════════════════════ */}
                <div className="w-full lg:w-[320px] shrink-0 space-y-4">

                    {/* User Info Card */}
                    <div className="glass-card p-5 relative overflow-hidden">
                        <div className="flex justify-between items-center text-xs text-gray-400 mb-6 font-medium">
                            <div className="flex items-center gap-2">
                                <Eye className="w-3.5 h-3.5" />
                                <span>Public Profile</span>
                                <div className="w-7 h-4 bg-green-500/20 rounded-full flex items-center p-0.5 border border-green-500/50">
                                    <div className="w-3 h-3 bg-green-500 rounded-full translate-x-3" />
                                </div>
                            </div>
                            <HelpCircle className="w-3.5 h-3.5 cursor-pointer hover:text-white" />
                        </div>

                        <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-b from-blue-500 to-purple-600 p-0.5 mb-3 relative">
                                <div className="w-full h-full bg-[#0B0F1A] rounded-full overflow-hidden">
                                    <img
                                        src={gh.avatarUrl || `https://api.dicebear.com/7.x/notionists/svg?seed=${displayName}`}
                                        alt="avatar" className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="absolute bottom-0 right-0 w-6 h-6 bg-gradient-to-r from-orange-400 to-amber-500 rounded-full flex items-center justify-center border-2 border-[#0B0F1A]">
                                    <Star className="w-3 h-3 text-white fill-white" />
                                </div>
                            </div>

                            <h1 className="text-xl font-bold tracking-tight mb-1">{displayName}</h1>
                            <div className="flex items-center gap-1 text-sm text-blue-400 mb-4 cursor-pointer hover:underline">
                                <span>@{handle}</span>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>

                            <button onClick={() => navigate('/profile/edit')}
                                className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 text-white font-bold py-2.5 rounded-lg text-sm shadow-lg shadow-orange-500/20 transition-all active:scale-95 mb-5">
                                Edit Profile
                            </button>

                            <p className="text-[13px] text-gray-400 leading-relaxed px-2 mb-6">
                                {profile.bio || 'No bio added yet. Click Edit Profile to add one.'}
                            </p>

                            <div className="flex justify-center gap-4 text-gray-400 mb-6 border-b border-white/10 pb-6 w-full">
                                {profile.socials?.linkedin && <a href={profile.socials.linkedin} target="_blank" rel="noreferrer" className="hover:text-white bg-white/5 p-2 rounded-lg hover:bg-white/10"><Linkedin className="w-4 h-4" /></a>}
                                {profile.socials?.twitter && <a href={profile.socials.twitter} target="_blank" rel="noreferrer" className="hover:text-white bg-white/5 p-2 rounded-lg hover:bg-white/10"><Twitter className="w-4 h-4" /></a>}
                                {profile.socials?.website && <a href={profile.socials.website} target="_blank" rel="noreferrer" className="hover:text-white bg-white/5 p-2 rounded-lg hover:bg-white/10"><Globe className="w-4 h-4" /></a>}
                                <a href={`mailto:${user?.email}`} className="hover:text-white bg-white/5 p-2 rounded-lg hover:bg-white/10"><Mail className="w-4 h-4" /></a>
                            </div>

                            <div className="w-full text-left space-y-3 text-[13px] text-gray-300">
                                {profile.country && <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-gray-500" /><span>{profile.country}</span></div>}
                                {profile.college && <div className="flex items-center gap-3"><GraduationCap className="w-4 h-4 text-gray-500" /><span>{profile.college}</span></div>}
                            </div>
                        </div>
                    </div>

                    {/* Platforms Card — all clickable */}
                    <div className="glass-card p-5">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-sm tracking-wide">Coding Platforms</h3>
                            <span className="text-[10px] text-gray-500">Click to expand</span>
                        </div>
                        <div className="space-y-2">
                            {platformList.map(p => (
                                <PlatformCard
                                    key={p.key}
                                    name={p.name}
                                    icon={p.icon}
                                    url={platforms[p.key]}
                                    lc={lc} gh={gh} cf={cf}
                                    navigate={navigate}
                                />
                            ))}
                            <button onClick={() => navigate('/profile/edit')}
                                className="w-full py-2.5 mt-1 rounded-xl border border-orange-500/30 text-orange-400 text-sm font-bold flex justify-center items-center gap-2 hover:bg-orange-500/10 transition-colors">
                                <Plus className="w-4 h-4" /> Add / Edit Platform
                            </button>
                        </div>
                    </div>

                    {/* Footer meta */}
                    <div className="px-2 pt-1 text-[11px] text-gray-500 space-y-2">
                        <div className="flex justify-between"><span>Last Synced:</span><span className="text-white">{timeAgo(lastSynced)}</span></div>
                        <div className="flex justify-between"><span>Visibility:</span><span className="text-white capitalize">{user?.visibility || 'Public'}</span></div>
                    </div>
                </div>

                {/* ══ RIGHT MAIN CONTENT ═══════════════════════════════════════ */}
                <div className="flex-1 min-w-0 space-y-4 lg:space-y-6">

                    {/* Sync Bar */}
                    <div className="glass-card px-5 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${syncing ? 'bg-yellow-400 animate-pulse' : lastSynced ? 'bg-green-400' : 'bg-gray-600'}`} />
                            <span className="text-sm text-gray-400">
                                {syncing ? 'Syncing platform stats...' : lastSynced ? `Stats last synced ${timeAgo(lastSynced)}` : 'Stats not synced yet — connect platforms & sync'}
                            </span>
                            {syncError && <span className="text-xs text-red-400">{syncError}</span>}
                        </div>
                        <button onClick={handleSync} disabled={syncing}
                            className="flex items-center gap-2 text-sm font-bold text-blue-400 bg-blue-500/10 border border-blue-500/25 px-4 py-1.5 rounded-lg hover:bg-blue-500/20 transition-all disabled:opacity-50">
                            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                            {syncing ? 'Syncing...' : 'Sync Now'}
                        </button>
                    </div>

                    {/* Top Stats Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="glass-card p-5 flex flex-col justify-center relative overflow-hidden group">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-xs font-bold text-gray-400 uppercase">Total Questions</span>
                                    <HelpCircle className="w-3.5 h-3.5 text-gray-500" />
                                </div>
                                {platforms.leetcode
                                    ? <span className="text-4xl font-black">{lc.totalSolved || 0}</span>
                                    : <span className="text-2xl font-bold text-gray-600">—</span>}
                                <div className="absolute right-0 bottom-0 w-20 h-20 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors" />
                            </div>
                            <div className="glass-card p-5 flex flex-col justify-center relative overflow-hidden group">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-xs font-bold text-gray-400 uppercase">Active Days</span>
                                    <Clock className="w-3.5 h-3.5 text-gray-500" />
                                </div>
                                {platforms.leetcode
                                    ? <span className="text-4xl font-black">{lc.totalActiveDays || 0}</span>
                                    : <span className="text-2xl font-bold text-gray-600">—</span>}
                                <div className="absolute right-0 bottom-0 w-20 h-20 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-colors" />
                            </div>
                        </div>

                        {/* Heatmap */}
                        <div className="glass-card p-5 flex flex-col">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-xs font-bold text-gray-400 uppercase">Submission Activity (LeetCode)</span>
                            </div>
                            {platforms.leetcode
                                ? <HeatmapGrid calendarJson={lc.submissionCalendar} />
                                : <ConnectPrompt platform="LeetCode" navigate={navigate} />}
                        </div>
                    </div>

                    {/* Middle Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 space-y-6">
                            {/* Total Contests */}
                            <div className="glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 tracking-wide uppercase mb-3">Total Contests</h3>
                                    <span className="text-4xl font-black">{(lc.contestsAttended || 0) + (cf.contestsAttended || 0)}</span>
                                </div>
                                <div className="flex gap-3 flex-wrap">
                                    {platforms.leetcode && (
                                        <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-3">
                                            <div className="w-5 h-5 bg-orange-500/20 text-orange-500 rounded-sm flex items-center justify-center font-bold text-xs border border-orange-500/30">L</div>
                                            <span className="text-sm font-medium">LeetCode</span>
                                            <span className="font-black text-lg">{lc.contestsAttended || 0}</span>
                                        </div>
                                    )}
                                    {platforms.codeforces && (
                                        <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-3">
                                            <div className="w-5 h-5 bg-blue-500/20 text-blue-400 rounded-sm flex items-center justify-center font-bold text-xs border border-blue-500/30">CF</div>
                                            <span className="text-sm font-medium">Codeforces</span>
                                            <span className="font-black text-lg">{cf.contestsAttended || 0}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Interactive Rating Chart */}
                            <div className="glass-card p-6 relative" style={{ minHeight: 260 }}>
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-xs font-bold text-gray-400 tracking-wide uppercase mb-1">Contest Rating</h3>
                                        <span className="text-2xl font-black">{lc.contestRating || cf.rating || 0}</span>
                                    </div>
                                    {cf.rank && (
                                        <div className="text-right text-xs">
                                            <div className="text-gray-400 mb-1">Codeforces</div>
                                            <div className="font-bold text-white capitalize">{cf.rank}</div>
                                            <div className="text-gray-500 text-[10px]">Max: {cf.maxRating}</div>
                                        </div>
                                    )}
                                </div>
                                <div className="absolute bottom-6 left-6 right-6 top-24">
                                    <RatingChart currentRating={lc.contestRating || cf.rating} />
                                </div>
                            </div>
                        </div>

                        {/* Problems Solved */}
                        <div className="glass-card p-6 flex flex-col">
                            <h3 className="text-xs font-bold text-gray-400 tracking-wide uppercase mb-6 text-center">Problems Solved</h3>
                            {platforms.leetcode ? (
                                <div className="flex-1 flex flex-col justify-center space-y-8">
                                    <div>
                                        <p className="text-sm font-bold text-center mb-4">DSA (LeetCode)</p>
                                        <div className="flex justify-between items-center px-2">
                                            <DoughnutChart
                                                total={lc.totalSolved || 0}
                                                easy={lc.easySolved || 0}
                                                medium={lc.mediumSolved || 0}
                                                hard={lc.hardSolved || 0}
                                            />
                                            <div className="space-y-2 ml-4">
                                                {[
                                                    { label: 'Easy',   val: lc.easySolved   || 0, color: 'bg-green-500' },
                                                    { label: 'Medium', val: lc.mediumSolved || 0, color: 'bg-yellow-500' },
                                                    { label: 'Hard',   val: lc.hardSolved   || 0, color: 'bg-red-500' },
                                                ].map(r => (
                                                    <div key={r.label} className="flex justify-between items-center gap-2">
                                                        <div className="flex items-center gap-1.5"><div className={`w-2 h-2 rounded-full ${r.color}`}/><span className="text-xs text-gray-400">{r.label}</span></div>
                                                        <span className="text-sm font-bold">{r.val}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    {platforms.codeforces && cf.rating && (
                                        <>
                                            <div className="w-full h-px bg-white/5" />
                                            <div>
                                                <p className="text-sm font-bold text-center mb-4">Competitive (CF)</p>
                                                <div className="flex justify-between items-center px-2">
                                                    <div className="relative w-20 h-20 rounded-full" style={{ background: `conic-gradient(#eab308 0% 100%)` }}>
                                                        <div className="absolute inset-[5px] bg-[#0B0F1A] rounded-full flex items-center justify-center">
                                                            <span className="text-base font-bold">{cf.contestsAttended || 0}</span>
                                                        </div>
                                                    </div>
                                                    <div className="ml-4 space-y-1">
                                                        <div className="flex justify-between gap-2 text-xs"><span className="text-gray-400">Rating</span><span className="font-bold">{cf.rating}</span></div>
                                                        <div className="flex justify-between gap-2 text-xs"><span className="text-gray-400">Max</span><span className="font-bold">{cf.maxRating}</span></div>
                                                        <div className="flex justify-between gap-2 text-xs"><span className="text-gray-400">Rank</span><span className="font-bold capitalize">{cf.rank || '—'}</span></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <ConnectPrompt platform="LeetCode" navigate={navigate} />
                            )}
                        </div>
                    </div>

                    {/* Bottom Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <div className="glass-card p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-xs font-bold text-gray-400 tracking-wide uppercase">DSA Topic Analysis</h3>
                                    <span className="text-[10px] text-gray-500">Hover for %</span>
                                </div>
                                {topTopics.length > 0 ? (
                                    <div className="space-y-4">
                                        {topTopics.map(t => (
                                            <TopicBar key={t.tag} topic={t.tag} count={t.count} max={maxTopicCount} />
                                        ))}
                                    </div>
                                ) : (
                                    <ConnectPrompt platform="LeetCode" navigate={navigate} />
                                )}
                            </div>
                        </div>

                        {/* Contest Rankings */}
                        <div className="glass-card p-6 flex flex-col">
                            <h3 className="text-xs font-bold text-gray-400 tracking-wide uppercase mb-6 text-center">Contest Rankings</h3>
                            {platforms.leetcode && lc.contestRating ? (
                                <div className="flex flex-col items-center py-4 border-b border-white/5">
                                    <span className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-4">LEETCODE</span>
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                                            <Shield className="w-6 h-6 text-gray-300" />
                                        </div>
                                        <div>
                                            <span className="text-3xl font-black block">{lc.contestRating}</span>
                                            <span className="text-xs text-gray-400">#{lc.ranking?.toLocaleString?.() || '—'} global</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <ConnectPrompt platform="LeetCode" navigate={navigate} />
                            )}
                            {platforms.codeforces && cf.rating ? (
                                <div className="mt-4 pt-4 border-t border-white/5 flex flex-col items-center">
                                    <span className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-4">CODEFORCES</span>
                                    <div className="text-2xl font-black">{cf.rating}</div>
                                    <div className="text-xs text-gray-400 capitalize">{cf.rank} · max {cf.maxRating}</div>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="max-w-4xl mx-auto py-8 mb-4 border-t border-white/10 text-center">
                <div className="flex flex-wrap justify-center gap-6 text-[13px] text-gray-400 font-medium mb-4">
                    {['FAQ', 'Contact Us', 'Privacy', 'Terms', 'Refund Policy'].map(l => (
                        <span key={l} className="cursor-pointer hover:text-white">{l}</span>
                    ))}
                </div>
                <div className="flex justify-center gap-6 text-gray-500">
                    <Linkedin className="w-4 h-4 cursor-pointer hover:text-white" />
                    <Twitter className="w-4 h-4 cursor-pointer hover:text-white" />
                    <Globe className="w-4 h-4 cursor-pointer hover:text-white" />
                </div>
            </div>
        </Layout>
    );
};

export default Profile;
