"use client";
import { useEffect, useState } from "react";
import { githubSnapshot, identity, type GitHubRepoItem } from "@/content";

const CACHE_KEY = "mz-gh-repos-v2";
const CACHE_TTL_MS = 1000 * 60 * 30;

interface CachedPayload {
  fetchedAt: number;
  items: GitHubRepoItem[];
}

export default function GitHubFeed() {
  const [repos, setRepos] = useState<GitHubRepoItem[]>(githubSnapshot);
  const [sourceNote, setSourceNote] = useState<"baseline" | "cached" | "live">("baseline");

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!active) return;
      try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CachedPayload;
          if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS && Array.isArray(parsed.items) && parsed.items.length > 0) {
            const verified = new Map(githubSnapshot.map(repo => [repo.name, repo]));
            const items = parsed.items.flatMap(item => {
              const baseline = verified.get(item?.name);
              return baseline && typeof item.updatedAt === "string"
                ? [{ ...baseline, updatedAt: item.updatedAt.slice(0, 10) }] : [];
            });
            if (!items.length) throw new Error("Invalid repository cache");
            setRepos(items);
            setSourceNote("cached");
            return;
          }
        }
      } catch {
        // ignore storage errors
      }

      fetch("https://api.github.com/users/MauryaKandula/repos?per_page=100&sort=updated", {
        signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer",
        headers: { Accept: "application/vnd.github+json" },
      })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
        .then((data: Array<{ name: string; language: string | null; description: string | null; html_url: string; homepage: string | null; updated_at: string; fork: boolean }>) => {
          if (!active || !Array.isArray(data) || data.length === 0) return;
          const baselineMap = new Map(githubSnapshot.map((r) => [r.name, r]));
          const cleaned: GitHubRepoItem[] = data
            .filter((r) => !r.fork && baselineMap.has(r.name))
            .slice(0, 12)
            .map((r) => {
              const base = baselineMap.get(r.name);
              return {
                name: r.name,
                language: r.language || base?.language || "Docs / Assets",
                description: r.description || base?.description || "Public repository on GitHub.",
                htmlUrl: base?.htmlUrl || r.html_url,
                homepage: base?.homepage,
                releaseTag: base?.releaseTag,
                updatedAt: r.updated_at.slice(0, 10),
              };
            });
          if (!cleaned.length) return;
          setRepos(cleaned);
          setSourceNote("live");
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), items: cleaned }));
          } catch {
            // ignore
          }
        })
        .catch(() => {
          // Keep verified baseline snapshot silently on network/rate-limit error
        });
    }, { rootMargin: "400px" });
    const section = document.getElementById("github");
    if (section) observer.observe(section);

    return () => {
      observer.disconnect();
      controller.abort();
      active = false;
    };
  }, []);

  return (
    <div className="gh-wrap">
      <div className="gh-head-row">
        <p className="gh-source mono">
          Public repositories ·{" "}
          {sourceNote === "live"
            ? "Synced with GitHub API"
            : sourceNote === "cached"
              ? "Session-cached GitHub API"
              : "Verified repository snapshot"}
        </p>
        <a className="gh-profile-link mono" href={identity.github} target="_blank" rel="noreferrer">
          github.com/MauryaKandula ↗
        </a>
      </div>

      <div className="gh-grid">
        {repos.slice(0, 9).map((r) => (
          <a key={r.name} href={r.htmlUrl} target="_blank" rel="noreferrer" className="gh-card" data-cursor="Repo">
            <div className="gh-card-top">
              <strong>{r.name}</strong>
              <span className="mono">{r.language}</span>
            </div>
            <p>{r.description}</p>
            <div className="gh-card-meta mono">
              <span>Updated {r.updatedAt}</span>
              {r.releaseTag && <span className="gh-pill">Release {r.releaseTag}</span>}
              {r.homepage && !r.releaseTag && <span className="gh-pill">Live / Home</span>}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
