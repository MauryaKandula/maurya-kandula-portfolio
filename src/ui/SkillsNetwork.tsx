"use client";
import { useMemo, useState } from "react";
import { xeroOS } from "@/data/projects";
import Link from "next/link";
import { SKILL_CATEGORIES, skillNetwork, type SkillCategory } from "@/data/skills";

export default function SkillsNetwork() {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategory | "All">("All");
  const [selectedId, setSelectedId] = useState<string>("typescript");

  const visibleNodes = useMemo(
    () => (selectedCategory === "All" ? skillNetwork : skillNetwork.filter((n) => n.category === selectedCategory)),
    [selectedCategory],
  );

  const activeNode = useMemo(
    () => visibleNodes.find((n) => n.id === selectedId) ?? visibleNodes[0] ?? skillNetwork[0],
    [visibleNodes, selectedId],
  );

  const relatedSet = useMemo(() => new Set(activeNode?.related ?? []), [activeNode]);

  return (
    <div className="sknet-wrap">
      <div className="sknet-cats" role="group" aria-label="Filter technical skills by domain">
        <button
          type="button"
          className={`filter-pill ${selectedCategory === "All" ? "is-on" : ""}`}
          aria-pressed={selectedCategory === "All"}
          onClick={() => setSelectedCategory("All")}
        >
          All ({skillNetwork.length})
        </button>
        {SKILL_CATEGORIES.map((cat) => {
          const count = skillNetwork.filter((n) => n.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${selectedCategory === cat ? "is-on" : ""}`}
              aria-pressed={selectedCategory === cat}
              onClick={() => {
                setSelectedCategory(cat);
                const first = skillNetwork.find((n) => n.category === cat);
                if (first) setSelectedId(first.id);
              }}
            >
              <span>{cat}</span>
              <span className="mono">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="sknet-layout">
        <div className="sknet-nodes" role="group" aria-label="Interactive technology nodes">
          {visibleNodes.map((node) => {
            const isSelected = activeNode?.id === node.id;
            const isRelated = relatedSet.has(node.id);
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={isSelected}
                className={`sknet-node ${isSelected ? "is-selected" : ""} ${isRelated ? "is-related" : ""} ${node.maturity === "learning" ? "is-learning" : ""}`}
                onClick={() => setSelectedId(node.id)}
                data-cursor="Inspect"
              >
                <span className="sknet-node-name">{node.name}</span>
                <span className="mono sknet-node-meta">
                  {node.maturity === "learning" ? "Learning" : `${node.projects.length} project${node.projects.length === 1 ? "" : "s"}`}
                </span>
              </button>
            );
          })}
        </div>

        {activeNode && (
          <aside className="sknet-inspector" aria-live="polite">
            <div className="exhibit-meta">
              <span className={`status-pill ${activeNode.maturity === "learning" ? "status-learning" : ""}`}>
                {activeNode.maturity === "learning" ? "Currently Learning" : "Demonstrated in Shipped Projects"}
              </span>
              <span className="mono muted-tag">{activeNode.category}</span>
            </div>
            <h3>{activeNode.name}</h3>
            {xeroOS.stack.includes(activeNode.name) && <Link className="btn" href="/#xero-os">Planned for XERO OS ↗</Link>}
            <p className="sknet-how">{activeNode.howUsed}</p>

            <div className="sknet-proof-block">
              <span className="mono sknet-label">Verified Project Usage</span>
              <div className="sknet-proof-links">
                {activeNode.projects.map((p) => (
                  <Link key={p.name} href={p.href} className="sknet-proj-pill" data-cursor="Open">
                    {p.name} →
                  </Link>
                ))}
              </div>
            </div>

            {activeNode.related.length > 0 && (
              <div className="sknet-proof-block">
                <span className="mono sknet-label">Connected Technologies</span>
                <div className="pv-chips">
                  {activeNode.related.map((rid) => {
                    const target = skillNetwork.find((n) => n.id === rid);
                    if (!target) return null;
                    return (
                      <button
                        key={rid}
                        type="button"
                        onClick={() => {
                          setSelectedCategory("All");
                          setSelectedId(rid);
                        }}
                      >
                        {target.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
