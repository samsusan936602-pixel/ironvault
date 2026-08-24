"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { getBlogPostBySlug, blogPosts } from "@/data/blog";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { Button } from "@/components/ui/Button";
import { Calendar, Clock, ChevronRight } from "lucide-react";

export default function BlogPostPage() {
  const params = useParams();
  const slug = params.slug as string;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-display text-4xl text-[#E5E5E7] mb-4">Article Not Found</h1>
          <Link href="/blog" className="text-[#FF6B1A] link-underline">Back to Blog</Link>
        </div>
      </div>
    );
  }

  const relatedPosts = blogPosts.filter((p) => p.slug !== slug).slice(0, 2);

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[400px] overflow-hidden">
        <div className="absolute inset-0">
          <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-black/50 to-transparent" />
        </div>
        <div className="relative z-10 flex items-end h-full max-w-3xl mx-auto px-4 lg:px-8 pb-12">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="text-xs uppercase tracking-wider text-[#FF6B1A] mb-3 block">{post.category}</span>
            <h1 className="font-display text-4xl lg:text-5xl text-[#E5E5E7] mb-4">{post.title}</h1>
            <div className="flex items-center gap-4 text-xs text-[#A1A1A6]">
              <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(post.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
              <span className="flex items-center gap-1"><Clock size={12} /> {post.readTime}</span>
              <span>By {post.author}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <article className="max-w-3xl mx-auto px-4 lg:px-8 py-16">
        <RevealOnScroll>
          <nav className="flex items-center gap-2 text-xs text-[#8E8E93] mb-8">
            <Link href="/" className="hover:text-[#FF6B1A]">Home</Link>
            <ChevronRight size={12} />
            <Link href="/blog" className="hover:text-[#FF6B1A]">Blog</Link>
            <ChevronRight size={12} />
            <span className="text-[#E5E5E7]">{post.category}</span>
          </nav>

          <p className="text-lg text-[#A1A1A6] mb-8 leading-relaxed">{post.excerpt}</p>

          <div className="prose-content">
            {post.content.split("\n").map((line, i) => {
              if (line.startsWith("## ")) return <h2 key={i} className="font-display text-2xl text-[#E5E5E7] mt-8 mb-4">{line.replace("## ", "")}</h2>;
              if (line.startsWith("### ")) return <h3 key={i} className="font-display text-xl text-[#E5E5E7] mt-6 mb-3">{line.replace("### ", "")}</h3>;
              if (line.startsWith("- ")) return <li key={i} className="text-sm text-[#A1A1A6] ml-4 mb-2 list-disc">{line.replace("- ", "")}</li>;
              if (line.trim() === "") return <div key={i} className="h-4" />;
              return <p key={i} className="text-sm text-[#A1A1A6] mb-4 leading-relaxed">{line}</p>;
            })}
          </div>
        </RevealOnScroll>

        <div className="divider-metal my-12" />

        {/* Related */}
        <h2 className="font-display text-3xl text-[#E5E5E7] mb-6">MORE ARTICLES</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {relatedPosts.map((rp) => (
            <Link key={rp.slug} href={`/blog/${rp.slug}`} className="card-industrial rounded-sm overflow-hidden block group">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={rp.image} alt={rp.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-4">
                <h3 className="text-sm text-[#E5E5E7] group-hover:text-[#FF6B1A] transition-colors line-clamp-2">{rp.title}</h3>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button href="/blog" variant="outline" size="md">Back to Blog <ChevronRight size={16} /></Button>
        </div>
      </article>
    </div>
  );
}
