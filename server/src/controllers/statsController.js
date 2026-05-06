import axios from 'axios';
import User from '../models/User.js';
import { extractUsername } from './userController.js';

// ── LeetCode GraphQL Query ───────────────────────────────────────────────────
const LEETCODE_GRAPHQL = 'https://leetcode.com/graphql';

const LEETCODE_QUERY = `
query getUserStats($username: String!) {
  matchedUser(username: $username) {
    username
    submitStats {
      acSubmissionNum {
        difficulty
        count
        submissions
      }
    }
    userCalendar {
      submissionCalendar
      totalActiveDays
      streak
    }
    profile {
      ranking
    }
    tagProblemCounts {
      advanced { tagName problemsSolved }
      intermediate { tagName problemsSolved }
      fundamental { tagName problemsSolved }
    }
  }
  userContestRanking(username: $username) {
    attendedContestsCount
    rating
    globalRanking
  }
}`;

// ── Fetch LeetCode stats ───────────────────────────────────────────────────────
const fetchLeetCode = async (username) => {
    const { data } = await axios.post(
        LEETCODE_GRAPHQL,
        { query: LEETCODE_QUERY, variables: { username } },
        {
            headers: {
                'Content-Type': 'application/json',
                'Referer': 'https://leetcode.com',
                'User-Agent': 'Mozilla/5.0',
            },
            timeout: 10000,
        }
    );

    const mu = data?.data?.matchedUser;
    if (!mu) throw new Error(`LeetCode user '${username}' not found`);

    const acStats = mu.submitStats?.acSubmissionNum || [];
    const easy   = acStats.find(s => s.difficulty === 'Easy')?.count   || 0;
    const medium = acStats.find(s => s.difficulty === 'Medium')?.count || 0;
    const hard   = acStats.find(s => s.difficulty === 'Hard')?.count   || 0;
    const total  = acStats.find(s => s.difficulty === 'All')?.count    || easy + medium + hard;

    // Build topic stats from all three categories
    const allTopics = [
        ...(mu.tagProblemCounts?.fundamental || []),
        ...(mu.tagProblemCounts?.intermediate || []),
        ...(mu.tagProblemCounts?.advanced || []),
    ]
        .filter(t => t.problemsSolved > 0)
        .sort((a, b) => b.problemsSolved - a.problemsSolved)
        .slice(0, 15)
        .map(t => ({ tag: t.tagName, count: t.problemsSolved }));

    const contest = data?.data?.userContestRanking;

    return {
        totalSolved:         total,
        easySolved:          easy,
        mediumSolved:        medium,
        hardSolved:          hard,
        ranking:             mu.profile?.ranking || 0,
        contestRating:       Math.round(contest?.rating || 0),
        contestsAttended:    contest?.attendedContestsCount || 0,
        submissionCalendar:  mu.userCalendar?.submissionCalendar || '{}',
        totalActiveDays:     mu.userCalendar?.totalActiveDays || 0,
        topicStats:          allTopics,
    };
};

// ── Fetch GitHub stats ─────────────────────────────────────────────────────────
const fetchGitHub = async (username) => {
    const headers = { 'User-Agent': 'SkillPathAI-App' };
    if (process.env.GITHUB_TOKEN) headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;

    const [userRes, reposRes] = await Promise.all([
        axios.get(`https://api.github.com/users/${username}`, { headers, timeout: 8000 }),
        axios.get(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, { headers, timeout: 8000 }),
    ]);

    const u = userRes.data;
    const repos = reposRes.data || [];
    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

    return {
        publicRepos:   u.public_repos || 0,
        followers:     u.followers || 0,
        following:     u.following || 0,
        totalStars,
        contributions: 0, // GitHub Events API is rate-limited without auth
        avatarUrl:     u.avatar_url || '',
        bio:           u.bio || '',
    };
};

// ── Fetch Codeforces stats ─────────────────────────────────────────────────────
const fetchCodeforces = async (handle) => {
    const [userRes, ratingRes] = await Promise.all([
        axios.get(`https://codeforces.com/api/user.info?handles=${handle}`, { timeout: 8000 }),
        axios.get(`https://codeforces.com/api/user.rating?handle=${handle}`, { timeout: 8000 }),
    ]);

    if (userRes.data.status !== 'OK') throw new Error(`Codeforces handle '${handle}' not found`);
    const u = userRes.data.result[0];
    const contests = ratingRes.data.result || [];

    return {
        rating:            u.rating || 0,
        maxRating:         u.maxRating || 0,
        rank:              u.rank || '',
        maxRank:           u.maxRank || '',
        contestsAttended:  contests.length,
        problemsSolved:    0, // requires submission scrape — not available via API freely
    };
};

// ── POST /api/users/sync-stats ──────────────────────────────────────────────────
export const syncStats = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const platforms = user.platforms || {};
        const results   = { errors: [] };

        // LeetCode
        const lcUsername = extractUsername(platforms.leetcode);
        if (lcUsername) {
            try {
                user.cachedStats.leetcode = await fetchLeetCode(lcUsername);
            } catch (e) {
                results.errors.push(`LeetCode: ${e.message}`);
            }
        }

        // GitHub
        const ghUsername = extractUsername(platforms.github);
        if (ghUsername) {
            try {
                user.cachedStats.github = await fetchGitHub(ghUsername);
            } catch (e) {
                results.errors.push(`GitHub: ${e.message}`);
            }
        }

        // Codeforces
        const cfHandle = extractUsername(platforms.codeforces);
        if (cfHandle) {
            try {
                user.cachedStats.codeforces = await fetchCodeforces(cfHandle);
            } catch (e) {
                results.errors.push(`Codeforces: ${e.message}`);
            }
        }

        user.cachedStats.lastSynced = new Date();
        await user.save();

        res.json({
            success:    true,
            lastSynced: user.cachedStats.lastSynced,
            cachedStats: user.cachedStats,
            errors:     results.errors,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
