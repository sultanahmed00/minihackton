/**
 * AI-like features: keyword categorization, tags, urgency, summaries, rewrite hints
 */

const CATEGORY_KEYWORDS = {
  Development: [
    "code",
    "javascript",
    "python",
    "react",
    "bug",
    "api",
    "git",
    "deploy",
    "frontend",
    "backend",
    "database",
    "sql",
    "html",
    "css",
  ],
  Career: ["resume", "interview", "job", "internship", "linkedin", "salary", "career"],
  Design: ["figma", "ui", "ux", "design", "prototype", "wireframe"],
  Academic: ["exam", "homework", "assignment", "course", "study", "thesis", "math"],
  Wellness: ["stress", "burnout", "mental", "health", "balance"],
};

const URGENCY_WORDS = {
  urgent: ["urgent", "asap", "emergency", "today", "now", "deadline tonight", "blocked"],
  medium: ["soon", "this week", "deadline", "help"],
  low: [],
};

export function suggestCategory(text) {
  const t = (text || "").toLowerCase();
  let best = "General";
  let score = 0;
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    let s = 0;
    for (const w of words) {
      if (t.includes(w)) s += 2;
    }
    if (s > score) {
      score = s;
      best = cat;
    }
  }
  return best;
}

export function suggestTags(text, max = 8) {
  const t = (text || "").toLowerCase();
  const pool = new Set();
  const common = [
    "javascript",
    "python",
    "react",
    "nodejs",
    "css",
    "html",
    "career",
    "resume",
    "learning",
    "debugging",
    "api",
    "database",
    "design",
    "figma",
    "math",
    "writing",
  ];
  for (const w of common) {
    if (t.includes(w)) pool.add(w);
  }
  const words = t.split(/\W+/).filter((w) => w.length > 3);
  for (const w of words) {
    if (w.length < 20) pool.add(w.slice(0, 24));
  }
  return [...pool].slice(0, max);
}

export function detectUrgency(text) {
  const t = (text || "").toLowerCase();
  for (const w of URGENCY_WORDS.urgent) {
    if (t.includes(w)) return "urgent";
  }
  for (const w of URGENCY_WORDS.medium) {
    if (t.includes(w)) return "medium";
  }
  return "low";
}

export function summarizeRequest(title, description) {
  const body = (description || "").trim();
  const first = body.split(/(?<=[.!?])\s+/)[0] || body;
  const snippet = first.length > 220 ? first.slice(0, 217) + "…" : first;
  return (title ? title + " — " : "") + (snippet || "No description yet.");
}

export function rewriteSuggestions(description) {
  const tips = [];
  if (!description || description.length < 40) {
    tips.push("Add more context: what you tried, your goal, and any errors.");
  }
  if (!/\?/.test(description)) {
    tips.push("End with a clear question so helpers know how to assist.");
  }
  if (description && !/[.!?]/.test(description.trim().slice(-1))) {
    tips.push("Use full sentences and proper punctuation for readability.");
  }
  return tips;
}

export function trendInsights(requests) {
  const cats = {};
  for (const r of requests) {
    const c = r.category || "General";
    cats[c] = (cats[c] || 0) + 1;
  }
  const top = Object.entries(cats).sort((a, b) => b[1] - a[1])[0];
  const open = requests.filter((r) => r.status === "open").length;
  return {
    topCategory: top ? top[0] : "—",
    openRequests: open,
    total: requests.length,
  };
}

export function suggestSkillsToOffer(interests, skills) {
  const base = ["Communication", "Code review", "Debugging", "Documentation"];
  const extra = [...(interests || []), ...(skills || [])].slice(0, 3);
  return [...new Set([...extra.map(String), ...base])].slice(0, 6);
}

export function suggestAreasNeedingHelp(skills) {
  const areas = ["Career advice", "System design basics", "Open source contribution"];
  if (!(skills || []).some((s) => /react|vue|angular/i.test(s))) {
    areas.push("Frontend frameworks");
  }
  return areas;
}
