"use client";

import { useEffect, useMemo, useState } from "react";
import { Reorder, motion } from "framer-motion";
import { GripVertical, RotateCcw } from "lucide-react";
import {
  skillCategories as categoryMetaList,
  type SkillCategoryId,
} from "@/data/portfolio";
import type { LiveSkill } from "@/lib/portfolio-types";
import { SectionHeading } from "./SectionHeading";
import { CategoryIcon, TechIcon } from "./TechIcon";

type FilterValue = "all" | SkillCategoryId;

export function Skills({ skills }: { skills: LiveSkill[] }) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const defaultOrder = useMemo<SkillCategoryId[]>(() => {
    return categoryMetaList
      .filter((meta) => skills.some((s) => s.category === meta.id))
      .map((meta) => meta.id);
  }, [skills]);

  const [cardOrder, setCardOrder] = useState<SkillCategoryId[]>(defaultOrder);

  useEffect(() => {
    setCardOrder(defaultOrder);
  }, [defaultOrder]);

  const metaById = useMemo(() => {
    return new Map(categoryMetaList.map((m) => [m.id, m]));
  }, []);

  const orderedCategories = useMemo(() => {
    return cardOrder
      .map((id) => {
        const meta = metaById.get(id);
        if (!meta) return null;
        const items = skills.filter((s) => s.category === id);
        if (items.length === 0) return null;
        return { ...meta, items };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cardOrder, metaById, skills]);

  const isReordered =
    cardOrder.length === defaultOrder.length &&
    cardOrder.some((id, idx) => id !== defaultOrder[idx]);

  const filterTabs: Array<{ id: FilterValue; label: string }> = [
    { id: "all", label: "All" },
    ...defaultOrder
      .map((id) => metaById.get(id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m))
      .map((cat) => ({ id: cat.id, label: cat.filterLabel })),
  ];

  const visibleCategories =
    activeFilter === "all"
      ? orderedCategories
      : orderedCategories.filter((cat) => cat.id === activeFilter);

  // Split skills cleanly across two smooth opposite-direction marquee ribbons
  const midpoint = Math.ceil(skills.length / 2);
  const topRowSkills = skills.slice(0, midpoint);
  const bottomRowSkills =
    skills.slice(midpoint).length > 0 ? skills.slice(midpoint) : skills;

  return (
    <section
      id="skills"
      className="relative overflow-hidden border-b border-white/[0.06] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Technical Expertise"
            title="Engineering Stack & Capabilities"
            description="Continuous motion overview below — hover to pause, or drag domain blocks and chips to rearrange your view."
          />

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <div
              role="tablist"
              aria-label="Filter skills by category"
              className="flex flex-wrap gap-2"
            >
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-all duration-200 ${
                      isActive
                        ? "border-[#f43f5e]/70 bg-[#e11d48]/15 text-white shadow-accent-sm"
                        : "border-white/[0.08] bg-[#0f0c12]/80 text-[#a1a1aa] hover:border-[#f43f5e]/40 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeFilter === "all" ? (
              <div className="flex items-center gap-3 font-mono text-[11px] text-[#71717a]">
                <span className="inline-flex items-center gap-1.5">
                  <GripVertical className="h-3.5 w-3.5 text-[#fb7185]" />
                  Drag domain cards or skill chips
                </span>
                {isReordered ? (
                  <button
                    type="button"
                    onClick={() => setCardOrder(defaultOrder)}
                    className="inline-flex items-center gap-1 text-[#fb7185] transition-colors hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Executive Dual-Row Infinite Marquee Ribbon (pauses gracefully on hover) */}
      {skills.length > 0 ? (
        <div className="marquee-mask relative mt-10 space-y-3 py-2">
          <div className="flex overflow-hidden">
            <div className="marquee-track flex w-max animate-marquee-left items-center gap-3 pr-3">
              {[...topRowSkills, ...topRowSkills].map((skill, idx) => (
                <div
                  key={`top-${skill.id}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#0f0c12]/85 px-4 py-2 font-mono text-xs text-[#e4e4e7] backdrop-blur-sm transition-colors hover:border-[#f43f5e]/50 hover:bg-[#16111b]"
                >
                  <TechIcon iconKey={skill.iconKey} className="h-4 w-4" />
                  <span className="whitespace-nowrap">{skill.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex overflow-hidden">
            <div className="marquee-track flex w-max animate-marquee-right items-center gap-3 pr-3">
              {[...bottomRowSkills, ...bottomRowSkills].map((skill, idx) => (
                <div
                  key={`bot-${skill.id}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#0f0c12]/85 px-4 py-2 font-mono text-xs text-[#e4e4e7] backdrop-blur-sm transition-colors hover:border-[#f43f5e]/50 hover:bg-[#16111b]"
                >
                  <TechIcon iconKey={skill.iconKey} className="h-4 w-4" />
                  <span className="whitespace-nowrap">{skill.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Reorderable Movable Domain Cards + Interactive Draggable Skill Chips */}
      <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        {activeFilter === "all" ? (
          <Reorder.Group
            axis="y"
            values={cardOrder}
            onReorder={setCardOrder}
            className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {visibleCategories.map((category, index) => (
              <Reorder.Item
                key={category.id}
                value={category.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
                whileDrag={{
                  scale: 1.02,
                  zIndex: 30,
                  boxShadow: "0 24px 52px -12px rgba(225, 29, 72, 0.32)",
                }}
                className="cyber-card cyber-card-hover group flex cursor-grab flex-col p-6 active:cursor-grabbing"
              >
                <SkillCardInner category={category} showGrip />
              </Reorder.Item>
            ))}
          </Reorder.Group>
        ) : (
          <div className="grid max-w-2xl grid-cols-1 gap-5">
            {visibleCategories.map((category) => (
              <motion.article
                key={category.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="cyber-card cyber-card-hover group flex flex-col p-6"
              >
                <SkillCardInner category={category} showGrip={false} />
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function SkillCardInner({
  category,
  showGrip,
}: {
  category: {
    id: SkillCategoryId;
    title: string;
    description: string;
    iconKey: "server" | "layout" | "database" | "wrench" | "sparkles";
    items: LiveSkill[];
  };
  showGrip: boolean;
}) {
  return (
    <>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#f43f5e]/30 bg-[#e11d48]/10 transition-colors group-hover:border-[#f43f5e]/55 group-hover:bg-[#e11d48]/15">
          <CategoryIcon
            iconKey={category.iconKey}
            className="text-[#fb7185]"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-white/[0.08] bg-[#09070c] px-2 py-0.5 font-mono text-[11px] text-[#71717a]">
            {category.items.length} skills
          </span>
          {showGrip ? (
            <span
              aria-hidden="true"
              title="Drag to reorder"
              className="rounded-md border border-transparent p-1 text-[#71717a] transition-colors group-hover:border-white/[0.08] group-hover:text-[#fb7185]"
            >
              <GripVertical className="h-4 w-4" />
            </span>
          ) : null}
        </div>
      </div>

      <h3 className="font-display text-lg font-bold tracking-tight text-[#f4f4f5] transition-colors group-hover:text-white">
        {category.title}
      </h3>

      <p className="mt-2 text-sm leading-relaxed text-[#a1a1aa]">
        {category.description}
      </p>

      {/* Movable individual skill blocks with tactile spring snap-back */}
      <div className="mt-5 flex flex-wrap gap-2 pt-2">
        {category.items.map((skill) => (
          <motion.span
            key={skill.id}
            drag
            dragSnapToOrigin
            dragElastic={0.28}
            whileHover={{ y: -2, scale: 1.03 }}
            whileDrag={{ scale: 1.08, zIndex: 40 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            onPointerDown={(e) => e.stopPropagation()}
            className="tech-badge cursor-grab select-none active:cursor-grabbing"
          >
            <TechIcon iconKey={skill.iconKey} />
            <span>{skill.name}</span>
          </motion.span>
        ))}
      </div>
    </>
  );
}
