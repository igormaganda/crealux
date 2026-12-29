import { useState } from 'react';
import { CalendarPlus, Check, Table2 } from 'lucide-react';
import { AppRoute, PlanItem, VerticalId } from '../../types';
import { VERTICALS } from '../../data/crealuxData';
import { Button, PricePair, SectionKicker } from '../ui/Primitives';
import { EngagementSignalsStrip, SocialBrandGlyph, SocialGlyphId } from './SocialEcosystemSection';

interface RegistreViewProps {
  plans: PlanItem[];
  onNavigate: (route: AppRoute) => void;
  onLaunchCampaign?: () => void;
}

const SECTOR_OPTIONS: { id: VerticalId; label: string }[] = [
  { id: 'beaute', label: 'Beauté' },
  { id: 'mode', label: 'Mode' },
  { id: 'associations', label: 'Associations' },
  { id: 'commerces', label: 'Commerces' },
];

const PACK_GLYPHS: SocialGlyphId[] = ['facebook', 'instagram', 'tiktok', 'linkedin'];

export function RegistreView({ plans, onNavigate, onLaunchCampaign }: RegistreViewProps) {
  const [selectedSector, setSelectedSector] = useState<VerticalId>('beaute');
  const [showFullTable, setShowFullTable] = useState(false);

  const sectorPlans = plans.filter((p) => p.vertical === selectedSector);

  return (
    <div className="bg-[var(--page)] text-[var(--ink)]">
      {/* Header */}
      <section className="border-b border-[var(--hair)]">
        <div className="cx-container py-[50px] sm:py-[50px]">
          <SectionKicker>Tarifs par pack · Zéro devis flou</SectionKicker>
          <h1 className="cx-hero-title mt-3">
            Fini les devis qui doublent.
            <br />
            Choisissez votre pack en <span className="cx-hl">un coup d’œil</span>.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] text-[var(--muted)] leading-relaxed">
            Trois packs clairs adaptés à votre secteur, affichés en € et en FCFA. Validation humaine
            et formats réseaux sociaux inclus — prix affiché = prix payé.
          </p>

          <div className="mt-5">
            <EngagementSignalsStrip variant="light" />
          </div>

          <div className="mt-6 rounded-[14px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[14px] text-[var(--ink)]">
              <span className="font-mono text-[12px] uppercase text-[var(--live-text)] mr-2">
                Fondateurs
              </span>
              −30 % pendant 6 mois sur les 20 premières inscriptions actives.
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="cx-mono-data text-[13px] text-[var(--muted)] shrink-0">
                13 / 20 places attribuées
              </span>
              {onLaunchCampaign && (
                <Button variant="ghost" size="sm" onClick={onLaunchCampaign}>
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Lancer une campagne
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Pack comparison by sector */}
      <section className="cx-container py-10 sm:py-[50px] space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {SECTOR_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedSector(opt.id)}
                className={`h-[40px] px-4 rounded-full border text-[13px] whitespace-nowrap cursor-pointer ${
                  selectedSector === opt.id
                    ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--page)] font-medium'
                    : 'border-[var(--hair-strong)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowFullTable((v) => !v)}
            className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer self-start sm:self-auto"
          >
            <Table2 className="h-4 w-4" />
            {showFullTable ? 'Masquer le registre des 12 plans' : 'Voir le registre complet (12 plans)'}
          </button>
        </div>

        {/* 3 Pack cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {sectorPlans.map((plan) => {
            const isPopular = Boolean(plan.popular);
            const activeGlyphs = PACK_GLYPHS.slice(0, Math.min(plan.channels, 4));
            return (
              <div
                key={plan.id}
                className={`rounded-[22px] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-shadow ${
                  isPopular
                    ? 'text-[#FBF5EE] border border-[var(--cta)]/50 shadow-lg'
                    : 'bg-[var(--panel)] text-[var(--ink)] border border-[var(--hair-strong)]'
                }`}
                style={
                  isPopular
                    ? {
                        background:
                          'radial-gradient(circle at 90% 10%, rgba(255,106,43,0.22), transparent 45%), linear-gradient(160deg, #2D1728 0%, #241712 100%)',
                      }
                    : undefined
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span
                        className={`font-mono text-[10.5px] uppercase tracking-[0.06em] ${
                          isPopular ? 'text-[#FFBE94]' : 'text-[var(--muted)]'
                        }`}
                      >
                        Pack {VERTICALS[plan.vertical].label}
                      </span>
                      <h2 className="text-[22px] font-bold mt-0.5">{plan.name}</h2>
                    </div>
                    {isPopular && (
                      <span className="rounded-full bg-[var(--cta)] px-3 py-1 font-mono text-[10px] uppercase font-semibold text-white">
                        Populaire
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-2 text-[13.5px] leading-relaxed ${
                      isPopular ? 'text-[#FBF5EE]/75' : 'text-[var(--muted)]'
                    }`}
                  >
                    {plan.tagline}
                  </p>

                  <div
                    className={`mt-5 pb-5 border-b ${
                      isPopular ? 'border-white/15' : 'border-[var(--hair)]'
                    }`}
                  >
                    <PricePair
                      eur={plan.priceEur}
                      fcfa={plan.priceFcfa}
                      stacked
                      size="lg"
                      inverted={isPopular}
                    />
                  </div>

                  {/* Social glyphs included in this pack */}
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] uppercase ${
                        isPopular ? 'text-[#FBF5EE]/70' : 'text-[var(--muted)]'
                      }`}
                    >
                      {plan.channels} réseaux inclus
                    </span>
                    <div className="flex items-center -space-x-1.5">
                      {activeGlyphs.map((gid) => (
                        <span
                          key={gid}
                          className={`h-6 w-6 rounded-full flex items-center justify-center border ${
                            isPopular
                              ? 'bg-white/10 border-white/20'
                              : 'bg-[var(--page)] border-[var(--hair)]'
                          }`}
                        >
                          <SocialBrandGlyph id={gid} className="h-3.5 w-3.5" />
                        </span>
                      ))}
                    </div>
                  </div>

                  <ul
                    className={`mt-4 space-y-2.5 text-[13.5px] ${
                      isPopular ? 'text-[#FBF5EE]/90' : 'text-[var(--ink)]'
                    }`}
                  >
                    <li className="flex items-center gap-2">
                      <Check className={`h-4 w-4 shrink-0 ${isPopular ? 'text-[#FF9E70]' : 'text-[var(--cta)]'}`} />
                      <span><strong>{plan.postsPerMonth}</strong> publications / mois</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className={`h-4 w-4 shrink-0 ${isPopular ? 'text-[#FF9E70]' : 'text-[var(--cta)]'}`} />
                      <span><strong>{plan.marronniersIncluded}</strong> marronniers locaux sourcés</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className={`h-4 w-4 shrink-0 ${isPopular ? 'text-[#FF9E70]' : 'text-[var(--cta)]'}`} />
                      <span><strong>{plan.campaigns}</strong> campagnes multi-plateformes / mois</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className={`h-4 w-4 shrink-0 ${isPopular ? 'text-[#FF9E70]' : 'text-[var(--cta)]'}`} />
                      <span>Validation WhatsApp / Telegram incluse</span>
                    </li>
                  </ul>
                </div>

                <Button
                  variant={isPopular ? 'primary' : 'ghost'}
                  size="md"
                  fullWidth
                  onClick={() =>
                    onNavigate({
                      zone: 'front',
                      page: 'checkout',
                      vertical: plan.vertical,
                      pack: plan.pack,
                    })
                  }
                >
                  Choisir {plan.name}
                </Button>
              </div>
            );
          })}
        </div>

        {/* Optional full 12-plan registry table */}
        {showFullTable && (
          <div className="pt-4 space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--muted)]">
              Registre complet des 12 combinaisons
            </div>
            <div className="hidden md:block rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--hair-strong)] font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--muted)]">
                    <th className="py-3.5 px-4 font-medium">Secteur</th>
                    <th className="py-3.5 px-4 font-medium">Formule</th>
                    <th className="py-3.5 px-4 font-medium">Prix € / FCFA</th>
                    <th className="py-3.5 px-4 font-medium text-right">Posts/mois</th>
                    <th className="py-3.5 px-4 font-medium text-right">Marronniers</th>
                    <th className="py-3.5 px-4 font-medium text-right">Réseaux</th>
                    <th className="py-3.5 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((plan) => (
                    <tr
                      key={plan.id}
                      className="border-b border-[var(--hair)] last:border-b-0 h-[54px] hover:bg-[var(--hover)]"
                    >
                      <td className="px-4 font-mono text-[12px] uppercase text-[var(--muted)]">
                        {VERTICALS[plan.vertical].label}
                      </td>
                      <td className="px-4 font-medium text-[14px]">
                        {plan.name}
                        {plan.popular && (
                          <span className="ml-2 font-mono text-[10px] uppercase text-[var(--live-text)]">
                            POPULAIRE
                          </span>
                        )}
                      </td>
                      <td className="px-4">
                        <PricePair eur={plan.priceEur} fcfa={plan.priceFcfa} size="sm" suffix="" />
                      </td>
                      <td className="px-4 text-right cx-mono-data text-[13px]">{plan.postsPerMonth}</td>
                      <td className="px-4 text-right cx-mono-data text-[13px]">{plan.marronniersIncluded}</td>
                      <td className="px-4 text-right cx-mono-data text-[13px]">{plan.channels}</td>
                      <td className="px-4 text-right">
                        <Button
                          variant={plan.popular ? 'primary' : 'ghost'}
                          size="sm"
                          onClick={() =>
                            onNavigate({
                              zone: 'front',
                              page: 'checkout',
                              vertical: plan.vertical,
                              pack: plan.pack,
                            })
                          }
                        >
                          Choisir
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-2.5">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                      {VERTICALS[plan.vertical].label}
                    </div>
                    <div className="text-[14px] font-semibold">{plan.name}</div>
                    <PricePair eur={plan.priceEur} fcfa={plan.priceFcfa} size="sm" suffix="" />
                  </div>
                  <Button
                    variant={plan.popular ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() =>
                      onNavigate({
                        zone: 'front',
                        page: 'checkout',
                        vertical: plan.vertical,
                        pack: plan.pack,
                      })
                    }
                  >
                    Choisir
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
