import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { type BlogPost, formatDate, readingTime, postUrl } from '@/lib/blog-utils';
import { articles } from '../../src/lib/articles';

function mapArticle(article: (typeof articles)[number]): BlogPost {
  return {
    id: article.id,
    org_id: 'rubia-courses',
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content,
    cover_image: article.image,
    status: 'publish',
    type: null,
    tags: article.categories.map((category) => category.name),
    author: article.author,
    published_at: article.date || null,
    created_at: article.date,
  };
}

const posts = articles
  .filter((article) => article.status === 'publish')
  .slice(0, 3)
  .map(mapArticle);

function BlogCard({ post }: { post: BlogPost }) {
  const slug = postUrl(post);
  const date = formatDate(post.published_at ?? post.created_at);
  const time = readingTime(post.content);

  return (
    <Link href={'/blog/' + encodeURIComponent(slug) + '/'} className="group bg-white rounded-3xl overflow-hidden border border-[#D4AF37]/10 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="aspect-[16/9] relative overflow-hidden bg-[#FAF9F8]">
        {post.cover_image ? (
          <Image src={post.cover_image} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700" sizes="(max-width: 768px) 100vw, 33vw" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/20 to-[#B8952E]/10 flex items-center justify-center"><span className="text-4xl opacity-30">✦</span></div>
        )}
        {post.tags && post.tags.length > 0 && <span className="absolute top-3 left-3 bg-[#D4AF37] text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">{post.tags[0]}</span>}
      </div>
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-3 text-xs text-[#4A3F35]/60 mb-3">
          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{date}</span>
          <span>·</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{time}</span>
        </div>
        <h3 className="text-lg font-bold text-[#1A1A1A] mb-2 line-clamp-2 group-hover:text-[#D4AF37] transition-colors">{post.title}</h3>
        {post.excerpt && <p className="text-sm text-[#4A3F35] leading-relaxed line-clamp-3 flex-1">{post.excerpt}</p>}
        <span className="mt-4 text-xs font-semibold text-[#D4AF37] uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all">Ler artigo <ArrowRight className="w-3.5 h-3.5" /></span>
      </div>
    </Link>
  );
}

export default function HomeBlogSection() {
  if (posts.length === 0) return null;
  return (
    <section className="py-24 px-6 bg-[#FAF9F8] relative z-10 border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-[#D4AF37] tracking-widest uppercase text-sm font-semibold">Conteúdo Gratuito</span>
            <h2 className="text-3xl md:text-4xl font-light mt-2 text-[#1A1A1A]">Artigos e Conhecimento</h2>
          </div>
          <Link href="/blog/" className="text-sm font-semibold text-[#D4AF37] uppercase tracking-widest flex items-center gap-1 hover:gap-2 transition-all shrink-0">
            Ver todos os artigos <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6">{posts.map((post) => <BlogCard key={post.id} post={post} />)}</div>
      </div>
    </section>
  );
}
