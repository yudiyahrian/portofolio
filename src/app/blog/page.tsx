import BlogList from "@/components/blog/BlogList";
import { blogPosts } from "@/data/blog";

export default function BlogPage() {
  const posts = blogPosts.map((post) => ({
    id: post.id, slug: post.slug, title: post.title, excerpt: post.excerpt,
    coverImage: post.coverImage, publishedAt: post.publishedAt,
    readingTime: post.readingTime, tags: post.tags, category: post.category,
    featured: post.featured, views: post.views,
  }));
  return <BlogList posts={posts} />;
}
