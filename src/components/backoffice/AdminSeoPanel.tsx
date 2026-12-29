import { useState } from 'react';
import { Check, Copy, Download, Globe, Save, Search } from 'lucide-react';
import { SeoPageConfig } from '../../types';
import { Button, SectionKicker } from '../ui/Primitives';

interface AdminSeoPanelProps {
  pages: SeoPageConfig[];
  onSavePages: (next: SeoPageConfig[]) => void;
  onToast: (msg: string, tone?: 'neutral' | 'live' | 'danger') => void;
}

export function AdminSeoPanel({ pages, onSavePages, onToast }: AdminSeoPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(pages[0]?.id || 'home');
  const [drafts, setDrafts] = useState<SeoPageConfig[]>(pages);
  const [showTechnical, setShowTechnical] = useState<'serp' | 'jsonld' | 'sitemap'>('serp');

  const current = drafts.find((p) => p.id === selectedId) || drafts[0];

  const updateCurrent = (patch: Partial<SeoPageConfig>) => {
    setDrafts((prev) =>
      prev.map((item) =>
        item.id === current.id
          ? {
              ...item,
              ...patch,
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : item
      )
    );
  };

  const titleLen = current.title.length;
  const descLen = current.description.length;
  const titleGood = titleLen >= 30 && titleLen <= 60;
  const descGood = descLen >= 120 && descLen <= 160;

  const jsonLd = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Créalux Studio',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description: current.description,
      url: `https://crealux.studio${current.path}`,
      offers: {
        '@type': 'AggregateOffer',
        lowPrice: '19',
        highPrice: '89',
        priceCurrency: 'EUR',
      },
    },
    null,
    2
  );

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${drafts
    .filter((p) => p.indexable)
    .map(
      (p) =>
        `  <url>\n    <loc>https://crealux.studio${p.path}</loc>\n    <lastmod>${p.updatedAt}</lastmod>\n    <priority>${p.path === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>`;

  const handleSave = () => {
    onSavePages(drafts);
    if (current.id === 'home' && typeof document !== 'undefined') {
      document.title = current.title;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', current.description);
    }
    onToast(`SEO enregistré pour « ${current.routeLabel} ».`, 'live');
  };

  const handleDownloadSitemap = () => {
    const blob = new Blob([sitemapXml], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Fichier sitemap.xml téléchargé.', 'live');
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    onToast(`${label} copié.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <SectionKicker>Référencement naturel &amp; cartes sociales</SectionKicker>
          <p className="text-[13.5px] text-[var(--muted)] mt-0.5">
            Pilotez les balises &lt;title&gt;, méta-descriptions, aperçus OpenGraph, données
            JSON-LD et le sitemap XML de chaque page vitrine.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={handleSave}>
          <Save className="h-4 w-4" />
          Publier le SEO
        </Button>
      </div>

      {/* Page pills */}
      <div className="flex flex-wrap gap-2">
        {drafts.map((pg) => (
          <button
            key={pg.id}
            type="button"
            onClick={() => setSelectedId(pg.id)}
            className={`h-[36px] px-3.5 rounded-full border text-[12.5px] font-medium cursor-pointer inline-flex items-center gap-1.5 ${
              pg.id === current.id
                ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--page)]'
                : 'border-[var(--hair-strong)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                pg.indexable ? 'bg-[#25D366]' : 'bg-[var(--flag)]'
              }`}
              aria-hidden="true"
            />
            {pg.routeLabel}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: SEO editor */}
        <section className="xl:col-span-7 rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <SectionKicker>
              Page : {current.routeLabel} ({current.path})
            </SectionKicker>
            <label className="inline-flex items-center gap-2 text-[12px] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={current.indexable}
                onChange={(e) => updateCurrent({ indexable: e.target.checked })}
                className="h-4 w-4 accent-[var(--cta)]"
              />
              <span>Indexable (Google)</span>
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[12.5px] font-medium">Balise &lt;title&gt; &amp; og:title</label>
              <span
                className={`font-mono text-[11px] font-semibold ${
                  titleGood ? 'text-[#156436]' : 'text-[var(--flag)]'
                }`}
              >
                {titleLen} / 60 car.
              </span>
            </div>
            <input
              type="text"
              value={current.title}
              onChange={(e) => updateCurrent({ title: e.target.value })}
              className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px]"
            />
            <p className="text-[11px] text-[var(--muted)] mt-1">
              Idéal : 30 à 60 caractères pour éviter la troncature dans les résultats Google.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[12.5px] font-medium">
                Meta description &amp; og:description
              </label>
              <span
                className={`font-mono text-[11px] font-semibold ${
                  descGood ? 'text-[#156436]' : 'text-[var(--flag)]'
                }`}
              >
                {descLen} / 160 car.
              </span>
            </div>
            <textarea
              rows={3}
              value={current.description}
              onChange={(e) => updateCurrent({ description: e.target.value })}
              className="w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] p-3 text-[13.5px] leading-relaxed"
            />
            <p className="text-[11px] text-[var(--muted)] mt-1">
              Idéal : 120 à 160 caractères avec une proposition de valeur claire et actionnable.
            </p>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium mb-1">
              Image de partage social (OpenGraph / Twitter)
            </label>
            <input
              type="text"
              value={current.ogImage}
              onChange={(e) => updateCurrent({ ogImage: e.target.value })}
              className="h-[44px] w-full rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 font-mono text-[12px]"
            />
          </div>
        </section>

        {/* Right: Live previews & technical outputs */}
        <section className="xl:col-span-5 rounded-[18px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-1 rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] p-1">
            {(
              [
                ['serp', 'Google & OG'],
                ['jsonld', 'JSON-LD'],
                ['sitemap', 'Sitemap'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setShowTechnical(id)}
                className={`flex-1 h-[32px] rounded-[7px] text-[12px] font-medium cursor-pointer ${
                  showTechnical === id
                    ? 'bg-[var(--ink)] text-[var(--page)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {showTechnical === 'serp' && (
            <div className="space-y-4">
              {/* Google SERP Preview */}
              <div className="rounded-[12px] border border-[var(--hair)] bg-white p-4 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-[#4D5156] font-mono">
                  <Search className="h-3 w-3" />
                  <span>crealux.studio{current.path}</span>
                </div>
                <div className="text-[16px] font-medium text-[#1A0DAB] leading-snug">
                  {current.title || 'Titre de la page'}
                </div>
                <p className="text-[12.5px] text-[#4D5156] leading-relaxed">
                  {current.description || 'Meta description…'}
                </p>
              </div>

              {/* Social OpenGraph Preview */}
              <div className="space-y-1.5">
                <div className="font-mono text-[10px] uppercase text-[var(--muted)] flex items-center gap-1">
                  <Globe className="h-3 w-3" />
                  Aperçu partage WhatsApp / LinkedIn
                </div>
                <div className="rounded-[12px] border border-[var(--hair-strong)] overflow-hidden bg-[var(--page)]">
                  <div className="aspect-[16/9] w-full bg-[#241712] overflow-hidden">
                    <img
                      src={current.ogImage}
                      alt={current.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-0.5">
                    <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                      CREALUX.STUDIO
                    </div>
                    <div className="text-[13.5px] font-semibold text-[var(--ink)] line-clamp-1">
                      {current.title}
                    </div>
                    <div className="text-[12px] text-[var(--muted)] line-clamp-2">
                      {current.description}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showTechnical === 'jsonld' && (
            <div className="space-y-3">
              <pre className="rounded-[10px] border border-[var(--hair)] bg-[#1F1512] text-[#FBF5EE] p-3.5 text-[11px] font-mono overflow-x-auto max-h-[300px]">
                {jsonLd}
              </pre>
              <Button variant="ghost" size="sm" fullWidth onClick={() => handleCopy(jsonLd, 'JSON-LD')}>
                <Copy className="h-3.5 w-3.5" />
                Copier le script JSON-LD
              </Button>
            </div>
          )}

          {showTechnical === 'sitemap' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[12px] text-[#156436] font-mono">
                <Check className="h-3.5 w-3.5" />
                {drafts.filter((p) => p.indexable).length} / {drafts.length} pages indexables
              </div>
              <pre className="rounded-[10px] border border-[var(--hair)] bg-[#1F1512] text-[#FBF5EE] p-3.5 text-[11px] font-mono overflow-x-auto max-h-[260px]">
                {sitemapXml}
              </pre>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleCopy(sitemapXml, 'Sitemap')}>
                  <Copy className="h-3.5 w-3.5" />
                  Copier
                </Button>
                <Button variant="primary" size="sm" onClick={handleDownloadSitemap}>
                  <Download className="h-3.5 w-3.5" />
                  Télécharger .xml
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
