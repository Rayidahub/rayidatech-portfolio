'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Bell, Check, X, ArrowUpRight } from 'lucide-react';
import type { EcosystemProduct } from '@/types/ecosystem-product';
import { formatProductStatus, getProductBadge } from '@/lib/products';

interface ProductPublicCardProps {
  product: EcosystemProduct;
  onOpenWaitlist: (product: EcosystemProduct) => void;
}

export default function ProductPublicCard({ product, onOpenWaitlist }: ProductPublicCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const statusInfo = formatProductStatus(product.status);
  const formattedDate = product.launch_date
    ? new Date(product.launch_date).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      })
    : null;
  const isLive = product.status === 'live';
  const isBeta = product.status === 'beta';
  const badgeLabel = getProductBadge(product);

  const isIconImage = Boolean(
    product.emoji && (/^https?:\/\//i.test(product.emoji) || product.emoji.startsWith('/'))
  );

  return (
    <>
      <article
        onClick={() => setShowDetails(true)}
        className="glass rounded-2xl p-6 sm:p-7 flex flex-col justify-between group hover:-translate-y-1 transition-all duration-300 relative overflow-hidden cursor-pointer"
      >
        <div className="space-y-4">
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
        </div>

        {/* Footer / Action Controls */}
        <div
          className="pt-5 mt-5 flex flex-wrap items-center justify-between gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setShowDetails(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-2">
            {product.website_url ? (
              <Link
                href={product.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary/90 transition-colors shadow-sm"
              >
                <span>Visit App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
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

      {/* Product Details Modal */}
      {showDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setShowDetails(false)}
        >
          <div
            className="bg-[var(--ink-deep)] rounded-2xl w-full max-w-2xl max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6 text-paper"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl bg-[var(--ink)] overflow-hidden shrink-0">
                  {isIconImage ? (
                    <img src={product.emoji!} alt={product.name} className="w-full h-full object-contain p-1.5" />
                  ) : (
                    product.emoji || '🚀'
                  )}
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-paper">{product.name}</h3>
                  {product.tagline && (
                    <p className="text-sm text-primary font-medium mt-0.5">{product.tagline}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="p-2 rounded-xl text-mist-2 hover:text-paper hover:bg-black/5 cursor-pointer"
                aria-label="Close product details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {product.image && (
              <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-[var(--ink)]">
                <img
                  src={product.image}
                  alt={`${product.name} showcase`}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <p className="text-sm sm:text-base text-mist-1 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>

            {product.features && product.features.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-mono-tight uppercase tracking-wider text-mist-2">
                  Key Capabilities
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {product.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-mist-1">
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-mono-tight text-mist-2">
                {isLive
                  ? '● Available to Public'
                  : formattedDate
                    ? `Target Launch: ${formattedDate}`
                    : 'Roadmap Milestone'}
              </span>
              <div className="flex items-center gap-2.5">
                {product.website_url ? (
                  <Link
                    href={product.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary/90 transition-colors"
                  >
                    <span>Visit App</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowDetails(false);
                      onOpenWaitlist(product);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>{isBeta ? 'Join Beta' : 'Join Waitlist'}</span>
                  </button>
                )}
                <Link
                  href={`/contact?topic=${encodeURIComponent(product.name)}`}
                  className="px-4 py-2.5 rounded-xl bg-[var(--ink)] text-xs font-semibold text-paper hover:bg-black/5 transition-colors"
                >
                  Inquire →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
