'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Briefcase, Calendar, Sparkles, Tag, X, FolderSearch, ArrowRight, Images } from 'lucide-react';
import type { Project } from '@/types/project';
import type { Service } from '@/types/service';
import { SERVICE_CATEGORIES } from '@/lib/data/services';
import PremiumCard from '@/components/ui/PremiumCard';
import Reveal from '@/components/ui/Reveal';
import GlassCard from '@/components/ui/GlassCard';
import { normalizeSlug } from '@/lib/slug';
import { getProjectCardImage } from '@/lib/project-card-image';
import { extractUniqueCompanies, getProjectCompany } from '@/lib/project-company';

const FALLBACK_CATEGORIES = [...SERVICE_CATEGORIES];

interface ProjectsFilterProps {
  projects: Project[];
  services: Service[];
}

function cleanImageUrl(url?: string): string {
  if (!url) return '/img/card1.png';
  return url.replace(/\?w=\d+/, '');
}

export default function ProjectsFilter({
  projects,
  services,
}: ProjectsFilterProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedCompany, setSelectedCompany] = useState('All');

  const companies = useMemo(
    () =>
      extractUniqueCompanies(
        projects as Array<{ case_study?: Record<string, unknown> | null }>
      ),
    [projects]
  );

  const categories = useMemo(() => {
    const fromServices = services.map((s) => s.title);
    const titles = fromServices.length > 0 ? fromServices : FALLBACK_CATEGORIES;
    return ['All', 'Featured', ...titles];
  }, [services]);

  const filteredProjects = useMemo(() => {
    let result = projects;

    if (category === 'Featured') {
      result = result.filter((p) => p.featured);
    } else if (category !== 'All') {
      const catLower = category.toLowerCase();
      const isWebCategory =
        catLower.includes('website') || catLower.includes('web development');

      result = result.filter((p) => {
        const pCat = (
          typeof (p.case_study as Record<string, unknown> | undefined)?.category === 'string'
            ? ((p.case_study as Record<string, unknown>).category as string)
            : ''
        ).toLowerCase();
        const pType = (
          p.project_type ||
          (typeof (p.case_study as Record<string, unknown> | undefined)?.project_type === 'string'
            ? ((p.case_study as Record<string, unknown>).project_type as string)
            : '')
        ).toLowerCase();

        if (isWebCategory) {
          return (
            pCat.includes('website') ||
            pCat.includes('web development') ||
            pType.includes('website') ||
            pType.includes('web development') ||
            Boolean(
              p.tags?.some((tag) => {
                const t = tag.toLowerCase();
                return t.includes('website') || t.includes('web development');
              })
            )
          );
        }

        return (
          pCat === catLower ||
          pType === catLower ||
          Boolean(p.tags?.some((tag) => tag.toLowerCase() === catLower))
        );
      });
    }

    if (selectedCompany !== 'All') {
      result = result.filter(
        (p) =>
          getProjectCompany(
            p as { case_study?: Record<string, unknown> | null }
          ) === selectedCompany
      );
    }

    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.role?.toLowerCase().includes(q) ||
          getProjectCompany(
            p as { case_study?: Record<string, unknown> | null }
          )
            .toLowerCase()
            .includes(q) ||
          p.tags?.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    return result;
  }, [projects, category, selectedCompany, query]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
      {/* ── Left-Hand Filter Sidebar ── */}
      <Reveal>
        <aside className="glass rounded-2xl p-4 sm:p-5 border border-(--line) flex flex-col gap-5 shadow-xl lg:sticky lg:top-24">
          {/* Search Input */}
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-mist-2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects..."
              className="w-full pl-10 pr-9 py-2 rounded-xl bg-ink/60 border border-(--line) text-xs text-paper placeholder:text-mist-2 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-mist-2 hover:text-paper hover:bg-white/5 transition-colors cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Pills (Left Column) */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono-tight uppercase tracking-wider text-mist-2 block">
              Category
            </span>
            <div className="flex flex-wrap lg:flex-col gap-1.5">
              {categories.map((cat) => {
                const isActive = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-primary text-white shadow-md shadow-primary/25 border border-primary'
                        : 'bg-white/[0.03] border border-(--line) text-mist-1 hover:text-paper hover:border-primary/40'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Company Filter */}
          {companies.length > 0 && (
            <div className="space-y-2 pt-3 border-t border-(--line)/50">
              <span className="text-[11px] font-mono-tight uppercase tracking-wider text-mist-2 block">
                Company
              </span>
              <div className="flex flex-wrap gap-1.5">
                {['All', ...companies].map((comp) => {
                  const isActive = selectedCompany === comp;
                  return (
                    <button
                      key={comp}
                      type="button"
                      onClick={() => setSelectedCompany(comp)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                        isActive
                          ? 'bg-secondary/20 text-secondary border border-secondary/40'
                          : 'bg-white/5 border border-(--line) text-mist-2 hover:text-paper hover:border-secondary/30'
                      }`}
                    >
                      {comp}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dedicated Gallery Link */}
          <div className="pt-3 border-t border-(--line)/50">
            <Link
              href="/gallery"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 text-xs font-medium transition-colors"
            >
              <Images className="w-4 h-4" />
              Open Visual Gallery
            </Link>
          </div>
        </aside>
      </Reveal>

      {/* ── Right-Hand Projects Grid ── */}
      <div className="space-y-6 min-w-0">

      {/* ── Meta Results Row ── */}
      <div className="flex items-center justify-between px-1">
        <p className="font-mono-tight text-xs text-mist-2">
          Showing <span className="text-paper font-semibold">{filteredProjects.length}</span>{' '}
          {filteredProjects.length === 1 ? 'project' : 'projects'}
          {category !== 'All' ? ` in ${category}` : ''}
          {query ? ` matching "${query}"` : ''}
        </p>

        {(query || category !== 'All') && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-mono-tight text-secondary hover:text-secondary/80 transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* ── Grid or Empty State ── */}
      {filteredProjects.length === 0 ? (
        <Reveal>
          <GlassCard
            hover={false}
            className="p-12 md:p-16 text-center space-y-4 max-w-xl mx-auto my-12 border border-(--line)"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-secondary mx-auto shadow-inner">
              <FolderSearch className="w-7 h-7 text-secondary" />
            </div>
            <h3 className="font-display text-xl font-semibold text-paper">
              No Projects Found
            </h3>
            <p className="text-sm text-mist-1 max-w-md mx-auto leading-relaxed">
              We couldn&apos;t find any projects matching your current search or category filter. Try clearing filters or using different keywords.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={clearFilters}
                className="btn-glow inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white text-xs font-medium hover:brightness-110 transition-all cursor-pointer shadow-md shadow-primary/20"
              >
                <span>Reset Filters</span>
              </button>
            </div>
          </GlassCard>
        </Reveal>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredProjects.map((project, index) => {
            const firstTag = project.tags?.[0];
            const badgeLabel = project.featured
              ? 'Featured'
              : firstTag || 'Project';

            const cardImageSrc = getProjectCardImage(project);

            return (
              <Reveal key={project.id} index={index}>
                <Link
                  href={`/projects/${normalizeSlug(project.slug)}`}
                  className="group block h-full"
                >
                  <PremiumCard
                    imageSrc={cardImageSrc}
                    imageAlt={project.title}
                    badge={badgeLabel}
                    title={project.title}
                    subtitle={project.role}
                    description={project.description}
                    primaryMetric={project.duration || 'View →'}
                    bottomSpecs={[
                      {
                        icon: <Briefcase className="w-3.5 h-3.5" />,
                        label: project.role || 'Product Design',
                      },
                      {
                        icon: <Calendar className="w-3.5 h-3.5" />,
                        label: project.duration || '—',
                      },
                      {
                        icon: <Tag className="w-3.5 h-3.5" />,
                        label: firstTag || 'Project',
                      },
                    ]}
                    hoverBadge={{
                      icon: <Sparkles className="w-3.5 h-3.5" />,
                      label: firstTag || 'Project',
                    }}
                    hoverMetrics={[
                      {
                        icon: <Calendar className="w-3.5 h-3.5" />,
                        label: project.duration || '—',
                      },
                      {
                        icon: <Briefcase className="w-3.5 h-3.5" />,
                        label: project.role || 'Product Design',
                      },
                      {
                        icon: <Tag className="w-3.5 h-3.5" />,
                        label: firstTag
                          ? `${project.tags?.length || 0} tags`
                          : 'Project',
                      },
                    ]}
                    tags={project.tags || []}
                    ctaLabel="View Case Study"
                  />
                </Link>
              </Reveal>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
