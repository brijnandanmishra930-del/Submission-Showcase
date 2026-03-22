import { useState } from "react";
import { useListContent, useGetContent, useGetPipelineEvents, useSubmitContent, useApproveContent, useRejectContent, usePublishContent, getListContentQueryKey, getGetContentQueryKey, getGetPipelineEventsQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { cn, formatScore, getScoreColor, getStatusBadge } from "@/lib/utils";
import { ShieldAlert, Activity, CheckCircle2, XCircle, ChevronRight, MessageSquare, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

const COLUMNS = [
  { id: 'draft', title: 'Drafting' },
  { id: 'review', title: 'Brand Review' },
  { id: 'compliance_check', title: 'Compliance' },
  { id: 'localization', title: 'Localization' },
  { id: 'pending_approval', title: 'Action Required', highlight: true },
  { id: 'approved', title: 'Approved' },
  { id: 'published', title: 'Published' },
];

export default function Pipeline() {
  const { data: contents = [], isLoading } = useListContent();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="h-full flex flex-col space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Agent Pipeline</h1>
          <p className="text-muted-foreground mt-1 text-sm">Monitor multi-agent content generation and human approval gates.</p>
        </div>

        <div className="flex-1 flex gap-6 overflow-x-auto pb-4 px-1 snap-x">
          {COLUMNS.map(col => {
            const columnItems = contents.filter(c => c.status === col.id);
            return (
              <div key={col.id} className="flex-shrink-0 w-80 flex flex-col snap-center">
                <div className="flex items-center justify-between mb-4 px-1">
                  <h3 className={cn(
                    "font-semibold text-sm uppercase tracking-wider",
                    col.highlight ? "text-orange-400" : "text-muted-foreground"
                  )}>
                    {col.title}
                  </h3>
                  <span className="bg-muted text-muted-foreground text-xs font-bold px-2 py-1 rounded-full">
                    {columnItems.length}
                  </span>
                </div>
                <div className="flex-1 bg-muted/20 border border-border/50 rounded-2xl p-3 flex flex-col gap-3 overflow-y-auto">
                  {columnItems.map(item => (
                    <motion.div
                      layoutId={`card-${item.id}`}
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className="bg-card border border-border rounded-xl p-4 shadow-sm hover:border-primary/50 hover:shadow-md cursor-pointer transition-all duration-200 group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          {item.contentType}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          {item.channel}
                        </span>
                      </div>
                      <h4 className="font-semibold text-foreground text-sm leading-tight mb-3 group-hover:text-primary transition-colors line-clamp-2">
                        {item.title}
                      </h4>
                      <div className="flex gap-2">
                        {item.complianceScore !== null && (
                          <div className={cn("text-xs font-semibold px-2 py-1 rounded-lg border flex items-center gap-1", getScoreColor(item.complianceScore))}>
                            <ShieldAlert className="w-3 h-3" />
                            {item.complianceScore}
                          </div>
                        )}
                        {item.engagementScore !== null && (
                          <div className={cn("text-xs font-semibold px-2 py-1 rounded-lg border flex items-center gap-1 bg-indigo-500/10 text-indigo-400 border-indigo-500/20")}>
                            <Activity className="w-3 h-3" />
                            {item.engagementScore}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {columnItems.length === 0 && (
                    <div className="flex-1 flex items-center justify-center">
                      <p className="text-xs text-muted-foreground/50 border border-dashed border-border/50 rounded-lg p-4 w-full text-center">No items</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedId && (
          <ContentDrawer 
            id={selectedId} 
            onClose={() => setSelectedId(null)} 
          />
        )}
      </AnimatePresence>
    </Layout>
  );
}

function ContentDrawer({ id, onClose }: { id: number, onClose: () => void }) {
  const { data: content, isLoading: contentLoading } = useGetContent(id);
  const { data: events = [], isLoading: eventsLoading } = useGetPipelineEvents(id);
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");

  const submitMut = useSubmitContent();
  const approveMut = useApproveContent();
  const rejectMut = useRejectContent();
  const publishMut = usePublishContent();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getListContentQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetContentQueryKey(id) });
    queryClient.invalidateQueries({ queryKey: getGetPipelineEventsQueryKey(id) });
  };

  const handleAction = async (action: 'submit' | 'approve' | 'reject' | 'publish') => {
    try {
      if (action === 'submit') await submitMut.mutateAsync({ id });
      if (action === 'approve') await approveMut.mutateAsync({ id, data: { reviewerNote: note || "Approved" } });
      if (action === 'reject') await rejectMut.mutateAsync({ id, data: { reviewerNote: note || "Rejected" } });
      if (action === 'publish') await publishMut.mutateAsync({ id });
      invalidate();
      if (action === 'publish' || action === 'reject') onClose();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <>
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
      />
      <motion.div 
        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed inset-y-0 right-0 w-full max-w-2xl bg-card border-l border-border shadow-2xl z-50 flex flex-col"
      >
        {(contentLoading || eventsLoading || !content) ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            <div className="p-6 border-b border-border/50 flex-shrink-0 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={cn("px-2.5 py-1 rounded-full text-xs font-bold border", getStatusBadge(content.status).classes)}>
                    {getStatusBadge(content.status).label}
                  </span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                    {content.contentType} • {content.channel}
                  </span>
                </div>
                <h2 className="text-2xl font-display font-bold text-foreground leading-tight">
                  {content.title}
                </h2>
              </div>
              <button onClick={onClose} className="p-2 bg-muted hover:bg-muted-foreground/20 rounded-full transition-colors text-muted-foreground">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Scores */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/30 border border-border rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Compliance</p>
                    <div className="flex items-center gap-2">
                      <ShieldAlert className={cn("w-5 h-5", content.complianceScore ? getScoreColor(content.complianceScore).split(' ')[0] : "text-muted-foreground")} />
                      <span className="text-2xl font-display font-bold text-foreground">{formatScore(content.complianceScore)}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-muted/30 border border-border rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Predicted Engagement</p>
                    <div className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-indigo-400" />
                      <span className="text-2xl font-display font-bold text-foreground">{formatScore(content.engagementScore)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Content Body</h3>
                <div className="bg-muted/10 border border-border rounded-xl p-5 text-sm leading-relaxed text-foreground whitespace-pre-wrap font-mono">
                  {content.body}
                </div>
              </div>

              {/* Agent Pipeline Log */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Pipeline Events</h3>
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                  {events.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center">No pipeline events yet.</p>
                  )}
                  {events.map((evt, idx) => (
                    <div key={evt.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-card bg-muted text-muted-foreground shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                        {evt.success ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-card border border-border/50 p-4 rounded-xl shadow-md">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-sm text-foreground">{evt.agentName}</span>
                          <span className="text-[10px] text-muted-foreground">{format(new Date(evt.createdAt), 'MMM d, h:mm a')}</span>
                        </div>
                        <p className="text-xs font-semibold text-primary mb-1">{evt.stageName} • {evt.action}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2">{evt.details}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="p-6 border-t border-border/50 bg-background flex-shrink-0">
              {content.status === 'draft' && (
                <button 
                  onClick={() => handleAction('submit')}
                  disabled={submitMut.isPending}
                  className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                >
                  Start Agent Pipeline <ChevronRight className="w-4 h-4" />
                </button>
              )}

              {content.status === 'pending_approval' && (
                <div className="space-y-4">
                  <div className="relative">
                    <MessageSquare className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <textarea 
                      placeholder="Add reviewer notes..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full bg-muted/50 border border-border rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 min-h-[80px]"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => handleAction('reject')}
                      disabled={rejectMut.isPending || !note}
                      className="flex-1 py-3 bg-card border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 font-bold rounded-xl transition-all disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <button 
                      onClick={() => handleAction('approve')}
                      disabled={approveMut.isPending}
                      className="flex-1 py-3 bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5 font-bold rounded-xl transition-all disabled:opacity-50"
                    >
                      Approve Content
                    </button>
                  </div>
                </div>
              )}

              {content.status === 'approved' && (
                <button 
                  onClick={() => handleAction('publish')}
                  disabled={publishMut.isPending}
                  className="w-full py-3 bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                >
                  Publish to Channels <ExternalLink className="w-4 h-4" />
                </button>
              )}
              
              {['review', 'compliance_check', 'localization'].includes(content.status) && (
                <div className="w-full py-3 bg-muted text-muted-foreground font-bold rounded-xl text-center text-sm border border-border border-dashed">
                  Agents are working...
                </div>
              )}
            </div>
          </>
        )}
      </motion.div>
    </>
  );
}
