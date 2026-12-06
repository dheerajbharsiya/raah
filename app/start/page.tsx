import type { Metadata } from "next";
import Wizard from "@/components/Wizard";
import { decodeProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Build your roadmap" };

export default function StartPage({ searchParams }: { searchParams: { p?: string } }) {
  const initial = decodeProfile(searchParams.p);
  return (
    <div>
      <h1 className="mb-1 text-3xl font-extrabold tracking-tight">Build your roadmap</h1>
      <p className="mb-6 text-muted">Four quick steps. There are no wrong answers. Be honest about your time, because the plan depends on it.</p>
      <Wizard initial={initial} />
    </div>
  );
}
