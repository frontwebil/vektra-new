import type { Metadata } from "next";
import Link from "next/link";
import { Illustration } from "@/components/Illustration";
import { RequestButton } from "@/components/RequestButton";
import { Lines } from "@/components/sections";
import { Arrow, Label, Star } from "@/components/ui";
import { BlogFilter } from "@/components/blog/BlogFilter";
import { BLOG_CATEGORIES, categoryLabel, formatDate, isCategory, readMinutes, type BlogRecord } from "@/lib/blog-docs";
import { getPosts } from "@/lib/blog";
import { pageMeta } from "@/lib/site";
import "@/styles/blog.css";

// Canonical завжди /blog: відфільтровані списки не конкурують з основним у пошуку
/** Контент редагується в адмінці й зберігається в базі: зміни з’являються на сайті протягом 5 хвилин без нового деплою. */
export const revalidate = 300;

export const metadata: Metadata = pageMeta({
  title: "Блог",
  description: "Пишемо про дизайн, розробку, брендинг і digital-продукти.",
  path: "/blog",
});

type Search = { category?: string };

export default async function BlogPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { category: raw } = await searchParams;
  const active = isCategory(raw) ? raw : null;
  const posts = await getPosts();

  const counts = new Map<string, number>();
  posts.forEach((p) => counts.set(p.doc.category, (counts.get(p.doc.category) ?? 0) + 1));
  const tabs = BLOG_CATEGORIES.filter((c) => counts.has(c.key));

  // Головна стаття стоїть над фільтром завжди; у сітці «Усі» її не дублюємо
  const featured = posts.find((p) => p.doc.featured) ?? posts[0] ?? null;
  const items = posts.map((p) => ({
    slug: p.slug,
    category: p.doc.category,
    featured: p === featured,
    node: <Card post={p} />,
  }));

  return (
    <>
      <section className="sec g4 bl-hero" data-hero>
        <Illustration name="web" fit="cover" className="fx bl-hero__il" brightness={0.7} />
        <Star className="star--a" style={{ left: "104rem", top: "21rem" }} />
        <Label className="bl-hero__label">(01) / Insights</Label>
        <Lines as="h1" className="d120 bl-hero__h" lines={[{ t: "Думки," }, { t: "досвід", dim: true }, { t: "і практика." }]} />
        <p className="bl-hero__p body18" data-r>Пишемо про дизайн, розробку, брендинг і digital-продукти — без теорії заради теорії.</p>
      </section>

      <section className="sec bl" id="articles">
        <div className="wrap">
          {featured && <Featured post={featured} />}

          {posts.length > 0 ? (
            <BlogFilter
              initial={active}
              total={posts.length}
              tabs={tabs.map((c) => ({ key: c.key, label: c.label, count: counts.get(c.key) ?? 0 }))}
              items={items}
            />
          ) : (
            <div className="bl-empty">
              <p>Перші статті вже готуються.</p>
            </div>
          )}
        </div>
      </section>

      <section className="sec g4 bl-cta">
        <Illustration name="vortex" fit="cover" className="fx bl-cta__il" brightness={0.65} />
        <div className="bl-cta__b" data-r><RequestButton>Обговорити проєкт</RequestButton></div>
        <Lines className="d120 bl-cta__h" lines={[{ t: "Є тема," }, { t: "яку варто", dim: true }, { t: "обговорити?" }]} />
      </section>
    </>
  );
}

function Meta({ post }: { post: BlogRecord }) {
  return (
    <div className="bl-meta">
      <b>{categoryLabel(post.doc.category)}</b>
      <span><time dateTime={post.doc.date}>{formatDate(post.doc.date)}</time></span>
      <span>{readMinutes(post.doc)} min read</span>
    </div>
  );
}

function Visual({ post, className, density }: { post: BlogRecord; className: string; density: number }) {
  const { cover } = post.doc;
  if (cover.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="bl-img" src={cover.image} alt={cover.imageAlt ?? ""} loading="lazy" decoding="async" />;
  }
  return <Illustration name={cover.illustration} className={`fx ${className}`} density={density} brightness={0.8} interactive={false} />;
}

function Featured({ post }: { post: BlogRecord }) {
  const lines = post.doc.headline.length ? post.doc.headline : [{ t: post.doc.title }];
  return (
    <Link className="bl-feat" href={`/blog/${post.slug}`}>
      <div className="bl-feat__g">
        <div className="bl-feat__v">
          <Visual post={post} className="bl-feat__il" density={1.3} />
          <Lines className="h1 bl-feat__t" lines={lines} />
        </div>
        <div className="bl-feat__side">
          <div data-r><Meta post={post} /></div>
          <div className="bl-feat__b" data-r>
            {post.doc.excerpt && <p>{post.doc.excerpt}</p>}
            <span className="lnk">Читати статтю <Arrow /></span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function Card({ post }: { post: BlogRecord }) {
  return (
    <Link className="bl-card" href={`/blog/${post.slug}`}>
      <div className="bl-card__v">
        <Visual post={post} className="bl-card__il" density={1} />
      </div>
      <div className="bl-card__b">
        <Meta post={post} />
        <h3 className="h3 bl-card__t">{post.doc.title}</h3>
        {post.doc.excerpt && <p className="bl-card__p">{post.doc.excerpt}</p>}
        <span className="lnk bl-card__go">Читати <Arrow /></span>
      </div>
    </Link>
  );
}
