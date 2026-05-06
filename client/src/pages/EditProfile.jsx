import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
    ArrowLeft, CheckCircle2, Trash2, ExternalLink, Github,
    AlertCircle, ChevronRight, User, Settings, Eye, Link, Shield,
    Camera, X, Edit3, Lock, Globe, BookOpen, Award, Briefcase,
    Code2, Bold, Italic, Underline, AlignLeft, List, Quote,
    Minus, Plus, Star, ChevronDown, Loader2
} from 'lucide-react';
import Layout from '../components/Layout';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';
const authHeader = () => {
    const info = JSON.parse(localStorage.getItem('userInfo') || '{}');
    return { Authorization: `Bearer ${info.token}` };
};

// ─── Shared Styled Input ──────────────────────────────────────────────────────
const StyledInput = ({ label, required, ...props }) => (
    <div className="flex flex-col gap-1.5">
        {label && (
            <label className="text-sm font-semibold text-gray-300">
                {label} {required && <span className="text-red-400">*</span>}
            </label>
        )}
        <input
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-blue-500/60 focus:bg-blue-500/5 transition-all"
            {...props}
        />
    </div>
);

const StyledSelect = ({ label, required, children, ...props }) => (
    <div className="flex flex-col gap-1.5">
        {label && (
            <label className="text-sm font-semibold text-gray-300">
                {label} {required && <span className="text-red-400">*</span>}
            </label>
        )}
        <div className="relative">
            <select
                className="w-full appearance-none bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500/60 focus:bg-blue-500/5 transition-all pr-10"
                {...props}
            >
                {children}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
        </div>
    </div>
);

