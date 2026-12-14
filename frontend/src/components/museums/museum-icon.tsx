import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

function buildingShape(name: string, city: string): ReactNode {
  const museum = name.toLowerCase();
  const location = city.toLowerCase();

  if (museum.includes("guggenheim")) {
    return <><path d="M10 12h28l-3 7H13zM13 20h22l-3 7H16zM16 28h16v7H16M9 9h30M20 35v-5h8v5" /></>;
  }
  if (museum.includes("tate modern")) {
    return <><path d="M7 35V21h29v14M28 21V5h5v16M6 35h36M12 25v5m6-5v5m6-5v5M36 26h5v9" /></>;
  }
  if (museum.includes("lacma")) {
    return <><path d="M7 35h34M11 35V16m9 19V11m9 24V11m9 24V16M8 13h6v5H8zM17 8h6v5h-6zM26 8h6v5h-6zM35 13h6v5h-6z" /></>;
  }
  if (museum.includes("getty")) {
    return <><path d="M5 35h38M8 35V18h13v17M25 35V13h14v22M6 18l15-5m4 0 14-5M12 22h5m-5 5h5m12-9h6m-6 5h6m-6 5h6" /></>;
  }
  if (museum.includes("british museum")) {
    return <><path d="M5 35h38M7 31h34M7 16 24 6l17 10zM10 19v12m6-12v12m8-12v12m8-12v12m6-12v12M6 16h36" /></>;
  }
  if (museum.includes("portrait") && location.includes("london")) {
    return <><path d="M5 35h38M7 32V10h34v22M5 10h38M9 6h30M12 6v4m24-4v4M7 18h34M11 15v-2m7 2v-2m6 2v-2m6 2v-2m7 2v-2M11 32v-8a3 3 0 0 1 6 0v8m4 0v-8a3 3 0 0 1 6 0v8m4 0v-8a3 3 0 0 1 6 0v8" /></>;
  }
  if (museum.includes("museum of london") && museum.includes("london wall")) {
    return <><path d="M4 35h40M7 20V8h29v10M7 12h29M11 8v4m5-4v4m5-4v4m5-4v4m5-4v4M6 21q18-9 36 0v11q-18 5-36 0zM6 24q18-8 36 0M12 28h24" /></>;
  }
  if (museum.includes("national gallery") && (location.includes("london") || !museum.includes("of art"))) {
    return <><path d="M4 35h40M6 31h36M7 31V20h34v11M19 20v-6h10v6M18 14a6 6 0 0 1 12 0M24 8V5M4 20h40M11 24v7m6-7v7m7-7v7m7-7v7m6-7v7" /></>;
  }
  if (museum.includes("portrait") || museum.includes("american art")) {
    return <><path d="M5 35h38M7 31h34M7 31V18h34v13M9 18V12h30v6M9 12 24 5l15 7M15 20v11m6-11v11m6-11v11m6-11v11M11 24h-2m30 0h-2" /></>;
  }
  if (museum.includes("metropolitan")) {
    return <><path d="M4 35h40M6 31V17h36v14M5 17h38M8 17l6-5 6 5m8 0 6-5 6 5M10 31v-7a4 4 0 0 1 8 0v7m2 0V22a4 4 0 0 1 8 0v9m2 0v-7a4 4 0 0 1 8 0v7" /></>;
  }
  if (museum.includes("national gallery of art")) {
    return <><path d="M4 35h40M6 31h36M8 31V18h32v13M15 18l9-5 9 5M18 18v13m6-13v13m6-13v13M18 13a6 6 0 0 1 12 0M16 13h16M8 22h5m22 0h5" /></>;
  }
  if (museum.includes("asian art") || museum.includes("freer") || museum.includes("sackler")) {
    return <><path d="M5 35h38M8 31V18h32v13M5 18l19-8 19 8M11 22h6v9m14-9h6v9M21 31V21h6v10M7 31h34" /></>;
  }
  return <><path d="M6 35h36M9 31V18h30v13M6 18 24 7l18 11M15 21v10m9-10v10m9-10v10" /></>;
}

export function MuseumIcon({
  name,
  city = "",
  className,
}: {
  name: string;
  city?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("h-10 w-12 shrink-0 text-muted-foreground", className)}
    >
      {buildingShape(name, city)}
    </svg>
  );
}
