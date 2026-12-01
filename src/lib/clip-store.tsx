import { createContext, useContext, useState, type ReactNode } from "react";

export type AspectRatio = "9:16" | "1:1" | "16:9" | "4:5";
export type ClipLength = 15 | 30 | 45 | 60;

// A project is a submitted request. No AI processing runs yet, so status stays "awaiting_engine".
export interface Project {
  id: string;
  name: string;
  source: "upload" | "url";
  sourceUrl: string;
  sizeBytes?: number;
  clipLength: ClipLength;
  aspect: AspectRatio;
  subtitles: boolean;
  createdAt: number;
  status: "awaiting_engine";
}

export interface Clip {
  id: string;
  projectId: string;
  title: string;
  durationSec: number;
  videoUrl: string;
  subtitle: string;
}

interface Store {
  projects: Project[];
  clips: Clip[];
  addProject: (p: Omit<Project, "id" | "createdAt" | "status">) => Project;
  removeProject: (id: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function ClipStoreProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  // Filled by the AI backend once it is connected.
  const [clips] = useState<Clip[]>([]);
  const addProject: Store["addProject"] = (p) => {
    const project: Project = { ...p, id: crypto.randomUUID(), createdAt: Date.now(), status: "awaiting_engine" };
    setProjects((prev) => [project, ...prev]);
    return project;
  };
  const removeProject = (id: string) => setProjects((prev) => prev.filter((x) => x.id !== id));
  return <Ctx.Provider value={{ projects, clips, addProject, removeProject }}>{children}</Ctx.Provider>;
}

export function useClipStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useClipStore must be inside ClipStoreProvider");
  return v;
}

export function formatBytes(n?: number) {
  if (!n) return "—";
  const mb = n / 1024 / 1024;
  return mb > 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(1)} MB`;
}
