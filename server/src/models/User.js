import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
    // ── Core Auth ──────────────────────────────────────────────────────
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    // ── SkillPath Learning Data ────────────────────────────────────────
    learningInterests: [{ type: String }],
    enrolledCourses: [{
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
        progress: { type: Number, default: 0 },
        enrolledAt: { type: Date, default: Date.now }
    }],
    xp: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    lastLogin: { type: Date, default: Date.now },
    badges: [{
        name: String,
        icon: String,
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
        earnedAt: { type: Date, default: Date.now }
    }],

    // ── Extended Profile (Edit Page) ───────────────────────────────────
    profile: {
        firstName:  { type: String, default: '' },
        lastName:   { type: String, default: '' },
        bio:        { type: String, default: '' },
        country:    { type: String, default: 'India' },
        avatarUrl:  { type: String, default: '' },
        college:    { type: String, default: '' },
        degree:     { type: String, default: '' },
        branch:     { type: String, default: '' },
        gradYear:   { type: String, default: '' },
        about:      { type: String, default: '' },   // rich-text HTML
        education: [{
            institution: String,
            degree:      String,
            branch:      String,
            startYear:   String,
            endYear:     String,
        }],
        achievements: [{ type: String }],
        experience: [{
            role:        String,
            company:     String,
            startDate:   String,
            endDate:     String,
            current:     { type: Boolean, default: false },
            description: String,
        }],
        socials: {
            linkedin:  { type: String, default: '' },
            twitter:   { type: String, default: '' },
            website:   { type: String, default: '' },
            youtube:   { type: String, default: '' },
        },
    },

    // ── Platform Profile URLs ──────────────────────────────────────────
    platforms: {
        github:       { type: String, default: '' },
        leetcode:     { type: String, default: '' },
        codeforces:   { type: String, default: '' },
        // stored but not auto-fetched (no public API)
        codestudio:   { type: String, default: '' },
        geeksforgeeks:{ type: String, default: '' },
        interviewbit: { type: String, default: '' },
        codechef:     { type: String, default: '' },
        hackerrank:   { type: String, default: '' },
        atcoder:      { type: String, default: '' },
    },

    // ── Visibility ────────────────────────────────────────────────────
    visibility: { type: String, enum: ['public', 'private'], default: 'public' },

    // ── Cached Platform Stats (filled on sync) ─────────────────────────
    cachedStats: {
        lastSynced: { type: Date, default: null },
        leetcode: {
            totalSolved:  { type: Number, default: 0 },
            easySolved:   { type: Number, default: 0 },
            mediumSolved: { type: Number, default: 0 },
            hardSolved:   { type: Number, default: 0 },
            ranking:      { type: Number, default: 0 },
            contestRating:{ type: Number, default: 0 },
            contestsAttended: { type: Number, default: 0 },
            submissionCalendar: { type: String, default: '{}' }, // JSON string
            topicStats: [{ tag: String, count: Number }],
            totalActiveDays: { type: Number, default: 0 },
        },
        github: {
            publicRepos:  { type: Number, default: 0 },
            followers:    { type: Number, default: 0 },
            following:    { type: Number, default: 0 },
            totalStars:   { type: Number, default: 0 },
            contributions:{ type: Number, default: 0 },
            avatarUrl:    { type: String, default: '' },
            bio:          { type: String, default: '' },
        },
        codeforces: {
            rating:       { type: Number, default: 0 },
            maxRating:    { type: Number, default: 0 },
            rank:         { type: String, default: '' },
            maxRank:      { type: String, default: '' },
            contestsAttended: { type: Number, default: 0 },
            problemsSolved:{ type: Number, default: 0 },
        },
    },
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, 10);
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
