import type { Metadata } from "next";
import BlogList from "@/components/blog/BlogList";
import { blogPosts } from "@/data/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Deep dives, tutorials, and opinions on Flutter, Next.js, and Laravel.",
};

export default function BlogPage() {
  const posts = blogPosts.map((post) => ({
    id: post.id, slug: post.slug, title: post.title, excerpt: post.excerpt,
    coverImage: post.coverImage, publishedAt: post.publishedAt,
    readingTime: post.readingTime, tags: post.tags, category: post.category,
    featured: post.featured,
  }));
  return <BlogList posts={posts} />;
}
