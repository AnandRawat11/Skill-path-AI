import User from '../models/User.js';
import Course from '../models/Course.js';
import bcrypt from 'bcryptjs';

// ── Helper: extract username from a platform profile URL ──────────────────────
export const extractUsername = (url) => {
    if (!url) return null;
    try {
        const u = new URL(url);
        const parts = u.pathname.split('/').filter(Boolean);
        // LeetCode: /u/username or /username
        if (u.hostname.includes('leetcode')) {
            return parts[0] === 'u' ? parts[1] : parts[0];
        }
        // Codeforces: /profile/handle
        if (u.hostname.includes('codeforces')) {
            return parts[parts.length - 1];
        }
        // GitHub: /username
        return parts[0] || null;
    } catch {
        return null;
    }
};

// ── GET /api/users/profile ────────────────────────────────────────────────────
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Streak logic
        const now = new Date();
        const lastLoginDate = new Date(user.lastLogin || user.createdAt || Date.now());
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const lastLoginDay = new Date(lastLoginDate.getFullYear(), lastLoginDate.getMonth(), lastLoginDate.getDate());
        const diffDays = Math.round((today - lastLoginDay) / (1000 * 60 * 60 * 24));

        let streakUpdated = false;
        if (diffDays === 1) { user.streak = (user.streak || 0) + 1; user.lastLogin = now; streakUpdated = true; }
        else if (diffDays > 1) { user.streak = 1; user.lastLogin = now; streakUpdated = true; }
        else if (!user.streak) { user.streak = 1; user.lastLogin = now; streakUpdated = true; }
        if (streakUpdated) await user.save();

        // Course stats
        console.log(`Fetching stats for user: ${req.user._id}`);
        const courses = await Course.find({ userId: req.user._id, isEnrolled: true });
        console.log(`Found ${courses.length} enrolled courses for stat calculation`);

        const totalCourses = courses.length;
        const completedCourses = courses.filter(c => c.structure.every(m => m.status === 'completed')).length;
        let totalHours = 0;
        courses.forEach(c => c.structure.forEach(m => {
            if (m.status === 'completed') totalHours += parseInt(m.estimatedTime) || 0;
        }));

        res.json({
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                xp: user.xp,
                streak: user.streak,
                badges: user.badges || [],
                profile: user.profile || {},
                platforms: user.platforms || {},
                visibility: user.visibility || 'public',
                cachedStats: user.cachedStats || {},
            },
            stats: { totalCourses, completedCourses, totalHours, xp: user.xp || 0, streak: user.streak || 0 }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── PUT /api/users/profile ─────────────────────────────────────────────────────
export const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const { name, email, profile, platforms, visibility } = req.body;

        if (name) user.name = name;
        if (email) user.email = email;

        if (profile) {
            user.profile = { ...user.profile.toObject?.() || {}, ...profile };
        }
        if (platforms) {
            user.platforms = { ...user.platforms.toObject?.() || {}, ...platforms };
        }
        if (visibility) {
            user.visibility = visibility;
        }

        const updated = await user.save();

        res.json({
            _id: updated._id,
            name: updated.name,
            email: updated.email,
            profile: updated.profile,
            platforms: updated.platforms,
            visibility: updated.visibility,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ── PUT /api/users/password ────────────────────────────────────────────────────
export const updatePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const isMatch = await user.comparePassword(oldPassword);
        if (!isMatch) return res.status(400).json({ message: 'Old password is incorrect' });

        user.password = newPassword; // pre-save hook will hash it
        await user.save();
        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
