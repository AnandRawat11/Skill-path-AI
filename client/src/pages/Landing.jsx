import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, useAnimation } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Bot, Sparkles, Target, CheckCircle2,
    Brain, MessageSquare, BookOpen, LayoutDashboard,
    Trophy, Rocket, Users, ArrowRight, Cpu, Network, LineChart,
    Zap, Shield, Star, TrendingUp
} from 'lucide-react';

/* ─────────────────────────────────────────────
   Fog Background
───────────────────────────────────────────── */
const FogBackground = () => (
    <div className="absolute inset-0 z-0 overflow-hidden" style={{ background: '#07071C' }}>
        <div className="fog-blob fog-1" />
        <div className="fog-blob fog-2" />
        <div className="fog-blob fog-3" />
        <div className="fog-blob fog-4" />
    </div>
);

/* ─────────────────────────────────────────────
   Animated Wave SVG Path (How It Works)
───────────────────────────────────────────── */
const WavePath = ({ inView }) => {
    const pathRef = useRef(null);
    const [length, setLength] = useState(0);

    useEffect(() => {
        if (pathRef.current) {
            setLength(pathRef.current.getTotalLength());
        }
    }, []);

    return (
        <svg
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
            viewBox="0 0 1200 200"
            fill="none"
            preserveAspectRatio="none"
            style={{ zIndex: 0 }}
        >
            <defs>
                <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366F1" />
                    <stop offset="50%" stopColor="#A78BFA" />
                    <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                    <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>
            {/* Shadow/glow path */}
            <path
                d="M 120 160 C 240 160, 240 40, 400 40 C 560 40, 560 160, 720 160 C 880 160, 880 40, 1080 40"
                stroke="rgba(99,102,241,0.15)"
                strokeWidth="6"
                fill="none"
                strokeLinecap="round"
            />
            {/* Animated main path */}
            <motion.path
                ref={pathRef}
                d="M 120 160 C 240 160, 240 40, 400 40 C 560 40, 560 160, 720 160 C 880 160, 880 40, 1080 40"
                stroke="url(#waveGrad)"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
                filter="url(#glow)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={inView ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                transition={{ duration: 1.8, ease: 'easeInOut', delay: 0.3 }}
            />
            {/* Travelling dot */}
            {inView && length > 0 && (
                <motion.circle
                    r="5"
                    fill="#818CF8"
                    filter="url(#glow)"
                    initial={{ offsetDistance: '0%', opacity: 1 }}
                    animate={{ offsetDistance: '100%', opacity: [1, 1, 0] }}
                    transition={{ duration: 1.8, ease: 'easeInOut', delay: 0.3 }}
                    style={{
                        offsetPath: "path('M 120 160 C 240 160, 240 40, 400 40 C 560 40, 560 160, 720 160 C 880 160, 880 40, 1080 40')",
                        offsetRotate: '0deg',
                    }}
                />
            )}
        </svg>
    );
};

