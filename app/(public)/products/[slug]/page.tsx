import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, Check, Calendar, Layers, MessageCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import Container from '@/components/ui/Container';
import Section from '@/components/ui/Section';
import Reveal from '@/components/ui/Reveal';
import type { EcosystemProduct } from '@/types/ecosystem-product';
import { formatProductStatus, getProductBadge } from '@/lib/products';
import { normalizeSlug } from '@/lib/slug';

export const revalidate = 3600;

async function getProductBySlug(slug: string): Promise<EcosystemProduct | null> {
  const supabase = await createClient();

  // 1. Direct slug match
  const { data: bySlug } = await supabase
    .from('ecosystem_products')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (bySlug) return bySlug as EcosystemProduct;

  // 2. Fallback: match by id or normalized name slug (handles legacy products with empty slug)
  const { data: allProducts } = await supabase
    .from('ecosystem_products')
    .select('*')
    .eq('is_active', true);

  if (!allProducts) return null;
  const match = (allProducts as EcosystemProduct[]).find(
    (p) => p.id === slug || normalizeSlug(p.name) === slug
  );
  return match || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: 'Product Not Found' };
  }
  return {
    title: `${product.name} | Rayida Tech Products`,
    description: product.tagline || product.description?.slice(0, 160),
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const statusInfo = formatProductStatus(product.status);
  const badgeLabel = getProductBadge(product);
  const isLive = product.status === 'live';
  const formattedDate = product.launch_date
    ? new Date(product.launch_date).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      })
    : null;

  const isIconImage = Boolean(
    product.emoji && (/^https?:\/\//i.test(product.emoji) || product.emoji.startsWith('/'))
  );

  return (
    <main className="min-h-screen bg-[var(--ink)] pt-24 pb-20">
      <Section className="!py-8 sm:!py-12">
        <Container size="default">
          {/* Back Navigation */}
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-mono-tight text-mist-1 hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Products</span>
          </Link>

          {/* Header Card */}
          <Reveal>
            <div className="glass rounded-3xl p-7 sm:p-10 mb-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl bg-[var(--ink)] overflow-hidden shrink-0">
                    {isIconImage ? (
                      <img
                        src={product.emoji!}
                        alt={product.name}
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      product.emoji || '🚀'
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono-tight bg-[var(--ink)] text-mist-1">
                        {product.category || 'AI & Intelligence'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono-tight border ${statusInfo.bg} ${statusInfo.text} ${statusInfo.border}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot} ${isLive ? 'animate-pulse' : ''}`} />
                        <span>{statusInfo.label}</span>
                      </span>
                      {badgeLabel && badgeLabel !== statusInfo.label && (
                        <span className="text-[11px] font-mono-tight px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                          {badgeLabel}
                        </span>
                      )}
                    </div>
                    <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-paper tracking-tight">
                      {product.name}
                    </h1>
                  </div>
                </div>
              </div>

              {product.tagline && (
                <p className="text-base sm:text-lg text-primary font-medium leading-relaxed max-w-3xl">
                  {product.tagline}
                </p>
              )}

              {/* Primary Actions: Direct Link to Live Product + Inquiry */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {product.website_url && (
                  <a
                    href={product.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 transition-all"
                  >
                    <span>Launch Live Product</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}

                <Link
                  href={`/contact?topic=${encodeURIComponent(product.name)}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--ink)] px-6 py-3.5 text-sm font-semibold text-paper hover:bg-black/5 transition-all"
                >
                  <span>Inquire / Request Demo</span>
                </Link>

                <a
                  href={`https://wa.link/tlezg8`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-medium text-mist-1 hover:text-primary transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Team</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Main Product Showcase Media */}
          {product.image && (
            <Reveal>
              <div className="glass rounded-3xl p-3 sm:p-4 mb-8">
                <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[var(--ink)]">
                  <img
                    src={product.image}
                    alt={`${product.name} product preview`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </Reveal>
          )}

          {/* Overview + Metadata Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <Reveal>
                <div className="glass rounded-3xl p-7 sm:p-9 space-y-4">
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-paper">
                    About {product.name}
                  </h2>
                  <p className="text-sm sm:text-base text-mist-1 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              </Reveal>

              {product.features && product.features.length > 0 && (
                <Reveal>
                  <div className="glass rounded-3xl p-7 sm:p-9 space-y-5">
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-paper">
                      Key Capabilities
                    </h2>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {product.features.map((feature, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[var(--ink)] text-sm text-paper/90"
                        >
                          <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )}
            </div>

            {/* Sidebar Details */}
            <div className="lg:col-span-4 space-y-6">
              <Reveal>
                <div className="glass rounded-3xl p-6 sm:p-7 space-y-5">
                  <h3 className="font-display text-base font-semibold text-paper">
                    Product Snapshot
                  </h3>

                  <div className="space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <Layers className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-mist-2">Category</p>
                        <p className="font-medium text-paper">{product.category || 'AI & Intelligence'}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Calendar className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs text-mist-2">Release Status</p>
                        <p className="font-medium text-paper">
                          {isLive
                            ? 'Live & Available'
                            : formattedDate
                              ? `Target: ${formattedDate}`
                              : statusInfo.label}
                        </p>
                      </div>
                    </div>
                  </div>

                  {product.website_url && (
                    <a
                      href={product.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary/90 transition-all"
                    >
                      <span>Open {product.name}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
