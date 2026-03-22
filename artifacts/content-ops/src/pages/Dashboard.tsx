import { useGetMetrics } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Layout } from "@/components/Layout";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { FileText, CheckCircle2, Clock, ShieldAlert, Activity, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#64748b'];

export default function Dashboard() {
  const { data: metrics, isLoading } = useGetMetrics();

  if (isLoading || !metrics) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-full">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  const statCards = [
    { title: "Total Content", value: metrics.totalContent, icon: FileText, color: "text-blue-400", bg: "bg-blue-400/10" },
    { title: "Published (30d)", value: metrics.publishedThisMonth, icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { title: "Avg Cycle Time", value: `${metrics.avgCycleTimeDays.toFixed(1)}d`, icon: Clock, color: "text-cyan-400", bg: "bg-cyan-400/10" },
    { title: "Avg Compliance", value: `${metrics.avgComplianceScore}/100`, icon: ShieldAlert, color: "text-purple-400", bg: "bg-purple-400/10" },
    { title: "Pending Approvals", value: metrics.pendingApprovals, icon: Activity, color: "text-orange-400", bg: "bg-orange-400/10" },
    { title: "Active Flags", value: metrics.activeComplianceFlags, icon: ShieldAlert, color: "text-rose-400", bg: "bg-rose-400/10" },
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Content Intelligence</h1>
            <p className="text-muted-foreground mt-1 text-sm">Real-time performance and pipeline operations overview.</p>
          </div>
          {metrics.pendingApprovals > 0 && (
            <Link href="/pipeline" className="flex items-center gap-2 px-4 py-2 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-lg hover:bg-orange-500/20 transition-colors text-sm font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              {metrics.pendingApprovals} Approvals Required
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {statCards.map((stat, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={stat.title}
              className="bg-card border border-border/50 rounded-2xl p-5 shadow-lg shadow-black/5 flex flex-col justify-between hover:border-border transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <div>
                <p className="text-3xl font-bold font-display tracking-tight text-foreground">{stat.value}</p>
                <p className="text-sm font-medium text-muted-foreground mt-1">{stat.title}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="col-span-2 bg-card border border-border/50 rounded-2xl p-6 shadow-lg shadow-black/5"
          >
            <h3 className="text-lg font-bold font-display mb-6">Throughput (Last 30 Days)</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.recentThroughput}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="date" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="submitted" stroke="#6366f1" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#6366f1', stroke: '#18181b', strokeWidth: 2 }} name="Submitted" />
                  <Line type="monotone" dataKey="published" stroke="#10b981" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#10b981', stroke: '#18181b', strokeWidth: 2 }} name="Published" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-card border border-border/50 rounded-2xl p-6 shadow-lg shadow-black/5"
          >
            <h3 className="text-lg font-bold font-display mb-6">Content by Status</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.contentByStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="status"
                    stroke="none"
                  >
                    {metrics.contentByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff', textTransform: 'capitalize' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {metrics.contentByStatus.map((item, i) => (
                <div key={item.status} className="flex items-center gap-1.5 text-xs text-muted-foreground capitalize">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {item.status.replace('_', ' ')}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

      </div>
    </Layout>
  );
}
