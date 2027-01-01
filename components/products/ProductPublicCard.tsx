'use client';

import Link from 'next/link';
import { ExternalLink, Bell, ArrowUpRight } from 'lucide-react';
import type { EcosystemProduct } from '@/types/ecosystem-product';
import { formatProductStatus, getProductBadge } from '@/lib/products';
import { normalizeSlug } from '@/lib/slug';

interface ProductPublicCardProps {
  product: EcosystemProduct;
  onOpenWaitlist: (product: EcosystemProduct) => void;
}

export default function ProductPublicCard({ product, onOpenWaitlist }: ProductPublicCardProps) {
  const statusInfo = formatProductStatus(product.status);
  const isLive = product.status === 'live';
  const isBeta = product.status === 'beta';
  const badgeLabel = getProductBadge(product);
  const detailHref = `/products/${product.slug || normalizeSlug(product.name)}`;

  const isIconImage = Boolean(
    product.emoji && (/^https?:\/\//i.test(product.emoji) || product.emoji.startsWith('/'))
  );

  return (
    <article className="glass rounded-2xl p-6 sm:p-7 flex flex-col justify-between group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
      <Link href={detailHref} className="space-y-4 block">
        {/* Top Meta Header: Icon + Category & Status */}
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl bg-[var(--ink)] group-hover:scale-105 transition-all duration-300 overflow-hidden shrink-0">
            {isIconImage ? (
              <img src={product.emoji!} alt={product.name} className="w-full h-full object-contain p-2" />
            ) : (
              product.emoji || '🚀'
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono-tight bg-[var(--ink)] text-mist-1">
              {product.category || 'AI & Intelligence'}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono-tight border ${statusInfo.bg} ${statusInfo.text} ${statusInfo.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot} ${isLive ? 'animate-pulse' : ''}`} />
              <span>{statusInfo.label}</span>
            </span>
          </div>
        </div>

        {/* Title & 1-Line Summary */}
        <div>
          <div className="flex items-center gap-2.5 mb-1 flex-wrap">
            <h3 className="font-display text-2xl font-bold text-paper group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            {badgeLabel && badgeLabel !== statusInfo.label && (
              <span className="text-[10px] font-mono-tight px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {badgeLabel}
              </span>
            )}
          </div>

          <p className="text-sm text-mist-1 line-clamp-1">
            {product.tagline || product.description}
          </p>
        </div>

        {/* Product Showcase Media Graphic */}
        {product.image && (
          <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[var(--ink)]">
            <img
              src={product.image}
              alt={`${product.name} preview`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
      </Link>

      {/* Footer / Action Controls */}
      <div className="pt-5 mt-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <span>View Details</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>

        <div className="flex items-center gap-2">
          {product.website_url ? (
            <a
              href={product.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary/90 transition-colors shadow-sm"
            >
              <span>Visit Live App</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onOpenWaitlist(product)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/15 transition-colors cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{isBeta ? 'Join Beta' : 'Join Waitlist'}</span>
            </button>
          )}

          <Link
            href={`/contact?topic=${encodeURIComponent(product.name)}`}
            className="px-2.5 py-2 rounded-xl text-mist-2 hover:text-paper text-xs font-mono-tight transition-colors"
          >
            Inquire →
          </Link>
        </div>
      </div>
    </article>
  );
}
