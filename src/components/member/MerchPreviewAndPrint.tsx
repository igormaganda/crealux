import { useState } from 'react';
import { Download, Eye, Check, FileText, Layers } from 'lucide-react';
import { BrandVersion } from '../../types';
import { IMAGES } from '../../data/crealuxData';
import {
  PRINT_SPECS,
  PrintSupportId,
  buildBatOverviewSvg,
  buildPrintReadySvg,
  hexToCmyk,
  triggerBatPngDownload,
  triggerBatSvgDownload,
  triggerPngDownload,
  triggerPrinterSheetTxtDownload,
  triggerSvgDownload,
} from '../../utils/printFileGenerator';
import { Button, ImageWithFallback, Modal, SectionKicker } from '../ui/Primitives';

interface MerchPreviewAndPrintProps {
  brand: BrandVersion;
  onToast: (msg: string) => void;
  justSavedVersion?: number | null;
}

const SUPPORT_LIST: {
  id: PrintSupportId;
  image: string;
}[] = [
  { id: 'totebag', image: IMAGES.supportTotebag },
  { id: 'tshirt', image: IMAGES.supportTshirt },
  { id: 'casquette', image: IMAGES.supportCap },
  { id: 'kakemono', image: IMAGES.supportKakemono },
];

export function MerchPreviewAndPrint({
  brand,
  onToast,
  justSavedVersion = null,
}: MerchPreviewAndPrintProps) {
  const [lockup, setLockup] = useState<'mark' | 'full'>('full');
  const [inkChoice, setInkChoice] = useState<'primary' | 'secondary'>('primary');
  const [blendMode, setBlendMode] = useState<'multiply' | 'normal'>('multiply');
  const [showGuides, setShowGuides] = useState(true);
  const [inspectId, setInspectId] = useState<PrintSupportId | null>(null);
  const [batModalOpen, setBatModalOpen] = useState(false);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const activeInk = inkChoice === 'primary' ? brand.primaryColor : brand.secondaryColor;
  const secondaryInk = inkChoice === 'primary' ? brand.secondaryColor : brand.primaryColor;
  const activeCmyk = hexToCmyk(activeInk);
  const monogram = (brand.monogramText || brand.name.slice(0, 2) || 'CX')
    .slice(0, 2)
    .toUpperCase();
  const hasLogo = brand.logoMode === 'upload' && Boolean(brand.logoDataUrl);

  const renderClientMark = (size: 'xs' | 'sm' | 'md' | 'lg' = 'md') => {
    const dim =
      size === 'xs'
        ? 'h-6 w-6 text-[9px]'
        : size === 'sm'
        ? 'h-9 w-9 text-[12px]'
        : size === 'lg'
        ? 'h-14 w-14 text-[20px]'
        : 'h-11 w-11 text-[15px]';

    if (hasLogo && brand.logoDataUrl) {
      return (
        <img
          src={brand.logoDataUrl}
          alt={`Logo ${brand.name}`}
          className={`${dim} object-contain rounded-[4px] ${
            blendMode === 'multiply' ? 'mix-blend-multiply' : 'bg-white/95 p-0.5 shadow-sm'
          }`}
        />
      );
    }

    return (
      <div
        className={`${dim} inline-flex items-center justify-center rounded-[7px] font-semibold tracking-[0.04em] text-[#FBF5EE] ${
          blendMode === 'multiply' ? 'opacity-92' : 'border border-black/10 shadow-sm'
        }`}
        style={{ backgroundColor: activeInk }}
      >
        {monogram}
      </div>
    );
  };

  const handleDownloadSvg = (id: PrintSupportId) => {
    triggerSvgDownload(id, brand, { showGuides, inkOverride: activeInk, lockup });
    onToast(`Fichier SVG prêt pour l’imprimeur téléchargé (${PRINT_SPECS[id].label}).`);
  };

  const handleDownloadPng = async (id: PrintSupportId) => {
    setExportingId(id);
    await triggerPngDownload(id, brand, { showGuides, inkOverride: activeInk, lockup });
    setExportingId(null);
    onToast(`Export PNG HD téléchargé (${PRINT_SPECS[id].label}).`);
  };

  const handleDownloadAllSvg = () => {
    (['totebag', 'tshirt', 'casquette', 'kakemono'] as PrintSupportId[]).forEach((id, index) => {
      window.setTimeout(() => {
        triggerSvgDownload(id, brand, { showGuides, inkOverride: activeInk, lockup });
      }, index * 200);
    });
    onToast('Pack de 4 fichiers SVG imprimeur généré (téléchargements échelonnés).');
  };

  const handleDownloadBatPng = async () => {
    setExportingId('bat');
    await triggerBatPngDownload(brand, { showGuides, inkOverride: activeInk, lockup });
    setExportingId(null);
    onToast('Planche BAT (4 supports) exportée en PNG HD.');
  };

  return (
    <section id="apercu-objets" className="space-y-6 pt-2 scroll-mt-20">
      {justSavedVersion === brand.version && (
        <div
          className="rounded-[10px] border border-[var(--live)]/40 bg-[var(--peach)]/55 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[var(--ink)]"
          role="status"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <Check className="h-4 w-4 text-[var(--live-text)] shrink-0" />
            Charte v{brand.version} appliquée sur vos 4 objets et fichiers d’impression.
          </span>
          <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
            {activeInk.toUpperCase()} · {activeCmyk.formatted}
          </span>
        </div>
      )}

      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-t border-[var(--hair)] pt-6">
        <div className="max-w-2xl">
          <SectionKicker>Aperçu sur objets & fichiers d’impression</SectionKicker>
          <h2 className="cx-h2 mt-1">
            {brand.name} (v{brand.version}) sur vos supports réels.
          </h2>
          <p className="mt-1 text-[14px] text-[var(--muted)]">
            Aperçu direct de votre {hasLogo ? 'logo importé' : 'monogramme'} sur tote bag, t-shirt,
            casquette et kakémono, avec gabarits prêts imprimeur (traits de coupe, fond perdu et
            conversion CMJN).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="inline-flex rounded-[8px] border border-[var(--hair-strong)] bg-[var(--panel)] p-0.5"
            role="group"
            aria-label="Style de marquage"
          >
            <button
              type="button"
              onClick={() => setLockup('full')}
              className={`h-[32px] px-3 rounded-[6px] text-[12px] font-medium cursor-pointer whitespace-nowrap ${
                lockup === 'full' ? 'bg-[var(--ink)] text-[var(--page)]' : 'text-[var(--muted)]'
              }`}
            >
              Logo + Nom
            </button>
            <button
              type="button"
              onClick={() => setLockup('mark')}
              className={`h-[32px] px-3 rounded-[6px] text-[12px] font-medium cursor-pointer whitespace-nowrap ${
                lockup === 'mark' ? 'bg-[var(--ink)] text-[var(--page)]' : 'text-[var(--muted)]'
              }`}
            >
              Symbole seul
            </button>
          </div>

          <div
            className="inline-flex rounded-[8px] border border-[var(--hair-strong)] bg-[var(--panel)] p-0.5"
            role="group"
            aria-label="Rendu du logo"
          >
            <button
              type="button"
              onClick={() => setBlendMode('multiply')}
              className={`h-[32px] px-2.5 rounded-[6px] text-[12px] font-medium cursor-pointer whitespace-nowrap ${
                blendMode === 'multiply'
                  ? 'bg-[var(--hover)] text-[var(--ink)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              Tissu
            </button>
            <button
              type="button"
              onClick={() => setBlendMode('normal')}
              className={`h-[32px] px-2.5 rounded-[6px] text-[12px] font-medium cursor-pointer whitespace-nowrap ${
                blendMode === 'normal'
                  ? 'bg-[var(--hover)] text-[var(--ink)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              Sur fond blanc
            </button>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--hair-strong)] bg-[var(--panel)] px-2 h-[38px]">
            <button
              type="button"
              onClick={() => setInkChoice('primary')}
              aria-label={`Utiliser couleur principale ${brand.primaryColor}`}
              className={`h-6 w-6 rounded-[4px] border cursor-pointer ${
                inkChoice === 'primary'
                  ? 'border-[var(--ink)] ring-1 ring-[var(--live)]'
                  : 'border-[var(--hair-strong)]'
              }`}
              style={{ backgroundColor: brand.primaryColor }}
            />
            <button
              type="button"
              onClick={() => setInkChoice('secondary')}
              aria-label={`Utiliser couleur secondaire ${brand.secondaryColor}`}
              className={`h-6 w-6 rounded-[4px] border cursor-pointer ${
                inkChoice === 'secondary'
                  ? 'border-[var(--ink)] ring-1 ring-[var(--live)]'
                  : 'border-[var(--hair-strong)]'
              }`}
              style={{ backgroundColor: brand.secondaryColor }}
            />
          </div>
        </div>
      </div>

      {/* Live Preview Grid on Real Objects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SUPPORT_LIST.map(({ id, image }) => {
          const spec = PRINT_SPECS[id];
          return (
            <article
              key={id}
              className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-hidden flex flex-col justify-between"
            >
              <div className="relative aspect-square w-full border-b border-[var(--hair)] bg-[var(--surface-soft)] overflow-hidden">
                <ImageWithFallback
                  src={image}
                  alt={`${spec.label} avec le logo ${brand.name}`}
                  className="h-full w-full object-cover"
                  fallbackTitle={spec.label}
                />

                {/* Tote bag: centered cleanly on cotton body (y: 45–89%, x: 29–71%) */}
                {id === 'totebag' && (
                  <div className="pointer-events-none absolute top-[66%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 select-none">
                    {renderClientMark('md')}
                    {lockup === 'full' && (
                      <div className="text-center leading-tight" style={{ color: activeInk }}>
                        <div className="text-[11px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap max-w-[116px] truncate">
                          {brand.name}
                        </div>
                        <div className="font-mono text-[8px] tracking-[0.16em] uppercase opacity-75">
                          {brand.city}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* T-shirt: aligned with the folded chest plane angle (+20deg) */}
                {id === 'tshirt' && (
                  <div
                    className="pointer-events-none absolute top-[50%] left-[47%] flex flex-col items-center gap-1 select-none"
                    style={{
                      transform: 'translate(-50%, -50%) rotate(20deg) skewX(-16deg) scaleY(0.84)',
                    }}
                  >
                    {renderClientMark('sm')}
                    {lockup === 'full' && (
                      <div
                        className="text-[8px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap max-w-[100px] truncate"
                        style={{ color: activeInk }}
                      >
                        {brand.name}
                      </div>
                    )}
                  </div>
                )}

                {/* Casquette: aligned onto front-right embroidered panel */}
                {id === 'casquette' && (
                  <div
                    className="pointer-events-none absolute top-[43%] left-[58%] flex flex-col items-center gap-0.5 select-none"
                    style={{ transform: 'translate(-50%, -50%) rotate(-6deg)' }}
                  >
                    {renderClientMark('sm')}
                    {lockup === 'full' && (
                      <div
                        className="font-mono text-[6.5px] font-semibold tracking-[0.14em] uppercase"
                        style={{ color: activeInk }}
                      >
                        {brand.city}
                      </div>
                    )}
                  </div>
                )}

                {/* Kakémono: live miniature banner mapped exactly onto stand rectangle in square crop */}
                {id === 'kakemono' && (
                  <div
                    className="pointer-events-none absolute top-[10%] left-1/2 -translate-x-1/2 w-[27.4%] h-[61.3%] flex flex-col overflow-hidden border border-black/15 shadow-sm select-none"
                    style={{ backgroundColor: '#FBF5EE' }}
                  >
                    <div
                      className="flex flex-col items-center justify-center gap-1 px-1 py-2.5 flex-[0.46]"
                      style={{ backgroundColor: activeInk }}
                    >
                      {hasLogo && brand.logoDataUrl ? (
                        <div className="bg-white rounded-[3px] p-0.5">
                          <img
                            src={brand.logoDataUrl}
                            alt={`Logo ${brand.name}`}
                            className="h-5 w-5 object-contain"
                          />
                        </div>
                      ) : (
                        <div
                          className="h-5 w-5 rounded-[3px] flex items-center justify-center font-bold text-[8px] text-[#FBF5EE]"
                          style={{ backgroundColor: secondaryInk }}
                        >
                          {monogram}
                        </div>
                      )}
                      <div className="text-[6.2px] font-semibold uppercase tracking-[0.06em] text-[#FBF5EE] text-center leading-tight line-clamp-2 w-full">
                        {brand.name}
                      </div>
                    </div>
                    <div
                      className="h-2.5 w-full"
                      style={{ backgroundColor: secondaryInk }}
                    />
                    <div className="flex-1 flex flex-col justify-between p-1.5 text-left">
                      <div
                        className="text-[6px] font-bold leading-tight"
                        style={{ color: activeInk }}
                      >
                        Votre marque, en grand.
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-0.5">
                          <span
                            className="h-1.5 w-1.5 rounded-[1px]"
                            style={{ backgroundColor: activeInk }}
                          />
                          <span
                            className="h-1.5 w-1.5 rounded-[1px]"
                            style={{ backgroundColor: secondaryInk }}
                          />
                        </div>
                        <div className="font-mono text-[4.8px] uppercase tracking-[0.08em] text-[#6B5A52] truncate">
                          {brand.city}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 flex flex-col justify-between gap-3 flex-1">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[var(--ink)]">{spec.label}</h3>
                    <span className="cx-mono-data text-[11px] text-[var(--muted)]">
                      {spec.dimensionsMm}
                    </span>
                  </div>
                  <div className="text-[12px] text-[var(--muted)] mt-1">{spec.technique}</div>
                </div>

                <div className="pt-3 border-t border-[var(--hair)] space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleDownloadSvg(id)}
                    >
                      <Download className="h-3.5 w-3.5" />
                      SVG
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={exportingId === id}
                      onClick={() => handleDownloadPng(id)}
                    >
                      <Download className="h-3.5 w-3.5" />
                      {exportingId === id ? '…' : 'PNG HD'}
                    </Button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectId(id)}
                    className="w-full h-[32px] inline-flex items-center justify-center gap-1.5 text-[12px] font-mono text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Voir gabarit imprimeur
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Print Specs & Full BAT Control Bar */}
      <div className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[var(--muted)]">
            <label className="inline-flex items-center gap-2 text-[var(--ink)] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={showGuides}
                onChange={(e) => setShowGuides(e.target.checked)}
                className="h-4 w-4 accent-[var(--live)]"
              />
              Inclure traits de coupe, fond perdu et palette imprimeur
            </label>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
              <Check className="h-3.5 w-3.5 text-[var(--live-text)]" />
              {activeCmyk.formatted}
            </span>
          </div>
          <span className="font-mono text-[11px] uppercase text-[var(--muted)]">
            Prêt sérigraphie · broderie · roll-up
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--hair)]">
          <Button variant="primary" size="sm" onClick={() => setBatModalOpen(true)}>
            <Layers className="h-3.5 w-3.5" />
            Planche BAT (4 supports)
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDownloadAllSvg}>
            <Download className="h-3.5 w-3.5" />
            Tout télécharger (4 SVG)
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              triggerPrinterSheetTxtDownload(brand, { showGuides, inkOverride: activeInk, lockup });
              onToast('Fiche technique imprimeur (.txt) téléchargée.');
            }}
          >
            <FileText className="h-3.5 w-3.5" />
            Fiche imprimeur (.txt)
          </Button>
        </div>
      </div>

      {/* Individual Print Sheet Inspector Modal */}
      <Modal
        open={Boolean(inspectId)}
        title={inspectId ? `Gabarit imprimeur — ${PRINT_SPECS[inspectId].label}` : ''}
        onClose={() => setInspectId(null)}
        maxWidth="max-w-xl"
      >
        {inspectId && (() => {
          const spec = PRINT_SPECS[inspectId];
          const svgMarkup = buildPrintReadySvg(inspectId, brand, {
            showGuides,
            inkOverride: activeInk,
            lockup,
          });
          const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
          return (
            <div className="space-y-4">
              <div className="rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] p-4 flex items-center justify-center max-h-[420px] overflow-auto">
                <img
                  src={svgUrl}
                  alt={`Planche d’impression ${spec.label}`}
                  className="max-h-[360px] w-auto rounded-[4px] border border-[var(--hair)] bg-white"
                />
              </div>

              <dl className="grid grid-cols-2 gap-3 text-[13px] border-t border-[var(--hair)] pt-4">
                <div>
                  <dt className="font-mono text-[10px] uppercase text-[var(--muted)]">Dimensions</dt>
                  <dd className="cx-mono-data text-[var(--ink)]">{spec.dimensionsMm}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase text-[var(--muted)]">Fond perdu</dt>
                  <dd className="cx-mono-data text-[var(--ink)]">{spec.bleedMm}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase text-[var(--muted)]">Profil & encre</dt>
                  <dd className="font-mono text-[12px] text-[var(--ink)]">
                    {spec.colorSpace} · {activeCmyk.formatted}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase text-[var(--muted)]">Technique</dt>
                  <dd className="text-[var(--ink)]">{spec.technique}</dd>
                </div>
              </dl>

              <p className="text-[12px] text-[var(--muted)]">
                {spec.notes}. {spec.printerTip}
              </p>

              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[var(--hair)]">
                <Button variant="ghost" size="md" onClick={() => handleDownloadPng(inspectId)}>
                  <Download className="h-4 w-4" />
                  Exporter PNG HD
                </Button>
                <Button variant="primary" size="md" onClick={() => handleDownloadSvg(inspectId)}>
                  <Download className="h-4 w-4" />
                  Télécharger SVG
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Complete 4-up BAT Proof Sheet Modal */}
      <Modal
        open={batModalOpen}
        title={`Planche BAT — ${brand.name} (v${brand.version})`}
        onClose={() => setBatModalOpen(false)}
        maxWidth="max-w-4xl"
      >
        {batModalOpen && (() => {
          const batSvg = buildBatOverviewSvg(brand, {
            showGuides,
            inkOverride: activeInk,
            lockup,
          });
          const batUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(batSvg)}`;
          return (
            <div className="space-y-4">
              <div className="rounded-[10px] border border-[var(--hair-strong)] bg-[var(--page)] p-3 overflow-auto">
                <img
                  src={batUrl}
                  alt={`Planche BAT complète 4 supports pour ${brand.name}`}
                  className="w-full h-auto rounded-[6px] border border-[var(--hair)] bg-white"
                />
              </div>
              <p className="text-[12px] text-[var(--muted)]">
                Cette planche regroupe vos 4 fichiers (tote bag, t-shirt, casquette et kakémono),
                vos teintes HEX et CMJN indicatives, les marges de coupe et un encart de validation
                pour l’atelier d’impression.
              </p>
              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[var(--hair)]">
                <Button
                  variant="ghost"
                  size="md"
                  disabled={exportingId === 'bat'}
                  onClick={handleDownloadBatPng}
                >
                  <Download className="h-4 w-4" />
                  {exportingId === 'bat' ? 'Export…' : 'Télécharger BAT (PNG HD)'}
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    triggerBatSvgDownload(brand, { showGuides, inkOverride: activeInk, lockup });
                    onToast('Planche BAT (4 supports) téléchargée en SVG.');
                  }}
                >
                  <Download className="h-4 w-4" />
                  Télécharger BAT (SVG)
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </section>
  );
}
