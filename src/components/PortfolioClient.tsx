"use client";

import { useEffect, useState } from "react";
import type { LivePortfolioPayload, LiveProject } from "@/lib/portfolio-types";
import { Navbar } from "./Navbar";
import { Hero } from "./Hero";
import { AboutMe } from "./AboutMe";
import { Skills } from "./Skills";
import { Projects } from "./Projects";
import { GitHubStats } from "./GitHubStats";
import { Experience } from "./Experience";
import { Contact } from "./Contact";
import { Footer } from "./Footer";
import { ProjectModal } from "./ProjectModal";
import { CvPreviewModal } from "./CvPreviewModal";
import { UpdateCvModal } from "./UpdateCvModal";
import { CommandPalette } from "./CommandPalette";

export function PortfolioClient({ data }: { data: LivePortfolioPayload }) {
  const [cvVersion, setCvVersion] = useState(1);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<LiveProject | null>(
    null
  );

  // Global Cmd/Ctrl + K command palette shortcut
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-[#070609] text-[#f4f4f5]">
      <Navbar
        profile={data.profile}
        cvVersion={cvVersion}
        onOpenCvPreview={() => setPreviewOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
      />

      <main>
        <Hero
          profile={data.profile}
          cvVersion={cvVersion}
          onOpenCvPreview={() => setPreviewOpen(true)}
        />
        <AboutMe profile={data.profile} />
        <Skills skills={data.skills} />
        <Projects
          projects={data.projects}
          onSelectProject={(project) => setSelectedProject(project)}
        />
        <GitHubStats username={data.profile.githubUsername} />
        <Experience
          experiences={data.experience}
          education={data.education}
        />
        <Contact profile={data.profile} />
      </main>

      <Footer
        profile={data.profile}
        onOpenUpdateCv={() => setUpdateOpen(true)}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <CvPreviewModal
        open={previewOpen}
        profile={data.profile}
        cvVersion={cvVersion}
        onClose={() => setPreviewOpen(false)}
        onOpenUpdateCv={() => setUpdateOpen(true)}
      />

      <UpdateCvModal
        open={updateOpen}
        onClose={() => setUpdateOpen(false)}
        onUploaded={() => {
          setCvVersion((v) => v + 1);
          setUpdateOpen(false);
          setPreviewOpen(true);
        }}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        profile={data.profile}
        projects={data.projects}
        onSelectProject={(project) => setSelectedProject(project)}
        onOpenCvPreview={() => setPreviewOpen(true)}
      />
    </div>
  );
}
