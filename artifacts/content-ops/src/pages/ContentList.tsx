import { useListContent } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { format } from "date-fns";
import { getStatusBadge, getScoreColor, formatScore, cn } from "@/lib/utils";
import { Link } from "wouter";
import { ShieldAlert, Activity, Eye } from "lucide-react";

export default function ContentList() {
  const { data: contents = [], isLoading } = useListContent();

  return (
    <Layout>
      <div className="h-full flex flex-col space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Content Hub</h1>
          <p className="text-muted-foreground mt-1 text-sm">All enterprise content assets across channels.</p>
        </div>

        <div className="flex-1 bg-card border border-border/50 rounded-2xl shadow-xl shadow-black/5 overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold uppercase tracking-wider text-xs">
                <tr>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Type / Channel</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Compliance</th>
                  <th className="px-6 py-4">Engagement</th>
                  <th className="px-6 py-4">Updated</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">Loading contents...</td>
                  </tr>
                ) : contents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">No content found.</td>
                  </tr>
                ) : contents.map(item => (
                  <tr key={item.id} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-foreground max-w-[250px] truncate">{item.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.language}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="uppercase text-xs font-bold tracking-wider">{item.contentType}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 capitalize">{item.channel}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn("px-2.5 py-1 rounded-full text-xs font-bold border inline-block", getStatusBadge(item.status).classes)}>
                        {getStatusBadge(item.status).label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {item.complianceScore !== null ? (
                        <div className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold", getScoreColor(item.complianceScore))}>
                          <ShieldAlert className="w-3.5 h-3.5" />
                          {item.complianceScore}
                        </div>
                      ) : <span className="text-muted-foreground/50">—</span>}
                    </td>
                    <td className="px-6 py-4">
                      {item.engagementScore !== null ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border bg-indigo-500/10 text-indigo-400 border-indigo-500/20 text-xs font-bold">
                          <Activity className="w-3.5 h-3.5" />
                          {item.engagementScore}
                        </div>
                      ) : <span className="text-muted-foreground/50">—</span>}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {format(new Date(item.updatedAt), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        href={`/pipeline`} 
                        className="inline-flex items-center justify-center p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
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
