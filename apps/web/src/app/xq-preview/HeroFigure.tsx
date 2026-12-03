"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import type { ArchetypeCode } from "@/lib/xq/constants";

const HeroFigureContext = createContext<{
  code: ArchetypeCode;
  setCode: (code: ArchetypeCode) => void;
} | null>(null);

export function HeroFigureProvider({ children }: { children: ReactNode }) {
  const [code, setCode] = useState<ArchetypeCode>("X-S-L");
  return <HeroFigureContext.Provider value={{ code, setCode }}>{children}</HeroFigureContext.Provider>;
}

export function useHeroFigure() {
  const value = useContext(HeroFigureContext);
  if (!value) throw new Error("HeroFigureProvider missing");
  return value;
}
