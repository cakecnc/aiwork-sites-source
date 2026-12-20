"use client";
import { usePathname } from "next/navigation";
import CinematicMatrix from "../components/CinematicMatrix";
import GlobalInteractions from "../components/GlobalInteractions";

// Avoid creating the decorative canvas and pointer observers on the landing page.
export default function RouteEffects({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  if (path === "/") return children;
  return (
    <>
      <CinematicMatrix />
      <GlobalInteractions />
      <div className="aiwork-cinematic-content">{children}</div>
    </>
  );
}
