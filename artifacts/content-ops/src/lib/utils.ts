import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined) return "—";
  return score.toString();
}

export function getScoreColor(score: number | null | undefined): string {
  if (!score) return "text-muted-foreground bg-muted";
  if (score >= 90) return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
  if (score >= 70) return "text-amber-400 bg-amber-400/10 border-amber-400/20";
  return "text-rose-400 bg-rose-400/10 border-rose-400/20";
}

export function getStatusBadge(status: string) {
  const map: Record<string, { label: string, classes: string }> = {
    draft: { label: "Draft", classes: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
    review: { label: "Review", classes: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
    compliance_check: { label: "Compliance", classes: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
    localization: { label: "Localization", classes: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" },
    pending_approval: { label: "Pending Approval", classes: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
    approved: { label: "Approved", classes: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    published: { label: "Published", classes: "bg-green-500/10 text-green-400 border-green-500/20" },
    rejected: { label: "Rejected", classes: "bg-rose-500/10 text-rose-400 border-rose-500/20" },
  };
  return map[status] || { label: status, classes: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" };
}
