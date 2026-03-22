import { useListComplianceFlags, useResolveComplianceFlag, getListComplianceFlagsQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { ShieldAlert, CheckCircle2, AlertTriangle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Compliance() {
  const { data: flags = [], isLoading } = useListComplianceFlags();
  const resolveMut = useResolveComplianceFlag();
  const queryClient = useQueryClient();

  const handleResolve = async (id: number) => {
    try {
      await resolveMut.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListComplianceFlagsQueryKey() });
    } catch (e) {
      console.error(e);
    }
  };

  const activeFlags = flags.filter(f => !f.resolved);
  const resolvedFlags = flags.filter(f => f.resolved);

  const getSeverityStyles = (severity: string) => {
    if (severity === 'high') return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    if (severity === 'medium') return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    return "bg-blue-500/10 text-blue-400 border-blue-500/20";
  };

  return (
    <Layout>
      <div className="h-full flex flex-col space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Brand Governance</h1>
          <p className="text-muted-foreground mt-1 text-sm">Real-time compliance and tone monitoring exceptions.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-2">
          <div className="bg-card border border-rose-500/30 rounded-2xl p-6 shadow-lg shadow-rose-500/5">
            <div className="flex items-center gap-3 mb-2 text-rose-400">
              <ShieldAlert className="w-5 h-5" />
              <h3 className="font-semibold uppercase tracking-wider text-sm">Active Flags</h3>
            </div>
            <p className="text-4xl font-display font-bold text-foreground">{activeFlags.length}</p>
          </div>
          <div className="bg-card border border-emerald-500/30 rounded-2xl p-6 shadow-lg shadow-emerald-500/5">
            <div className="flex items-center gap-3 mb-2 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              <h3 className="font-semibold uppercase tracking-wider text-sm">Resolved</h3>
            </div>
            <p className="text-4xl font-display font-bold text-foreground">{resolvedFlags.length}</p>
          </div>
        </div>

        <div className="flex-1 bg-card border border-border/50 rounded-2xl shadow-xl shadow-black/5 overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold uppercase tracking-wider text-xs">
                <tr>
                  <th className="px-6 py-4 w-1/4">Content Title</th>
                  <th className="px-6 py-4">Severity / Type</th>
                  <th className="px-6 py-4 w-1/3">Description</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading compliance flags...</td>
                  </tr>
                ) : activeFlags.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <CheckCircle2 className="w-12 h-12 text-emerald-500/50 mb-3" />
                        <p className="text-foreground font-semibold">All Clear</p>
                        <p className="text-muted-foreground text-sm">No active compliance flags found.</p>
                      </div>
                    </td>
                  </tr>
                ) : activeFlags.map(item => (
                  <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-foreground truncate">{item.contentTitle}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-start gap-1.5">
                        <span className={cn("px-2 py-0.5 rounded border text-[10px] uppercase tracking-wider font-bold", getSeverityStyles(item.severity))}>
                          {item.severity}
                        </span>
                        <span className="text-xs text-muted-foreground capitalize">
                          {item.flagType}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <p className="text-sm text-foreground/90">{item.description}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                      {format(new Date(item.createdAt), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleResolve(item.id)}
                        disabled={resolveMut.isPending}
                        className="px-4 py-2 bg-muted text-foreground hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/30 border border-transparent rounded-lg font-semibold text-xs transition-colors disabled:opacity-50"
                      >
                        Resolve
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