const StyledTextarea = ({ label, required, ...props }) => (
    <div className="flex flex-col gap-1.5">
        {label && (
            <label className="text-sm font-semibold text-gray-300">
                {label} {required && <span className="text-red-400">*</span>}
            </label>
        )}
        <textarea
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-blue-500/60 focus:bg-blue-500/5 transition-all resize-none"
            {...props}
        />
    </div>
);

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const SidebarSection = ({ label, active, icon: Icon, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all duration-200 ${
            active
                ? 'bg-blue-500/15 text-blue-400 border border-blue-500/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
        }`}
    >
        {Icon && <Icon className="w-4 h-4 shrink-0" />}
        {label}
        {active && <ChevronRight className="w-3.5 h-3.5 ml-auto" />}
    </button>
);

// ─── Platform Row ─────────────────────────────────────────────────────────────
const PlatformRow = ({ platform, value, onChange, verified, onVerify, onDelete }) => {
    const [focused, setFocused] = useState(false);
    return (
        <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex items-center gap-4 py-4 border-b border-white/5 last:border-0 group"
        >
            <div className="flex items-center gap-3 w-44 shrink-0">
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                    {platform.icon ? (
                        <img src={platform.icon} alt={platform.name} className="w-5 h-5 object-contain" />
                    ) : (
                        <Github className="w-5 h-5 text-gray-300" />
                    )}
                </div>
                <span className="text-sm font-semibold text-gray-200 whitespace-nowrap">{platform.name}</span>
            </div>
            <div className={`flex-1 relative rounded-xl border transition-all duration-200 ${focused ? 'border-blue-500/60 bg-blue-500/5' : 'border-white/10 bg-white/5'}`}>
                <input
                    type="url"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder={platform.placeholder}
                    className="w-full bg-transparent px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none rounded-xl"
                />
            </div>
            <div className="flex items-center gap-2 shrink-0">
                {verified ? (
                    <div className="flex items-center gap-1.5 text-green-400 text-xs font-bold bg-green-500/10 border border-green-500/25 px-3 py-1.5 rounded-lg">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </div>
                ) : value ? (
                    <button onClick={onVerify} className="text-xs font-bold bg-blue-500/15 text-blue-400 border border-blue-500/25 px-3 py-1.5 rounded-lg hover:bg-blue-500/25 transition-colors">Verify</button>
                ) : (
                    <div className="flex items-center gap-1.5 text-gray-600 text-xs px-3 py-1.5 rounded-lg bg-white/3 border border-white/5">
                        <AlertCircle className="w-3.5 h-3.5" /> Not set
                    </div>
                )}
                {value && (
                    <a href={value} target="_blank" rel="noopener noreferrer"
                        className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                )}
                <button onClick={onDelete}
                    className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
            </div>
        </motion.div>
    );
};

// ─── Platform Config ──────────────────────────────────────────────────────────
const PLATFORMS = {
    development: [
        { id: 'github', name: 'GitHub', icon: null, placeholder: 'https://github.com/your-username' },
    ],
    problemSolving: [
        { id: 'leetcode', name: 'LeetCode', icon: 'https://upload.wikimedia.org/wikipedia/commons/1/19/LeetCode_logo_black.png', placeholder: 'https://leetcode.com/u/your-username' },
        { id: 'codestudio', name: 'CodeStudio', icon: 'https://files.codingninjas.in/new-cn-logo-1669026894.svg', placeholder: 'https://www.naukri.com/code360/profile/your-username' },
        { id: 'geeksforgeeks', name: 'GeeksforGeeks', icon: 'https://upload.wikimedia.org/wikipedia/commons/4/43/GeeksforGeeks.svg', placeholder: 'https://www.geeksforgeeks.org/user/your-username/' },
        { id: 'interviewbit', name: 'InterviewBit', icon: 'https://www.interviewbit.com/favicon.ico', placeholder: 'https://www.interviewbit.com/profile/your-username' },
        { id: 'codechef', name: 'CodeChef', icon: 'https://www.codechef.com/favicon.ico', placeholder: 'https://www.codechef.com/users/your-username' },
        { id: 'codeforces', name: 'Codeforces', icon: 'https://codeforces.org/s/0/favicon.ico', placeholder: 'https://codeforces.com/profile/your-username' },
        { id: 'hackerrank', name: 'HackerRank', icon: 'https://upload.wikimedia.org/wikipedia/commons/4/40/HackerRank_Icon-1000px.png', placeholder: 'https://www.hackerrank.com/profile/your-username' },
        { id: 'atcoder', name: 'AtCoder', icon: 'https://img.atcoder.jp/assets/favicon.png', placeholder: 'https://atcoder.jp/users/your-username' },
    ],
};

// ═══════════════════════════════════════════════════════
// SECTION: BASIC INFO
// ═══════════════════════════════════════════════════════
const BasicInfoSection = ({ onSave, initialData, userEmail }) => {
    const [form, setForm] = useState({
        firstName: '', lastName: '', email: userEmail || '',
        bio: '', country: 'India', college: '',
        degree: 'Bachelor of Technology', branch: 'Computer Science',
        gradYear: '2026',
    });
    const [avatarPreview, setAvatarPreview] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (initialData) {
            setForm(prev => ({
                ...prev,
                firstName: initialData.firstName || '',
                lastName:  initialData.lastName  || '',
                email:     userEmail             || '',
                bio:       initialData.bio       || '',
                country:   initialData.country   || 'India',
                college:   initialData.college   || '',
                degree:    initialData.degree    || 'Bachelor of Technology',
                branch:    initialData.branch    || 'Computer Science',
                gradYear:  initialData.gradYear  || '2026',
            }));
            if (initialData.avatarUrl) setAvatarPreview(initialData.avatarUrl);
        }
    }, [initialData, userEmail]);

    const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { alert('Image must be under 2MB'); return; }
        const reader = new FileReader();
        reader.onload = (ev) => setAvatarPreview(ev.target.result);
        reader.readAsDataURL(file);
    };

    const handleRemoveAvatar = () => {
        setAvatarPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSave = () => onSave({ profile: {
        firstName: form.firstName, lastName: form.lastName,
        bio: form.bio, country: form.country,
        college: form.college, degree: form.degree,
        branch: form.branch, gradYear: form.gradYear,
        avatarUrl: avatarPreview || '',
    }, name: `${form.firstName} ${form.lastName}`.trim() });

    return (
        <motion.div key="basic" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Basic Info</h2>
                <p className="text-sm text-gray-400 mt-1">You can manage your details here.</p>
            </div>

            {/* Basic Details Card */}
            <div className="glass-card p-6 space-y-5">
                <h3 className="text-base font-bold border-b border-white/5 pb-4">Basic Details</h3>

                {/* Avatar + Name Row */}
                <div className="flex items-start gap-6">
                    {/* Avatar */}
                    <div className="relative shrink-0 group">
                        {/* Hidden file input */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleAvatarChange}
                        />
                        <div className="w-24 h-24 rounded-full overflow-hidden bg-gradient-to-br from-blue-600 to-purple-600 border-2 border-white/10">
                            <img
                                src={avatarPreview || `https://api.dicebear.com/7.x/notionists/svg?seed=${form.firstName || 'user'}`}
                                alt="avatar" className="w-full h-full object-cover"
                            />
                        </div>
                        {/* Upload overlay on hover */}
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                            <Camera className="w-6 h-6 text-white" />
                        </div>
                        {/* Action buttons */}
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-1.5">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                title="Upload photo"
                                className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center shadow-lg hover:bg-blue-400 transition-colors"
                            >
                                <Camera className="w-3.5 h-3.5 text-white" />
                            </button>
                            {avatarPreview && (
                                <button
                                    type="button"
                                    onClick={handleRemoveAvatar}
                                    title="Remove photo"
                                    className="w-7 h-7 bg-red-500 rounded-full flex items-center justify-center shadow-lg hover:bg-red-400 transition-colors"
                                >
                                    <X className="w-3.5 h-3.5 text-white" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Codolio ID + Names */}
                    <div className="flex-1 space-y-4">
                        <div className="flex items-center gap-3 text-sm text-gray-400">
                            <span className="font-semibold">Codolio Id:</span>
                            <span className="text-white font-bold">AnandRawat1</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <StyledInput label="First Name" required value={form.firstName} onChange={set('firstName')} placeholder="First Name" />
                            <StyledInput label="Last Name" value={form.lastName} onChange={set('lastName')} placeholder="Last Name" />
                        </div>
                    </div>
                </div>

                {/* Email */}
                <StyledInput label="Email" type="email" value={form.email} onChange={set('email')} placeholder="Email" />

                {/* Bio */}
                <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between">
                        <label className="text-sm font-semibold text-gray-300">Bio (Max 200 Characters)</label>
                        <span className={`text-xs font-medium ${form.bio.length > 180 ? 'text-red-400' : 'text-gray-500'}`}>{form.bio.length}/200</span>
                    </div>
                    <textarea
                        maxLength={200}
                        rows={3}
                        value={form.bio}
                        onChange={set('bio')}
                        placeholder="Tell us about yourself..."
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-blue-500/60 focus:bg-blue-500/5 transition-all resize-none"
                    />
                </div>

                {/* Country */}
                <StyledSelect label="Country" required value={form.country} onChange={set('country')}>
                    <option value="India">India</option>
                    <option value="USA">United States</option>
                    <option value="UK">United Kingdom</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                    <option value="Germany">Germany</option>
                    <option value="Other">Other</option>
                </StyledSelect>
            </div>

            {/* Educational Details Card */}
            <div className="glass-card p-6 space-y-5">
                <h3 className="text-base font-bold border-b border-white/5 pb-4">Educational Details</h3>

                <StyledInput label="School / College / University" required value={form.college} onChange={set('college')} placeholder="Your institution name" />

                <StyledSelect label="Degree" required value={form.degree} onChange={set('degree')}>
                    <option>Bachelor of Technology</option>
                    <option>Bachelor of Science</option>
                    <option>Bachelor of Arts</option>
                    <option>Master of Technology</option>
                    <option>Master of Science</option>
                    <option>PhD</option>
                    <option>Diploma</option>
                    <option>Other</option>
                </StyledSelect>

                <StyledSelect label="Branch" required value={form.branch} onChange={set('branch')}>
                    <option>Computer Science</option>
                    <option>Information Technology</option>
                    <option>Electronics and Communication</option>
                    <option>Electrical Engineering</option>
                    <option>Mechanical Engineering</option>
                    <option>Civil Engineering</option>
                    <option>Other</option>
                </StyledSelect>

                <StyledSelect label="Year of Graduation" required value={form.gradYear} onChange={set('gradYear')}>
                    {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map(y => (
                        <option key={y}>{y}</option>
                    ))}
                </StyledSelect>
            </div>

            {/* Save Row */}
            <div className="flex justify-end gap-3 pt-2">
                <button onClick={handleSave} className="btn-primary px-6 py-2.5 text-sm">Save Changes</button>
            </div>
        </motion.div>
    );
};

// ═══════════════════════════════════════════════════════
// SECTION: PROFILE DETAILS
// ═══════════════════════════════════════════════════════
const RichToolbar = ({ onFormat }) => {
    const tools = [
        { icon: Bold, cmd: 'bold', title: 'Bold' },
        { icon: Italic, cmd: 'italic', title: 'Italic' },
        { icon: Underline, cmd: 'underline', title: 'Underline' },
        { sep: true },
        { icon: AlignLeft, cmd: 'justifyLeft', title: 'Align Left' },
        { icon: List, cmd: 'insertUnorderedList', title: 'Bullet List' },
        { icon: Quote, cmd: 'formatBlock', arg: 'blockquote', title: 'Quote' },
        { sep: true },
        { icon: Code2, cmd: 'formatBlock', arg: 'pre', title: 'Code Block' },
        { icon: Minus, cmd: 'insertHorizontalRule', title: 'Horizontal Rule' },
    ];
    return (
        <div className="flex items-center gap-1 p-2 border-b border-white/10 flex-wrap">
            {tools.map((t, i) =>
                t.sep ? (
                    <div key={i} className="w-px h-5 bg-white/10 mx-1" />
                ) : (
                    <button
                        key={i}
                        title={t.title}
                        onMouseDown={(e) => { e.preventDefault(); onFormat(t.cmd, t.arg); }}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    >
                        <t.icon className="w-3.5 h-3.5" />
                    </button>
                )
            )}
        </div>
    );
};

const ProfileDetailsSection = ({ onSave }) => {
    const [subTab, setSubTab] = useState('about');
    const [writeMode, setWriteMode] = useState(true);
    const editorRef = useRef(null);

    const subTabs = [
        { id: 'about', label: 'About Me', icon: User },
        { id: 'education', label: 'Education', icon: BookOpen },
        { id: 'achievements', label: 'Achievements', icon: Award },
        { id: 'experience', label: 'Work Experience', icon: Briefcase },
        { id: 'socials', label: 'Socials', icon: Globe },
    ];

    const [educationEntries, setEducationEntries] = useState([
        { id: 1, institution: 'GLA University', degree: 'Bachelor of Technology', branch: 'Computer Science (AI & DS)', startYear: '2022', endYear: '2026' },
    ]);
    const [achievements, setAchievements] = useState(['']);
    const [experience, setExperience] = useState([
        { id: 1, role: '', company: '', startDate: '', endDate: '', current: false, description: '' },
    ]);
    const [socials, setSocials] = useState({ linkedin: '', twitter: '', website: '', youtube: '' });

    const execFormat = (cmd, arg) => {
        document.execCommand(cmd, false, arg || null);
        if (editorRef.current) editorRef.current.focus();
    };

    return (
        <motion.div key="details" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Profile Details</h2>
                <p className="text-sm text-gray-400 mt-1">Enrich your public profile with detailed information.</p>
            </div>

            {/* Sub-tab Bar */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide border-b border-white/10 pb-px">
                {subTabs.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setSubTab(t.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-all -mb-px ${
                            subTab === t.id
                                ? 'border-orange-500 text-orange-400'
                                : 'border-transparent text-gray-500 hover:text-white'
                        }`}
                    >
                        <t.icon className="w-3.5 h-3.5" />
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ── About Me ── */}
            {subTab === 'about' && (
                <div className="glass-card overflow-hidden">
                    <div className="p-5 border-b border-white/5 flex justify-between items-start">
                        <div>
                            <h3 className="text-base font-bold mb-1">About</h3>
                            <p className="text-xs text-gray-400">Add a brief introduction about yourself to showcase your personality and interests.</p>
                        </div>
                        <button onClick={onSave} className="btn-primary px-4 py-2 text-sm shrink-0">Update Changes</button>
                    </div>
                    {/* Write / Preview Tabs */}
                    <div className="flex items-center gap-4 pl-5 pt-3 border-b border-white/10">
                        <button onClick={() => setWriteMode(true)}
                            className={`text-sm pb-2 font-semibold border-b-2 transition-all ${writeMode ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-500 hover:text-white'}`}>
                            Write
                        </button>
                        <button onClick={() => setWriteMode(false)}
                            className={`text-sm pb-2 font-semibold border-b-2 transition-all ${!writeMode ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-500 hover:text-white'}`}>
                            Preview
                        </button>
                    </div>
                    {writeMode ? (
                        <>
                            <RichToolbar onFormat={execFormat} />
                            <div
                                ref={editorRef}
                                contentEditable
                                suppressContentEditableWarning
                                className="min-h-[280px] p-5 text-sm text-gray-200 outline-none focus:bg-white/2 transition-all"
                                data-placeholder="Start writing about yourself..."
                                style={{ lineHeight: '1.7' }}
                            />
                        </>
                    ) : (
                        <div className="min-h-[280px] p-5">
                            <div
                                className="text-sm text-gray-400 italic"
                                dangerouslySetInnerHTML={{ __html: editorRef.current?.innerHTML || '<span>Nothing to preview yet.</span>' }}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* ── Education ── */}
            {subTab === 'education' && (
                <div className="space-y-4">
                    {educationEntries.map((edu, idx) => (
                        <div key={edu.id} className="glass-card p-6 space-y-4 relative">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-sm text-gray-300 uppercase tracking-wide">Entry {idx + 1}</h3>
                                {educationEntries.length > 1 && (
                                    <button onClick={() => setEducationEntries(p => p.filter(e => e.id !== edu.id))}
                                        className="text-red-400 hover:text-red-300 p-1 rounded-lg hover:bg-red-500/10 transition-colors">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            <StyledInput label="Institution" required value={edu.institution}
                                onChange={e => setEducationEntries(p => p.map(x => x.id === edu.id ? { ...x, institution: e.target.value } : x))}
                                placeholder="School / College / University" />
                            <div className="grid grid-cols-2 gap-4">
                                <StyledInput label="Degree" value={edu.degree}
                                    onChange={e => setEducationEntries(p => p.map(x => x.id === edu.id ? { ...x, degree: e.target.value } : x))}
                                    placeholder="e.g. Bachelor of Technology" />
                                <StyledInput label="Branch / Field" value={edu.branch}
                                    onChange={e => setEducationEntries(p => p.map(x => x.id === edu.id ? { ...x, branch: e.target.value } : x))}
                                    placeholder="e.g. Computer Science" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <StyledInput label="Start Year" type="number" value={edu.startYear}
                                    onChange={e => setEducationEntries(p => p.map(x => x.id === edu.id ? { ...x, startYear: e.target.value } : x))}
                                    placeholder="2022" />
                                <StyledInput label="End Year" type="number" value={edu.endYear}
                                    onChange={e => setEducationEntries(p => p.map(x => x.id === edu.id ? { ...x, endYear: e.target.value } : x))}
                                    placeholder="2026" />
                            </div>
                        </div>
                    ))}
                    <button
                        onClick={() => setEducationEntries(p => [...p, { id: Date.now(), institution: '', degree: '', branch: '', startYear: '', endYear: '' }])}
                        className="w-full py-3 glass-card border-dashed border-blue-500/20 text-blue-400 text-sm font-bold flex justify-center items-center gap-2 hover:bg-blue-500/10 transition-colors">
                        <Plus className="w-4 h-4" /> Add Education Entry
                    </button>
                    <div className="flex justify-end">
                        <button onClick={onSave} className="btn-primary px-6 py-2.5 text-sm">Save Changes</button>
                    </div>
                </div>
            )}

            {/* ── Achievements ── */}
            {subTab === 'achievements' && (
                <div className="space-y-4">
                    <div className="glass-card p-6 space-y-4">
                        <h3 className="text-base font-bold border-b border-white/5 pb-4">Achievements & Awards</h3>
                        {achievements.map((ach, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <Star className="w-4 h-4 text-yellow-400 shrink-0" />
                                <input
                                    value={ach}
                                    onChange={e => setAchievements(p => p.map((a, i) => i === idx ? e.target.value : a))}
                                    placeholder={`Achievement ${idx + 1} (e.g., LeetCode 500+ problems solved)`}
                                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-blue-500/60 focus:bg-blue-500/5 transition-all"
                                />
                                {achievements.length > 1 && (
                                    <button onClick={() => setAchievements(p => p.filter((_, i) => i !== idx))}
                                        className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                        ))}
                        <button onClick={() => setAchievements(p => [...p, ''])}
                            className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                            <Plus className="w-4 h-4" /> Add Achievement
                        </button>
                    </div>
                    <div className="flex justify-end">
                        <button onClick={onSave} className="btn-primary px-6 py-2.5 text-sm">Save Changes</button>
                    </div>
                </div>
            )}

            {/* ── Work Experience ── */}
            {subTab === 'experience' && (
                <div className="space-y-4">
                    {experience.map((exp, idx) => (
                        <div key={exp.id} className="glass-card p-6 space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-sm text-gray-300 uppercase tracking-wide">Experience {idx + 1}</h3>
                                {experience.length > 1 && (
                                    <button onClick={() => setExperience(p => p.filter(e => e.id !== exp.id))}
                                        className="p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <StyledInput label="Job Title / Role" required value={exp.role}
                                    onChange={e => setExperience(p => p.map(x => x.id === exp.id ? { ...x, role: e.target.value } : x))}
                                    placeholder="e.g. Software Intern" />
                                <StyledInput label="Company" required value={exp.company}
                                    onChange={e => setExperience(p => p.map(x => x.id === exp.id ? { ...x, company: e.target.value } : x))}
                                    placeholder="e.g. Google" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <StyledInput label="Start Date" type="month" value={exp.startDate}
                                    onChange={e => setExperience(p => p.map(x => x.id === exp.id ? { ...x, startDate: e.target.value } : x))} />
                                <StyledInput label="End Date" type="month" value={exp.endDate}
                                    disabled={exp.current}
                                    onChange={e => setExperience(p => p.map(x => x.id === exp.id ? { ...x, endDate: e.target.value } : x))} />
                            </div>
                            <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
                                <input type="checkbox" checked={exp.current}
                                    onChange={e => setExperience(p => p.map(x => x.id === exp.id ? { ...x, current: e.target.checked } : x))}
                                    className="w-4 h-4 rounded accent-blue-500" />
                                Currently working here
                            </label>
                            <StyledTextarea label="Description" rows={3} value={exp.description}
                                onChange={e => setExperience(p => p.map(x => x.id === exp.id ? { ...x, description: e.target.value } : x))}
                                placeholder="Briefly describe your responsibilities..." />
                        </div>
                    ))}
                    <button onClick={() => setExperience(p => [...p, { id: Date.now(), role: '', company: '', startDate: '', endDate: '', current: false, description: '' }])}
                        className="w-full py-3 glass-card border-dashed border-blue-500/20 text-blue-400 text-sm font-bold flex justify-center items-center gap-2 hover:bg-blue-500/10 transition-colors">
                        <Plus className="w-4 h-4" /> Add Experience
                    </button>
                    <div className="flex justify-end">
                        <button onClick={onSave} className="btn-primary px-6 py-2.5 text-sm">Save Changes</button>
                    </div>
                </div>
            )}

            {/* ── Socials ── */}
            {subTab === 'socials' && (
                <div className="glass-card p-6 space-y-5">
                    <h3 className="text-base font-bold border-b border-white/5 pb-4">Social Links</h3>
                    {[
                        { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/your-profile' },
                        { key: 'twitter', label: 'Twitter (X)', placeholder: 'https://twitter.com/your-handle' },
                        { key: 'website', label: 'Portfolio / Website', placeholder: 'https://your-portfolio.com' },
                        { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@your-channel' },
                    ].map(s => (
                        <StyledInput key={s.key} label={s.label} type="url" value={socials[s.key]}
                            onChange={e => setSocials(p => ({ ...p, [s.key]: e.target.value }))}
                            placeholder={s.placeholder} />
                    ))}
                    <div className="flex justify-end pt-2">
                        <button onClick={onSave} className="btn-primary px-6 py-2.5 text-sm">Save Changes</button>
                    </div>
                </div>
            )}
        </motion.div>
    );
};

// ═══════════════════════════════════════════════════════
// SECTION: VISIBILITY
// ═══════════════════════════════════════════════════════
const VisibilitySection = ({ onSave }) => {
    const [visibility, setVisibility] = useState('public');

    const options = [
        {
            id: 'public',
            label: 'Public',
            description: 'Your profile and stats are visible to everyone. Other users can see your problem-solving streaks, topic analysis, and rankings.',
            icon: Globe,
            color: 'blue',
        },
        {
            id: 'private',
            label: 'Private',
            description: 'Your profile is hidden from other users. Only you can see your stats, progress, and platform data.',
            icon: Lock,
            color: 'purple',
        },
    ];

    return (
        <motion.div key="visibility" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Visibility</h2>
                <p className="text-sm text-gray-400 mt-1">You can manage your stats visibility here.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {options.map(opt => {
                    const active = visibility === opt.id;
                    const colors = {
                        blue: { border: 'border-blue-500/40', bg: 'bg-blue-500/10', icon: 'text-blue-400', ring: 'ring-2 ring-blue-500/30' },
                        purple: { border: 'border-purple-500/40', bg: 'bg-purple-500/10', icon: 'text-purple-400', ring: 'ring-2 ring-purple-500/30' },
                    }[opt.color];

                    return (
                        <button
                            key={opt.id}
                            onClick={() => setVisibility(opt.id)}
                            className={`glass-card p-6 text-left flex flex-col gap-4 transition-all duration-200 ${
                                active ? `${colors.border} ${colors.bg} ${colors.ring}` : 'border-white/5 hover:border-white/15'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${active ? colors.bg : 'bg-white/5'} border ${active ? colors.border : 'border-white/10'} transition-all`}>
                                    <opt.icon className={`w-5 h-5 ${active ? colors.icon : 'text-gray-500'}`} />
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                                    active ? `${colors.border} ${colors.bg}` : 'border-white/20'
                                }`}>
                                    {active && <div className={`w-2.5 h-2.5 rounded-full ${opt.color === 'blue' ? 'bg-blue-400' : 'bg-purple-400'}`}></div>}
                                </div>
                            </div>
                            <div>
                                <h3 className={`text-base font-bold mb-1.5 ${active ? (opt.color === 'blue' ? 'text-blue-400' : 'text-purple-400') : 'text-white'}`}>
                                    {opt.label}
                                </h3>
                                <p className="text-xs text-gray-400 leading-relaxed">{opt.description}</p>
                            </div>
                        </button>
                    );
                })}
            </div>

            <div className="flex justify-end">
                <button onClick={onSave} className="btn-primary px-6 py-2.5 text-sm">Save Visibility</button>
            </div>
        </motion.div>
    );
};

// ═══════════════════════════════════════════════════════
// SECTION: ACCOUNTS
// ═══════════════════════════════════════════════════════
const AccountsSection = ({ onSave }) => {
    const [passwords, setPasswords] = useState({ old: '', newPass: '', confirm: '' });
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const setPass = k => e => setPasswords(p => ({ ...p, [k]: e.target.value }));

    const [editId, setEditId] = useState(false);
    const [newId, setNewId] = useState('AnandRawat1');

    return (
        <motion.div key="accounts" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Accounts</h2>
                <p className="text-sm text-gray-400 mt-1">You can manage your accounts here.</p>
            </div>

            {/* Account Information */}
            <div className="glass-card p-6 space-y-5">
                <h3 className="text-base font-bold border-b border-white/5 pb-4">Account Information</h3>

                {/* Codolio ID */}
                <div>
                    <label className="text-sm font-semibold text-gray-300 block mb-2">Codolio Id:</label>
                    <div className="flex items-center gap-3">
                        {editId ? (
                            <>
                                <input
                                    value={newId}
                                    onChange={e => setNewId(e.target.value)}
                                    className="flex-1 bg-white/5 border border-blue-500/40 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500/60 transition-all"
                                />
                                <button onClick={() => setEditId(false)}
                                    className="btn-primary px-4 py-2 text-sm">Save</button>
                                <button onClick={() => setEditId(false)}
                                    className="px-4 py-2 rounded-xl border border-white/10 text-gray-400 hover:text-white text-sm transition-all">Cancel</button>
                            </>
                        ) : (
                            <>
                                <span className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white font-medium">{newId}</span>
                                <button onClick={() => setEditId(true)}
                                    className="flex items-center gap-2 text-sm font-bold text-blue-400 bg-blue-500/15 border border-blue-500/25 px-4 py-2 rounded-xl hover:bg-blue-500/25 transition-colors">
                                    <Edit3 className="w-3.5 h-3.5" /> Edit
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Email (read-only) */}
                <div>
                    <label className="text-sm font-semibold text-gray-300 block mb-2">Email:</label>
                    <div className="flex items-center gap-3">
                        <span className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-gray-300">
                            anandrawat20052005@gmail.com
                        </span>
                        <div className="flex items-center gap-1.5 text-green-400 text-xs font-bold bg-green-500/10 border border-green-500/25 px-3 py-2 rounded-xl shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                        </div>
                    </div>
                </div>
            </div>

            {/* Update Password */}
            <div className="glass-card p-6 space-y-5">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                    <Lock className="w-4 h-4 text-gray-400" />
                    <h3 className="text-base font-bold">Update Password</h3>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-300">Original Password:</label>
                    <input
                        type="password"
                        value={passwords.old}
                        onChange={setPass('old')}
                        placeholder="Old Password"
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-blue-500/60 focus:bg-blue-500/5 transition-all"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-300">New Password:</label>
                    <input
                        type="password"
                        value={passwords.newPass}
                        onChange={setPass('newPass')}
                        placeholder="New Password"
                        className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-blue-500/60 focus:bg-blue-500/5 transition-all"
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-300">Confirm Password:</label>
                    <input
                        type="password"
                        value={passwords.confirm}
                        onChange={setPass('confirm')}
                        placeholder="Confirm Password"
                        className={`bg-white/5 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none transition-all ${
                            passwords.confirm && passwords.newPass !== passwords.confirm
                                ? 'border-red-500/60 focus:border-red-500/80 bg-red-500/5'
                                : 'border-white/10 focus:border-blue-500/60 focus:bg-blue-500/5'
                        }`}
                    />
                    {passwords.confirm && passwords.newPass !== passwords.confirm && (
                        <p className="text-xs text-red-400 mt-1">Passwords do not match</p>
                    )}
                </div>

                <div className="flex justify-end pt-1">
                    <button
                        onClick={onSave}
                        disabled={!passwords.old || !passwords.newPass || passwords.newPass !== passwords.confirm}
                        className="btn-primary px-6 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100"
                    >
                        Save
                    </button>
                </div>
            </div>

            {/* Delete Account */}
            <div className="glass-card p-6 border border-red-500/15 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-red-500/5 rounded-full blur-2xl pointer-events-none"></div>
                <h3 className="text-base font-bold text-red-400 border-b border-red-500/15 pb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Delete Account
                </h3>
                <p className="text-sm text-gray-400 my-4">
                    Once you delete your account, there is no going back. Please be certain.
                </p>

                {!showDeleteConfirm ? (
                    <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="px-5 py-2.5 bg-red-500/15 text-red-400 border border-red-500/30 rounded-xl text-sm font-bold hover:bg-red-500/25 transition-all"
                    >
                        Delete Account
                    </button>
                ) : (
                    <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-4 space-y-3">
                        <p className="text-sm font-bold text-red-300">⚠️ Are you absolutely sure?</p>
                        <p className="text-xs text-gray-400">This action is permanent. All your data, courses, and progress will be deleted.</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => alert('Account deletion requires backend integration.')}
                                className="px-4 py-2 bg-red-500 text-white rounded-xl text-sm font-bold hover:bg-red-400 transition-colors"
                            >
                                Yes, Delete My Account
                            </button>
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="px-4 py-2 border border-white/10 text-gray-400 hover:text-white rounded-xl text-sm font-semibold transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

// ═══════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════
const EditProfile = () => {
    const navigate = useNavigate();
    const [activeSection, setActiveSection] = useState('basic');
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [userData, setUserData] = useState(null);

    // Platform state
    const initialUrls = {};
    [...PLATFORMS.development, ...PLATFORMS.problemSolving].forEach(p => { initialUrls[p.id] = ''; });
    const [urls, setUrls] = useState(initialUrls);
    const [verified, setVerified] = useState({});

    // Load profile data on mount
    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await axios.get(`${API_BASE}/users/profile`, { headers: authHeader() });
                setUserData(data.user);
                // Pre-fill platform URLs from DB
                if (data.user?.platforms) {
                    setUrls(prev => ({ ...prev, ...data.user.platforms }));
                }
            } catch (e) {
                console.error('Failed to load profile:', e);
            }
        };
        load();
    }, []);

    // Generic API save — accepts a partial payload
    const handleSave = async (payload = {}) => {
        setSaving(true);
        try {
            await axios.put(`${API_BASE}/users/profile`, payload, { headers: authHeader() });
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (e) {
            console.error('Save failed:', e);
            alert('Failed to save. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    // Platform-specific save
    const handlePlatformSave = () => handleSave({ platforms: urls });


    const sidebarSections = [
        { id: 'basic', label: 'Basic Info', icon: User },
        { id: 'details', label: 'Profile Details', icon: Settings },
        { id: 'platform', label: 'Platform', icon: Link },
        { id: 'visibility', label: 'Visibility', icon: Eye },
        { id: 'accounts', label: 'Accounts', icon: Shield },
    ];

    return (
        <Layout>
            <div className="max-w-[1200px] mx-auto pb-10">
                {/* Page Header */}
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => navigate('/profile')}
                        className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-xl font-medium"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Profile
                    </button>
                    <div className="h-5 w-px bg-white/10"></div>
                    <h1 className="text-lg font-bold text-white">Edit Profile</h1>
                </div>

                <div className="flex gap-6">
                    {/* ── Left Sidebar ── */}
                    <div className="w-56 shrink-0">
                        <div className="glass-card p-3 sticky top-6 space-y-1">
                            {sidebarSections.map(s => (
                                <SidebarSection
                                    key={s.id}
                                    label={s.label}
                                    icon={s.icon}
                                    active={activeSection === s.id}
                                    onClick={() => setActiveSection(s.id)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* ── Main Content ── */}
                    <div className="flex-1 min-w-0">
                        <AnimatePresence mode="wait">
                            {activeSection === 'basic' && <BasicInfoSection key="basic" onSave={handleSave} initialData={userData?.profile} userEmail={userData?.email} />}
                            {activeSection === 'details' && <ProfileDetailsSection key="details" onSave={handleSave} initialData={userData?.profile} />}
                            {activeSection === 'visibility' && <VisibilitySection key="visibility" onSave={(vis) => handleSave({ visibility: vis })} initialVisibility={userData?.visibility} />}
                            {activeSection === 'accounts' && <AccountsSection key="accounts" onSave={handleSave} userData={userData} />}

                            {activeSection === 'platform' && (
                                <motion.div key="platform" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="space-y-6">
                                    <div>
                                        <h2 className="text-2xl font-bold tracking-tight">Platforms</h2>
                                        <p className="text-sm text-gray-400 mt-1">You can update and verify your platform details here</p>
                                    </div>
                                    <div className="glass-card p-6">
                                        <div className="flex items-center gap-3 mb-2 pb-4 border-b border-white/5">
                                            <Github className="w-4 h-4 text-gray-400" />
                                            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Development</h3>
                                        </div>
                                        {PLATFORMS.development.map(p => (
                                            <PlatformRow key={p.id} platform={p} value={urls[p.id]}
                                                onChange={v => setUrls(prev => ({ ...prev, [p.id]: v }))}
                                                verified={!!verified[p.id]}
                                                onVerify={() => setVerified(prev => ({ ...prev, [p.id]: true }))}
                                                onDelete={() => { setUrls(prev => ({ ...prev, [p.id]: '' })); setVerified(prev => ({ ...prev, [p.id]: false })); }} />
                                        ))}
                                    </div>
                                    <div className="glass-card p-6">
                                        <div className="flex items-center gap-3 mb-2 pb-4 border-b border-white/5">
                                            <span className="text-gray-400 font-black text-xs w-4 h-4 flex items-center justify-center">#</span>
                                            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Problem Solving</h3>
                                        </div>
                                        {PLATFORMS.problemSolving.map(p => (
                                            <PlatformRow key={p.id} platform={p} value={urls[p.id]}
                                                onChange={v => setUrls(prev => ({ ...prev, [p.id]: v }))}
                                                verified={!!verified[p.id]}
                                                onVerify={() => setVerified(prev => ({ ...prev, [p.id]: true }))}
                                                onDelete={() => { setUrls(prev => ({ ...prev, [p.id]: '' })); setVerified(prev => ({ ...prev, [p.id]: false })); }} />
                                        ))}
                                    </div>
                                    <div className="flex justify-end gap-3 pt-2">
                                        <button onClick={() => navigate('/profile')}
                                            className="px-5 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 text-sm font-semibold transition-all">
                                            Cancel
                                        </button>
                                        <button onClick={handlePlatformSave} disabled={saving} className="btn-primary px-6 py-2.5 text-sm flex items-center gap-2 disabled:opacity-60">
                                            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Save Changes'}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Success Toast */}
            <AnimatePresence>
                {saved && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
                        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 bg-green-500/10 border border-green-500/30 text-green-400 text-sm font-bold px-5 py-3 rounded-2xl shadow-2xl backdrop-blur-md"
                    >
                        <CheckCircle2 className="w-4 h-4" />
                        Changes saved successfully!
                    </motion.div>
                )}
            </AnimatePresence>
        </Layout>
    );
};

export default EditProfile;