/* ─────────────────────────────────────────────
   Landing Page
───────────────────────────────────────────── */
const Landing = () => {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const howRef = useRef(null);
    const howInView = useInView(howRef, { once: true, margin: '-100px' });

    useEffect(() => {
        const fn = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', fn);
        return () => window.removeEventListener('scroll', fn);
    }, []);

    const handleStart = () => navigate('/register');

    /* ── shared data ───────────────────────── */
    const navItems = [
        { name: 'Home',         href: '#'            },
        { name: 'Features',     href: '#features'    },
        { name: 'How It Works', href: '#how-it-works'},
    ];

    const steps = [
        {
            icon: <Target  className="w-7 h-7" />,
            title: 'Define Your Goal',
            desc: 'Enter your dream career or skill you want to master',
            color: '#6366F1',
            glow: 'rgba(99,102,241,0.5)',
            pos: 'bottom', // below the line
        },
        {
            icon: <Brain   className="w-7 h-7" />,
            title: 'AI Assessment',
            desc: 'Our AI evaluates your current knowledge and experience',
            color: '#8B5CF6',
            glow: 'rgba(139,92,246,0.5)',
            pos: 'top',
        },
        {
            icon: <Network className="w-7 h-7" />,
            title: 'Gap Analysis',
            desc: 'Identify exactly what you need to learn to reach your goal',
            color: '#06B6D4',
            glow: 'rgba(6,182,212,0.5)',
            pos: 'bottom',
        },
        {
            icon: <Rocket  className="w-7 h-7" />,
            title: 'Your Roadmap',
            desc: 'Get a personalized learning path with resources and projects',
            color: '#A78BFA',
            glow: 'rgba(167,139,250,0.5)',
            pos: 'top',
        },
    ];

    const features = [
        { icon: <Brain          className="w-6 h-6" />, title: 'AI Skill Gap Analyzer',  desc: 'Deep analysis of your current skills vs. career requirements', accent: '#6366F1', tag: 'Core AI' },
        { icon: <LayoutDashboard className="w-6 h-6" />, title: 'Personalized Roadmap',   desc: 'Dynamic learning paths that adapt to your progress',           accent: '#8B5CF6', tag: 'Adaptive' },
        { icon: <MessageSquare  className="w-6 h-6" />, title: 'AI Mentor Chat',          desc: '24/7 AI tutor for explanations, hints, and motivation',        accent: '#06B6D4', tag: '24/7' },
        { icon: <BookOpen       className="w-6 h-6" />, title: 'Smart Resources',         desc: 'Curated learning materials matched to your level',             accent: '#10B981', tag: 'Curated' },
        { icon: <Cpu            className="w-6 h-6" />, title: 'Project-Based Learning',  desc: 'Hands-on projects that build real-world portfolio',            accent: '#F59E0B', tag: 'Hands-on' },
        { icon: <LineChart      className="w-6 h-6" />, title: 'Progress Dashboard',      desc: 'Visual tracking of your skill development journey',           accent: '#EC4899', tag: 'Insights' },
        { icon: <Trophy         className="w-6 h-6" />, title: 'Skill Assessments',       desc: 'Regular quizzes to validate your learning progress',          accent: '#A78BFA', tag: 'Validate' },
    ];

    const futureFeatures = [
        { date: 'Q2 2026', icon: <TrendingUp  className="w-5 h-5" />, title: 'AI Career Predictor',     desc: 'Predict your career trajectory based on current skills',    status: 'In Development', color: '#6366F1' },
        { date: 'Q3 2026', icon: <CheckCircle2 className="w-5 h-5" />, title: 'AI Project Evaluator',    desc: 'Get instant feedback on your portfolio projects',            status: 'Planning',        color: '#8B5CF6' },
        { date: 'Q4 2026', icon: <Users        className="w-5 h-5" />, title: 'Interview Simulator',     desc: 'Practice coding interviews with AI feedback',               status: 'Research',        color: '#06B6D4' },
        { date: 'Q1 2027', icon: <BookOpen     className="w-5 h-5" />, title: 'ATS Resume Builder',      desc: 'AI-optimized resumes that pass screening systems',          status: 'Upcoming',        color: '#10B981' },
        { date: 'Q2 2027', icon: <Rocket       className="w-5 h-5" />, title: 'Job Platform Integration',desc: 'Direct connections to opportunities matching your skills',   status: 'Future Scope',    color: '#F59E0B' },
    ];

    /* ── style tokens ───────────────────────── */
    const serif  = { fontFamily: '"DM Serif Display", serif', fontWeight: 400 };
    const sans   = { fontFamily: '"Inter", sans-serif' };
    const dimTxt = { color: 'rgba(255,255,255,0.45)', ...sans };

    /* ══════════════════════════════════════════
       RENDER
    ══════════════════════════════════════════ */
    return (
        <div className="min-h-screen text-white overflow-x-hidden selection:bg-indigo-500/30"
             style={{ background: '#07071C', fontFamily: '"Inter", sans-serif' }}>

            {/* ══ NAV ══════════════════════════════════ */}
            <motion.nav
                className="fixed top-0 w-full z-50 transition-all duration-300"
                style={scrolled ? { background: 'rgba(7,7,28,0.88)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.07)' } : {}}
                initial={{ y: -100 }} animate={{ y: 0 }} transition={{ duration: 0.6 }}
            >
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
                        <img src="/favicon.svg" alt="SkillPath AI" style={{ width: 36, height: 36 }} />
                        <span style={{ ...serif, fontSize: '1.4rem', letterSpacing: '-0.01em' }}>
                            SkillPath{' '}
                            <span style={{ background: 'linear-gradient(to right,#818CF8,#A78BFA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AI</span>
                        </span>
                    </div>

                    <div className="hidden md:flex items-center gap-8">
                        {navItems.map(item => (
                            <a key={item.name} href={item.href}
                               style={{ color: 'rgba(255,255,255,0.5)', ...sans, fontSize: '0.875rem', fontWeight: 500, transition: 'color 0.2s', textDecoration: 'none' }}
                               onMouseEnter={e => e.target.style.color = '#fff'}
                               onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.5)'}>
                                {item.name}
                            </a>
                        ))}
                    </div>

                    <div className="flex items-center gap-4">
                        <motion.button onClick={() => navigate('/login')}
                                className="relative text-sm font-medium px-4 py-2 cursor-pointer group rounded-full overflow-hidden"
                                style={{ color: 'rgba(255,255,255,0.6)', ...sans, background: 'transparent', border: '1px solid transparent' }}
                                whileHover={{ color: '#fff', backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                                whileTap={{ scale: 0.95 }}>
                            <span className="relative z-10 transition-colors duration-200">Login</span>
                        </motion.button>
                        <motion.button onClick={handleStart}
                                className="relative overflow-hidden text-sm font-semibold px-6 py-2 rounded-full cursor-pointer group"
                                style={{ ...sans, background: 'linear-gradient(135deg,#6366F1,#7C3AED)', boxShadow: '0 4px 15px rgba(99,102,241,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}
                                whileHover={{ scale: 1.05, boxShadow: '0 8px 25px rgba(124,58,237,0.5)' }}
                                whileTap={{ scale: 0.95 }}>
                            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <motion.div
                                className="absolute inset-0"
                                style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)', width: '100%', skewX: '-20deg' }}
                                animate={{ left: ['-150%', '150%'] }}
                                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                            />
                            <span className="relative z-10 text-white">Get Started</span>
                        </motion.button>
                    </div>
                </div>
            </motion.nav>

            {/* ══ HERO ═════════════════════════════════ */}
            <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-0 overflow-hidden">
                <FogBackground />
                <div className="absolute inset-0 z-10 pointer-events-none"
                     style={{ background: 'radial-gradient(ellipse 90% 70% at 50% 50%, transparent 35%, rgba(7,7,28,0.75) 100%)' }} />
                <div className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none h-48"
                     style={{ background: 'linear-gradient(to bottom, transparent, #07071C)' }} />

                <div className="relative z-20 max-w-3xl mx-auto px-6 text-center flex flex-col items-center gap-7">
                    <motion.div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border relative overflow-hidden"
                                style={{ background: 'rgba(99,102,241,0.1)', borderColor: 'rgba(129,140,248,0.25)', backdropFilter: 'blur(10px)' }}
                                initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                        <motion.div className="absolute inset-0"
                                    style={{ background: 'linear-gradient(90deg, transparent, rgba(129,140,248,0.3), transparent)', skewX: '-20deg' }}
                                    animate={{ left: ['-100%', '200%'] }}
                                    transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }} />
                        <Sparkles className="w-3.5 h-3.5 relative z-10" style={{ color: '#818CF8' }} />
                        <span className="relative z-10" style={{ ...sans, fontSize: '0.8rem', fontWeight: 500, color: 'rgba(255,255,255,0.65)' }}>
                            The Future of Personalized Learning
                        </span>
                    </motion.div>

                    <motion.h1 style={{ ...serif, fontSize: 'clamp(2.8rem,7vw,5rem)', lineHeight: 1.08, letterSpacing: '-0.015em', color: '#fff' }}
                               initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}>
                        Learn Only What You<br />
                        Need with{' '}
                        <motion.span 
                            style={{ 
                                backgroundSize: '200% auto',
                                backgroundImage: 'linear-gradient(45deg, #818CF8, #A78BFA, #6366F1, #818CF8)',
                                WebkitBackgroundClip: 'text', 
                                WebkitTextFillColor: 'transparent' 
                            }}
                            animate={{ backgroundPosition: ['0% center', '200% center'] }}
                            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}>
                            AI
                        </motion.span>
                    </motion.h1>

                    <motion.p style={{ ...sans, fontSize: '1.05rem', fontWeight: 300, color: 'rgba(255,255,255,0.48)', lineHeight: 1.7 }}
                              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                        Skip the noise. Learn exactly what you need to reach your goal.
                    </motion.p>

                    <motion.div className="flex flex-wrap items-center justify-center gap-4"
                                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}>
                        {/* Premium Primary Button */}
                        <motion.button onClick={handleStart}
                            className="relative flex items-center gap-2 px-9 py-4 rounded-full text-[15px] font-semibold text-white overflow-hidden group"
                            style={{ 
                                ...sans, 
                                background: 'linear-gradient(90deg, rgba(99,102,241,1) 0%, rgba(124,58,237,1) 100%)',
                                cursor: 'pointer',
                                border: '1px solid rgba(255,255,255,0.15)'
                            }}
                            initial={{ boxShadow: '0 8px 32px -8px rgba(124,58,237, 0.6)' }}
                            whileHover={{ scale: 1.03, boxShadow: '0 12px 40px -8px rgba(124,58,237, 0.8)' }}
                            whileTap={{ scale: 0.97 }}>
                            
                            {/* Inner ambient glow on hover */}
                            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            
                            {/* Fast shimmer effect on hover, continuous slow shimmer normally */}
                            <motion.div
                                className="absolute inset-0 group-hover:hidden"
                                style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)', width: '100%', skewX: '-20deg' }}
                                animate={{ left: ['-150%', '150%'] }}
                                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                            />
                            
                            <span className="relative z-10 tracking-wide">Get Started Free</span>
                            <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
                        </motion.button>

                        {/* Redesigned Ghost Button with Rotating Border Glow */}
                        <motion.a href="#how-it-works"
                            className="relative flex items-center gap-2 px-1 py-1 rounded-full text-[15px] font-medium text-white group overflow-hidden"
                            style={{ ...sans, textDecoration: 'none', cursor: 'pointer' }}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}>
                            
                            {/* Spinning Conic Gradient for Border Effect */}
                            <motion.div className="absolute inset-[-100%] z-0"
                                        style={{ background: 'conic-gradient(from 0deg, transparent 0 340deg, #A78BFA 360deg)' }}
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }} />
                            
                            {/* Dark background inside */}
                            <div className="relative z-10 px-8 py-3 rounded-full flex items-center gap-2 transition-colors duration-300 group-hover:bg-[#12122b]"
                                 style={{ background: '#07071C' }}>
                                <span>See How It Works</span>
                                {/* Secondary glow behind text */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-full"
                                     style={{ background: 'radial-gradient(ellipse at center, rgba(124,58,237,0.15) 0%, transparent 80%)' }} />
                            </div>
                        </motion.a>
                    </motion.div>

                    <motion.div className="flex items-center gap-4 text-sm"
                                style={{ color: 'rgba(255,255,255,0.35)', ...sans }}
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                        <div className="flex -space-x-2">
                            {[1,2,3,4].map(i => (
                                <div key={i} className="w-7 h-7 rounded-full border-2"
                                     style={{ background: `linear-gradient(135deg,hsl(${230+i*15},80%,62%),hsl(${260+i*10},70%,57%))`, borderColor: '#07071C' }} />
                            ))}
                        </div>
                        Trusted by <span style={{ color: '#fff', fontWeight: 600 }}>&nbsp;10,000+&nbsp;</span> learners
                    </motion.div>
                </div>

                {/* Glowing shelf with pulse animation */}
                <motion.div className="relative z-20 w-full mt-20 flex justify-center"
                            animate={{ opacity: [0.5, 1, 0.5], scale: [0.98, 1, 0.98] }}
                            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
                    <div style={{
                        width: '65%', height: '1.5px',
                        background: 'linear-gradient(to right, transparent, rgba(129,140,248,0.9), rgba(167,139,250,1), rgba(129,140,248,0.9), transparent)',
                        boxShadow: '0 0 60px 18px rgba(99,102,241,0.4), 0 0 120px 40px rgba(124,58,237,0.2)',
                    }} />
                </motion.div>
            </section>

            {/* ══ HOW IT WORKS — WAVE PATH ══════════════ */}
            <section id="how-it-works" className="py-20 px-6 relative" ref={howRef}>
                {/* subtle bg glow */}
                <div className="absolute inset-0 pointer-events-none"
                     style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(99,102,241,0.04) 0%, transparent 70%)' }} />

                <div className="max-w-7xl mx-auto">
                    <motion.div className="text-center mb-14"
                                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                        <span style={{ ...sans, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.18em', color: '#818CF8', textTransform: 'uppercase' }}>Process</span>
                        <h2 className="mt-3" style={{ ...serif, fontSize: 'clamp(2rem,4vw,3rem)', letterSpacing: '-0.01em' }}>How It Works</h2>
                        <p className="mt-4 text-lg" style={dimTxt}>Four steps to your personalized learning journey</p>
                    </motion.div>

                    {/* Wave container — overflow:visible so bottom labels aren't clipped */}
                    <div className="relative" style={{ height: '220px', overflow: 'visible' }}>
                        {/* Animated SVG wave path */}
                        <WavePath inView={howInView} />

                        {/* Step nodes — alternating top/bottom */}
                        {steps.map((step, i) => {
                            // X positions: ~10%, 33%, 60%, 90%
                            const xPcts = ['9%', '32%', '58%', '88%'];
                            // Y positions for circle center on the wave
                            // wave goes: bottom(160) → top(40) → bottom(160) → top(40)
                            const yOnWave = i % 2 === 0 ? 160 : 40; // in viewBox coords (200 total)
                            const pct = yOnWave / 200 * 100; // as % of container height
                            const isTop = step.pos === 'top';

                            return (
                                <motion.div
                                    key={i}
                                    className="absolute flex flex-col items-center"
                                    style={{
                                        left: xPcts[i],
                                        top: `${pct}%`,
                                        transform: 'translate(-50%, -50%)',
                                        zIndex: 10,
                                    }}
                                    initial={{ opacity: 0, scale: 0.5 }}
                                    animate={howInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
                                    transition={{ duration: 0.5, delay: 0.3 + i * 0.4, ease: 'backOut' }}
                                >
                                    {/* Label card — above or below the dot */}
                                    <div
                                        className={`absolute flex flex-col items-center text-center w-36`}
                                        style={isTop
                                            ? { bottom: 'calc(100% + 12px)', left: '50%', transform: 'translateX(-50%)' }
                                            : { top: 'calc(100% + 12px)',    left: '50%', transform: 'translateX(-50%)' }
                                        }
                                    >
                                        <span style={{ ...sans, fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.14em', color: step.color, textTransform: 'uppercase' }}>
                                            STEP 0{i + 1}
                                        </span>
                                        <span className="mt-0.5 font-semibold text-sm leading-tight text-white"
                                              style={sans}>{step.title}</span>
                                        <span className="mt-1 text-xs leading-snug hidden md:block"
                                              style={{ color: 'rgba(255,255,255,0.4)', ...sans }}>{step.desc}</span>
                                    </div>

                                    {/* Circle node */}
                                    <div
                                        className="w-16 h-16 rounded-full flex items-center justify-center relative"
                                        style={{
                                            background: `radial-gradient(circle at 35% 35%, ${step.color}dd, ${step.color}88)`,
                                            boxShadow: `0 0 0 4px rgba(7,7,28,1), 0 0 0 6px ${step.color}55, 0 0 30px 8px ${step.glow}`,
                                            border: `1.5px solid ${step.color}99`,
                                        }}
                                    >
                                        <div style={{ color: '#fff' }}>{step.icon}</div>

                                        {/* Pulse ring */}
                                        <motion.div
                                            className="absolute inset-0 rounded-full"
                                            style={{ border: `2px solid ${step.color}`, opacity: 0 }}
                                            animate={{ scale: [1, 1.6, 1.6], opacity: [0.6, 0, 0] }}
                                            transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.6 }}
                                        />
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ══ CORE FEATURES ════════════════════════ */}
            <section id="features" className="py-32 px-6 relative">
                {/* faint grid lines */}
                <div className="absolute inset-0 pointer-events-none opacity-20"
                     style={{ backgroundImage: 'linear-gradient(rgba(129,140,248,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(129,140,248,0.08) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />

                <div className="max-w-7xl mx-auto relative">
                    <motion.div className="text-center mb-24"
                                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                        <span style={{ ...sans, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.2em', color: '#818CF8', textTransform: 'uppercase' }}>Capabilities</span>
                        <h2 className="mt-4" style={{ ...serif, fontSize: 'clamp(2.2rem,5vw,3.5rem)', letterSpacing: '-0.02em' }}>Focused Learning, Accelerated.</h2>
                    </motion.div>

                    {/* Clean Minimal Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {features.slice(0, 6).map((f, i) => (
                            <motion.div 
                                key={f.title}
                                className="group relative p-8 rounded-[32px] transition-all duration-500"
                                style={{ 
                                    background: 'rgba(255,255,255,0.02)', 
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    textAlign: 'center'
                                }}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: i * 0.1 }}
                                whileHover={{ y: -8, backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(99,102,241,0.2)' }}
                            >
                                {/* Glowing dot background effect on hover */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                                     style={{ 
                                         background: `radial-gradient(circle at center, ${f.accent}10 0%, transparent 70%)`,
                                         borderRadius: '32px'
                                     }} />

                                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-8 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
                                     style={{ background: `${f.accent}10`, border: `1px solid ${f.accent}20` }}>
                                    <div style={{ color: f.accent }}>{f.icon}</div>
                                </div>

                                <h3 className="text-xl mb-3 font-medium" style={serif}>{f.title}</h3>
                                <p className="text-sm leading-relaxed opacity-40 group-hover:opacity-70 transition-opacity duration-300" style={sans}>
                                    {f.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══ FUTURE VISION — TIMELINE ═════════════ */}
            <FutureVisionSection futureFeatures={futureFeatures} serif={serif} sans={sans} dimTxt={dimTxt} />

        </div>
    );
};

/* ─────────────────────────────────────────────
   Animated vertical SVG timeline line
───────────────────────────────────────────── */
const TimelineSVG = ({ inView, totalHeight }) => (
    <svg
        className="absolute left-1/2 top-0 pointer-events-none"
        style={{ transform: 'translateX(-50%)', width: '4px', height: `${totalHeight}px`, overflow: 'visible', zIndex: 0 }}
        viewBox={`0 0 4 ${totalHeight}`}
        fill="none"
    >
        <defs>
            <linearGradient id="tlGrad" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
                <stop offset="0%"   stopColor="rgba(99,102,241,0)"   />
                <stop offset="20%"  stopColor="#818CF8" />
                <stop offset="80%"  stopColor="#A78BFA" />
                <stop offset="100%" stopColor="rgba(167,139,250,0)" />
            </linearGradient>
            <filter id="tlGlow">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
        </defs>
        {/* static faint track */}
        <line x1="2" y1="0" x2="2" y2={totalHeight} stroke="rgba(129,140,248,0.1)" strokeWidth="2" />
        {/* animated draw */}
        <motion.line
            x1="2" y1="0" x2="2" y2={totalHeight}
            stroke="url(#tlGrad)"
            strokeWidth="2"
            filter="url(#tlGlow)"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={inView ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.2 }}
        />
        {/* travelling spark */}
        {inView && (
            <motion.circle
                cx="2" cy="0" r="4"
                fill="#818CF8"
                filter="url(#tlGlow)"
                initial={{ cy: 0, opacity: 1 }}
                animate={{ cy: totalHeight, opacity: [1, 1, 0] }}
                transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.2 }}
            />
        )}
    </svg>
);

/* ─────────────────────────────────────────────
   Future Vision Section Component
───────────────────────────────────────────── */
const FutureVisionSection = ({ futureFeatures, serif, sans, dimTxt }) => {
    const sectionInViewRef = useRef(null);
    const inView           = useInView(sectionInViewRef, { once: true, margin: '-80px' });
    const listRef          = useRef(null);
    const [listH, setListH] = useState(800);

    // Measure actual rendered height of the flex list so the SVG line spans it exactly
    useEffect(() => {
        if (!listRef.current) return;
        const update = () => setListH(listRef.current.offsetHeight);
        update();
        const ro = new ResizeObserver(update);
        ro.observe(listRef.current);
        return () => ro.disconnect();
    }, []);

    return (
        <section className="py-32 px-6 relative overflow-hidden"
                 style={{ background: 'linear-gradient(to bottom, transparent, rgba(99,102,241,0.05), transparent)' }}>

            {/* ── Ambient floating orbs ── */}
            {[
                { w:400, h:400, top:'10%',  left:'5%',  color:'rgba(99,102,241,0.07)',  dur:18 },
                { w:320, h:320, top:'40%',  right:'8%', color:'rgba(167,139,250,0.07)', dur:22 },
                { w:280, h:280, top:'70%',  left:'15%', color:'rgba(6,182,212,0.05)',   dur:26 },
            ].map((orb, i) => (
                <motion.div key={i}
                    className="absolute rounded-full pointer-events-none"
                    style={{ width: orb.w, height: orb.h, top: orb.top, left: orb.left, right: orb.right,
                             background: `radial-gradient(circle, ${orb.color}, transparent 70%)`,
                             filter: 'blur(60px)' }}
                    animate={{ y: [0, -30, 0], x: [0, 20, 0], scale: [1, 1.08, 1] }}
                    transition={{ duration: orb.dur, repeat: Infinity, ease: 'easeInOut', delay: i * 4 }}
                />
            ))}

            <div className="max-w-4xl mx-auto relative">
                <motion.div className="text-center mb-20"
                            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                    <motion.span
                        style={{ fontFamily: '"Inter",sans-serif', fontSize: '0.75rem', fontWeight: 700,
                                 letterSpacing: '0.18em', color: '#A78BFA', textTransform: 'uppercase' }}
                        initial={{ opacity: 0, letterSpacing: '0.3em' }}
                        whileInView={{ opacity: 1, letterSpacing: '0.18em' }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}>
                        Roadmap
                    </motion.span>
                    <h2 className="mt-3" style={{ ...serif, fontSize: 'clamp(2rem,4vw,3rem)', letterSpacing: '-0.01em' }}>Future Vision</h2>
                    <p className="mt-4 text-lg" style={dimTxt}>Expanding your AI-powered career toolkit</p>
                </motion.div>

                {/* Timeline */}
                <div className="relative" ref={sectionInViewRef}>
                    <TimelineSVG inView={inView} totalHeight={listH} />

                    <div className="flex flex-col gap-10" ref={listRef}>
                        {futureFeatures.map((f, i) => {
                            const isLeft = i % 2 === 0;
                            return (
                                <motion.div
                                    key={i}
                                    className={`flex items-center gap-6 ${isLeft ? 'flex-row' : 'flex-row-reverse'}`}
                                    initial={{ opacity: 0, x: isLeft ? -60 : 60, y: 20 }}
                                    animate={inView ? { opacity: 1, x: 0, y: 0 } : {}}
                                    transition={{ duration: 0.65, delay: 0.3 + i * 0.18, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    {/* ── Card ── */}
                                    <motion.div
                                        className="flex-1 group relative rounded-2xl overflow-hidden cursor-default"
                                        style={{ maxWidth: '44%' }}
                                        whileHover={{ y: -4, scale: 1.02 }}
                                        transition={{ duration: 0.25 }}
                                    >
                                        {/* base bg */}
                                        <div className="absolute inset-0 rounded-2xl"
                                             style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }} />

                                        {/* hover colour wash */}
                                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400 rounded-2xl"
                                             style={{ background: `linear-gradient(135deg, ${f.color}20 0%, transparent 65%)`,
                                                      border: `1px solid ${f.color}35`, boxShadow: `0 0 40px 0px ${f.color}20` }} />

                                        {/* shimmer sweep on hover */}
                                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none overflow-hidden rounded-2xl"
                                             style={{ transition: 'opacity 0.3s' }}>
                                            <motion.div
                                                className="absolute inset-0"
                                                style={{
                                                    background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.06) 50%, transparent 60%)',
                                                    backgroundSize: '200% 100%',
                                                }}
                                                animate={{ backgroundPosition: ['-100% 0', '200% 0'] }}
                                                transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }}
                                            />
                                        </div>

                                        {/* content */}
                                        <div className="relative p-6">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-2.5">
                                                    <motion.div
                                                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                                                        style={{ background: `${f.color}18`, border: `1px solid ${f.color}30` }}
                                                        whileHover={{ rotate: [0, -8, 8, 0], scale: 1.1 }}
                                                        transition={{ duration: 0.4 }}>
                                                        <div style={{ color: f.color }}>{f.icon}</div>
                                                    </motion.div>
                                                    <span style={{ fontFamily: '"Inter",sans-serif', fontSize: '0.7rem', fontWeight: 700, color: f.color, letterSpacing: '0.08em' }}>{f.date}</span>
                                                </div>
                                                <motion.span
                                                    className="text-xs font-semibold px-2 py-0.5 rounded-full"
                                                    style={{ background: `${f.color}12`, color: f.color, border: `1px solid ${f.color}22`,
                                                             fontFamily: '"Inter",sans-serif' }}
                                                    animate={{ boxShadow: [`0 0 0px ${f.color}00`, `0 0 8px ${f.color}55`, `0 0 0px ${f.color}00`] }}
                                                    transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.5 }}>
                                                    {f.status}
                                                </motion.span>
                                            </div>
                                            <h3 className="text-base mb-1.5" style={serif}>{f.title}</h3>
                                            <p className="text-sm leading-relaxed" style={dimTxt}>{f.desc}</p>
                                        </div>
                                    </motion.div>

                                    {/* ── Center node ── */}
                                    <div className="flex-shrink-0 relative z-10 flex items-center justify-center" style={{ width: 28, height: 28 }}>
                                        {/* outer pulse rings */}
                                        {[1, 2].map(ring => (
                                            <motion.div key={ring}
                                                className="absolute rounded-full"
                                                style={{ border: `1.5px solid ${f.color}`, width: 28, height: 28 }}
                                                animate={{ scale: [1, 1.8 + ring * 0.4], opacity: [0.5, 0] }}
                                                transition={{ duration: 2, repeat: Infinity, delay: ring * 0.6 + i * 0.3, ease: 'easeOut' }}
                                            />
                                        ))}
                                        {/* dot */}
                                        <motion.div
                                            className="w-4 h-4 rounded-full"
                                            style={{ background: f.color, boxShadow: `0 0 0 2.5px rgba(7,7,28,1), 0 0 0 4px ${f.color}55, 0 0 16px 3px ${f.color}55` }}
                                            initial={{ scale: 0 }}
                                            animate={inView ? { scale: 1 } : { scale: 0 }}
                                            transition={{ duration: 0.45, delay: 0.3 + i * 0.18, ease: 'backOut' }}
                                        />
                                    </div>

                                    {/* Spacer */}
                                    <div className="flex-1" style={{ maxWidth: '44%' }} />
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Landing;