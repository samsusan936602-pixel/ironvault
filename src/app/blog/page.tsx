"use client";

import Link from "next/link";
import { blogPosts } from "@/data/blog";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { ChevronRight, Calendar, Clock } from "lucide-react";

export default function BlogPage() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-16">
      <RevealOnScroll className="text-center mb-12">
        <p className="text-[#FF6B1A] text-sm uppercase tracking-[0.3em] mb-3">Stories & Guides</p>
        <h1 className="font-display text-6xl lg:text-7xl mb-4"><span className="metal-text">THE VAULT BLOG</span></h1>
        <div className="divider-metal w-32 mx-auto" />
      </RevealOnScroll>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogPosts.map((post, i) => (
          <RevealOnScroll key={post.slug} delay={i * 0.1}>
            <Link href={`/blog/${post.slug}`} className="card-industrial rounded-sm overflow-hidden block group h-full">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={post.image} alt={post.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-6">
                <span className="text-xs uppercase tracking-wider text-[#FF6B1A] mb-2 block">{post.category}</span>
                <h2 className="font-display text-xl text-[#E5E5E7] mb-3 group-hover:text-[#FF6B1A] transition-colors line-clamp-2">{post.title}</h2>
                <p className="text-sm text-[#A1A1A6] mb-4 line-clamp-3">{post.excerpt}</p>
                <div className="flex items-center gap-4 text-xs text-[#8E8E93]">
                  <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {post.readTime}</span>
                </div>
              </div>
            </Link>
          </RevealOnScroll>
        ))}
      </div>
    </div>
  );
}
