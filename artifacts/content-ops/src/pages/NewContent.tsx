import { useCreateContent } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Sparkles } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(3, "Title is required"),
  body: z.string().min(10, "Content must be at least 10 characters"),
  contentType: z.enum(['blog', 'social', 'email', 'sales']),
  channel: z.enum(['linkedin', 'twitter', 'email', 'blog', 'all']),
  targetAudience: z.string().min(2, "Target audience is required"),
  language: z.string().min(2, "Language is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewContent() {
  const [, setLocation] = useLocation();
  const createMut = useCreateContent();

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      contentType: 'blog',
      channel: 'all',
      language: 'English'
    }
  });

  const onSubmit = async (data: FormValues) => {
    try {
      await createMut.mutateAsync({ data });
      setLocation('/pipeline');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground">Create Content</h1>
          <p className="text-muted-foreground mt-1 text-sm">Draft new content to be processed by the agent pipeline.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-card border border-border/50 rounded-2xl p-8 shadow-xl shadow-black/10">
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Title</label>
            <input 
              {...register('title')}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
              placeholder="e.g., Q3 Enterprise Product Launch"
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Content Type</label>
              <select 
                {...register('contentType')}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none"
              >
                <option value="blog">Blog Post</option>
                <option value="social">Social Media</option>
                <option value="email">Email Campaign</option>
                <option value="sales">Sales Collateral</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Distribution Channel</label>
              <select 
                {...register('channel')}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none"
              >
                <option value="all">Omnichannel (All)</option>
                <option value="linkedin">LinkedIn</option>
                <option value="twitter">Twitter / X</option>
                <option value="email">Email List</option>
                <option value="blog">Corporate Blog</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Target Audience</label>
              <input 
                {...register('targetAudience')}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                placeholder="e.g., CTOs and IT Directors"
              />
              {errors.targetAudience && <p className="text-xs text-destructive">{errors.targetAudience.message}</p>}
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Base Language</label>
              <select 
                {...register('language')}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all appearance-none"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Japanese">Japanese</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Initial Draft</label>
            <textarea 
              {...register('body')}
              rows={8}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-foreground font-mono text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
              placeholder="Paste raw notes, outlines, or a draft. The agents will refine it."
            />
            {errors.body && <p className="text-xs text-destructive">{errors.body.message}</p>}
          </div>

          <div className="pt-4 flex justify-end">
            <button 
              type="submit"
              disabled={createMut.isPending}
              className="px-8 py-3 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:transform-none transition-all flex items-center gap-2"
            >
              {createMut.isPending ? "Saving..." : "Save Draft & View"} <Sparkles className="w-4 h-4" />
            </button>
          </div>

        </form>
      </div>
    </Layout>
  );
}
