import { useState } from 'react';
import { Upload, Trash2, Check, Edit3 } from 'lucide-react';
import {
  BrandAsset,
  BrandVersion,
  MarronnierPost,
  MessagingSettings,
  PlanningEvent,
  TimezoneId,
  ViewDataState,
} from '../../types';
import { TIMEZONE_LABELS, IMAGES } from '../../data/crealuxData';
import {
  BrandLogoMark,
  Button,
  EmptyBlock,
  ErrorBlock,
  ImageWithFallback,
  SectionKicker,
} from '../ui/Primitives';
import { MerchPreviewAndPrint } from './MerchPreviewAndPrint';

interface BrandKitViewProps {
  versions: BrandVersion[];
  assets: BrandAsset[];
  posts?: MarronnierPost[];
  events?: PlanningEvent[];
  messaging?: MessagingSettings;
  viewState: ViewDataState;
  onRetry: () => void;
  onSaveVersion: (v: Omit<BrandVersion, 'version' | 'savedAt'>) => void;
  onAddAsset: (asset: BrandAsset) => void;
  onDeleteAsset: (id: string) => void;
  onToast: (msg: string) => void;
  onGoToMarronniers: () => void;
}

export function BrandKitView({
  versions,
  assets,
  posts,
  events,
  messaging,
  viewState,
  onRetry,
  onSaveVersion,
  onAddAsset,
  onDeleteAsset,
  onToast,
  onGoToMarronniers,
}: BrandKitViewProps) {
  const latest = versions[0];
  const [selectedVersion, setSelectedVersion] = useState<number>(latest.version);
  const [justSavedVersion, setJustSavedVersion] = useState<number | null>(null);
  const [mode, setMode] = useState<'overview' | 'wizard'>('overview');
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);

  const [draftName, setDraftName] = useState(latest.name);
  const [draftCity, setDraftCity] = useState(latest.city);
  const [draftCountry, setDraftCountry] = useState(latest.country);
  const [draftTz, setDraftTz] = useState<TimezoneId>(latest.timezone);
  const [draftPrimary, setDraftPrimary] = useState(latest.primaryColor);
  const [draftSecondary, setDraftSecondary] = useState(latest.secondaryColor);
  const [draftFont, setDraftFont] = useState(latest.fontStyle);
  const [draftTone, setDraftTone] = useState(latest.tone);
  const [draftMono, setDraftMono] = useState(latest.monogramText);
  const [draftLogoMode, setDraftLogoMode] = useState<'monogram' | 'upload'>(latest.logoMode);
  const [draftLogoUrl, setDraftLogoUrl] = useState<string | undefined>(latest.logoDataUrl);
  const [draftNote, setDraftNote] = useState('');

  if (viewState === 'error') {
    return <ErrorBlock onRetry={onRetry} />;
  }

  const displayed = versions.find((v) => v.version === selectedVersion) || latest;

  const openEditor = () => {
    setDraftName(displayed.name);
    setDraftCity(displayed.city);
    setDraftCountry(displayed.country);
    setDraftTz(displayed.timezone);
    setDraftPrimary(displayed.primaryColor);
    setDraftSecondary(displayed.secondaryColor);
    setDraftFont(displayed.fontStyle);
    setDraftTone(displayed.tone);
    setDraftMono(displayed.monogramText);
    setDraftLogoMode(displayed.logoMode);
    setDraftLogoUrl(displayed.logoDataUrl);
    setDraftNote('');
    setWizardStep(1);
    setMode('wizard');
  };

  const handleSave = () => {
    onSaveVersion({
      name: draftName.trim() || 'Ma Marque',
      city: draftCity.trim() || 'Dakar',
      country: draftCountry,
      timezone: draftTz,
      primaryColor: draftPrimary,
      secondaryColor: draftSecondary,
      fontStyle: draftFont,
      tone: draftTone,
      logoMode: draftLogoMode === 'upload' && draftLogoUrl ? 'upload' : 'monogram',
      monogramText: draftMono || 'MK',
      logoDataUrl: draftLogoUrl,
      note: draftNote.trim() || 'Mise à jour de la charte',
    });
    const nextVer = versions[0].version + 1;
    setSelectedVersion(nextVer);
    setJustSavedVersion(nextVer);
    setMode('overview');
    window.setTimeout(() => {
      document.getElementById('apercu-objets')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onToast('Logo refusé : taille maximale 2 Mo (PNG/JPEG).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : undefined;
      if (result) {
        setDraftLogoUrl(result);
        setDraftLogoMode('upload');
        onToast('Logo chargé — il s’appliquera sur vos objets et fichiers d’impression.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleUploadAsset = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onToast('Fichier refusé : taille maximale 2 Mo (PNG/JPEG).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const previewUrl = typeof reader.result === 'string' ? reader.result : undefined;
      const newAsset: BrandAsset = {
        id: `asset-${Date.now()}`,
        name: file.name,
        type: file.name.toLowerCase().includes('logo') ? 'logo' : 'photo',
        sizeLabel: `${(file.size / 1024).toFixed(0)} Ko · ${file.type.includes('png') ? 'PNG' : 'JPEG'}`,
        license: 'IMPORT CLIENT',
        uploadedAt: new Date().toISOString().slice(0, 10),
        previewUrl,
      };
      onAddAsset(newAsset);
      onToast(`Ajouté à la bibliothèque : ${file.name}`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <SectionKicker>Identité & charte client</SectionKicker>
          <h1 className="cx-h2 mt-1">Kit de marque</h1>
        </div>
        {mode === 'overview' && (
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={openEditor}>
              <Edit3 className="h-3.5 w-3.5" />
              Modifier / Parcours guidé
            </Button>
            <Button variant="primary" size="sm" onClick={onGoToMarronniers}>
              Voir les marronniers
            </Button>
          </div>
        )}
      </div>

      {mode === 'wizard' ? (
        <section className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-3 gap-2 border-b border-[var(--hair)] pb-5">
            {[
              { step: 1 as const, label: '01 Identité' },
              { step: 2 as const, label: '02 Charte' },
              { step: 3 as const, label: '03 Logo' },
            ].map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() => setWizardStep(item.step)}
                className={`h-[44px] rounded-[8px] border font-mono text-[12px] uppercase cursor-pointer ${
                  wizardStep === item.step
                    ? 'border-[var(--live)] bg-[var(--hover)] text-[var(--ink)] font-medium'
                    : 'border-[var(--hair)] text-[var(--muted)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {wizardStep === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium mb-1.5">Nom de la marque</label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1.5">Ville</label>
                <input
                  type="text"
                  value={draftCity}
                  onChange={(e) => setDraftCity(e.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1.5">Pays</label>
                <select
                  value={draftCountry}
                  onChange={(e) => setDraftCountry(e.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
                >
                  <option>Sénégal</option>
                  <option>Côte d’Ivoire</option>
                  <option>Burkina Faso</option>
                  <option>France</option>
                  <option>Belgique</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1.5">Fuseau horaire</label>
                <select
                  value={draftTz}
                  onChange={(e) => setDraftTz(e.target.value as TimezoneId)}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px] font-mono"
                >
                  {Object.entries(TIMEZONE_LABELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {wizardStep === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium mb-1.5">
                  Couleur principale (charte client)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draftPrimary}
                    onChange={(e) => setDraftPrimary(e.target.value)}
                    className="h-[44px] w-[52px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-1 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={draftPrimary}
                    onChange={(e) => setDraftPrimary(e.target.value)}
                    className="h-[44px] flex-1 rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1.5">
                  Couleur secondaire (charte client)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={draftSecondary}
                    onChange={(e) => setDraftSecondary(e.target.value)}
                    className="h-[44px] w-[52px] rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] p-1 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={draftSecondary}
                    onChange={(e) => setDraftSecondary(e.target.value)}
                    className="h-[44px] flex-1 rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[13px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1.5">Style typographique</label>
                <select
                  value={draftFont}
                  onChange={(e) => setDraftFont(e.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 text-[14px]"
                >
                  <option>Éditoriale sobre</option>
                  <option>Sans-serif neutre</option>
                  <option>Classique élégante</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-medium mb-1.5">Ton éditorial</label>
                <input
                  type="text"
                  value={draftTone}
                  onChange={(e) => setDraftTone(e.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px]"
                />
              </div>
            </div>
          )}

          {wizardStep === 3 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                {draftLogoMode === 'upload' && draftLogoUrl ? (
                  <img
                    src={draftLogoUrl}
                    alt="Aperçu du logo importé"
                    className="h-16 w-16 rounded-[10px] border border-[var(--hair-strong)] object-contain bg-white p-1"
                  />
                ) : (
                  <BrandLogoMark text={draftMono} color={draftPrimary} size="lg" />
                )}

                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex h-[42px] items-center gap-2 rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-4 text-[13px] font-medium hover:bg-[var(--hover)] cursor-pointer">
                    <Upload className="h-4 w-4" />
                    Importer mon logo (PNG/JPEG)
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={handleLogoFile}
                      className="hidden"
                    />
                  </label>
                  {draftLogoUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDraftLogoMode(draftLogoMode === 'upload' ? 'monogram' : 'upload');
                      }}
                    >
                      {draftLogoMode === 'upload' ? 'Utiliser le monogramme' : 'Réutiliser le logo importé'}
                    </Button>
                  )}
                </div>
              </div>

              <div className="max-w-xs">
                <label className="block text-[13px] font-medium mb-1.5">
                  Monogramme de secours (2 lettres)
                </label>
                <input
                  type="text"
                  maxLength={2}
                  value={draftMono}
                  onChange={(e) => setDraftMono(e.target.value.toUpperCase())}
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3 font-mono text-[15px]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-1.5">
                  Note de version (enregistrée dans l’historique)
                </label>
                <input
                  type="text"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Ex. Nouveau logo + teinte secondaire pour la Korité"
                  className="h-[44px] w-full rounded-[8px] border border-[var(--hair-strong)] bg-[var(--page)] px-3.5 text-[14px]"
                />
              </div>
              <div className="pt-2 border-t border-[var(--hair)] space-y-2.5">
                <div className="font-mono text-[11px] uppercase text-[var(--muted)]">
                  Aperçu instantané sur vos objets avant enregistrement
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'totebag', label: 'Tote bag', img: IMAGES.supportTotebag, pos: 'top-[66%] left-1/2 -translate-x-1/2 -translate-y-1/2' },
                    { id: 'tshirt', label: 'T-shirt', img: IMAGES.supportTshirt, pos: 'top-[50%] left-[47%] -translate-x-1/2 -translate-y-1/2 rotate-[20deg] scale-90' },
                    { id: 'casquette', label: 'Casquette', img: IMAGES.supportCap, pos: 'top-[43%] left-[58%] -translate-x-1/2 -translate-y-1/2 -rotate-[6deg] scale-75' },
                    { id: 'kakemono', label: 'Kakémono', img: IMAGES.supportKakemono, pos: 'top-[24%] left-1/2 -translate-x-1/2 scale-75' },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[8px] border border-[var(--hair)] overflow-hidden bg-[var(--page)]"
                    >
                      <div className="relative aspect-square overflow-hidden">
                        <img
                          src={item.img}
                          alt={item.label}
                          className="h-full w-full object-cover"
                        />
                        <div className={`pointer-events-none absolute ${item.pos}`}>
                          {draftLogoMode === 'upload' && draftLogoUrl ? (
                            <img
                              src={draftLogoUrl}
                              alt=""
                              className="h-7 w-7 object-contain mix-blend-multiply rounded-[3px]"
                            />
                          ) : (
                            <div
                              className="h-7 w-7 rounded-[5px] flex items-center justify-center text-[10px] font-bold text-[#FBF5EE]"
                              style={{ backgroundColor: draftPrimary }}
                            >
                              {(draftMono || 'CX').slice(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="px-2 py-1.5 text-[11px] font-mono text-[var(--muted)] text-center">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--hair)]">
            <Button variant="ghost" size="md" onClick={() => setMode('overview')}>
              Annuler
            </Button>
            <div className="flex gap-2">
              {wizardStep > 1 && (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => setWizardStep((wizardStep - 1) as 1 | 2 | 3)}
                >
                  Précédent
                </Button>
              )}
              {wizardStep < 3 ? (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setWizardStep((wizardStep + 1) as 1 | 2 | 3)}
                >
                  Étape suivante
                </Button>
              ) : (
                <Button variant="primary" size="md" onClick={handleSave}>
                  <Check className="h-4 w-4" />
                  Enregistrer v{versions[0].version + 1} et voir sur objets
                </Button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-[12px] border border-[var(--hair-strong)] bg-[var(--panel)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--hair)] pb-5">
            <div className="flex items-center gap-4">
              {displayed.logoMode === 'upload' && displayed.logoDataUrl ? (
                <img
                  src={displayed.logoDataUrl}
                  alt={`Logo ${displayed.name}`}
                  className="h-12 w-12 rounded-[10px] border border-[var(--hair-strong)] object-contain bg-white p-1 shrink-0"
                />
              ) : (
                <BrandLogoMark text={displayed.monogramText} color={displayed.primaryColor} />
              )}
              <div>
                <div className="font-mono text-[12px] uppercase text-[var(--live-text)]">
                  Charte v{displayed.version}
                </div>
                <div className="text-[18px] font-semibold">{displayed.name}</div>
                <div className="font-mono text-[12px] text-[var(--muted)]">
                  {displayed.city}, {displayed.country} · {TIMEZONE_LABELS[displayed.timezone]}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] uppercase text-[var(--muted)] mr-1">
                Versions :
              </span>
              {versions.map((v) => (
                <button
                  key={v.version}
                  type="button"
                  onClick={() => setSelectedVersion(v.version)}
                  className={`h-[34px] px-3 rounded-[8px] border font-mono text-[12px] cursor-pointer ${
                    selectedVersion === v.version
                      ? 'border-[var(--live)] bg-[var(--hover)] text-[var(--ink)] font-medium'
                      : 'border-[var(--hair)] text-[var(--muted)]'
                  }`}
                >
                  v{v.version}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <div className="font-mono text-[11px] uppercase text-[var(--muted)] mb-2">
                Nuancier client
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-[8px] border border-[var(--hair)] px-2.5 py-2">
                  <span
                    className="h-5 w-5 rounded-[4px] border border-[var(--hair-strong)]"
                    style={{ backgroundColor: displayed.primaryColor }}
                  />
                  <span className="font-mono text-[12px]">{displayed.primaryColor}</span>
                </div>
                <div className="flex items-center gap-2 rounded-[8px] border border-[var(--hair)] px-2.5 py-2">
                  <span
                    className="h-5 w-5 rounded-[4px] border border-[var(--hair-strong)]"
                    style={{ backgroundColor: displayed.secondaryColor }}
                  />
                  <span className="font-mono text-[12px]">{displayed.secondaryColor}</span>
                </div>
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase text-[var(--muted)] mb-2">
                Typographie & ton
              </div>
              <div className="text-[14px] font-medium">{displayed.fontStyle}</div>
              <div className="text-[13px] text-[var(--muted)] mt-0.5">{displayed.tone}</div>
            </div>
            <div>
              <div className="font-mono text-[11px] uppercase text-[var(--muted)] mb-2">
                Dernière note
              </div>
              <div className="text-[13px] text-[var(--ink)]">{displayed.note}</div>
              <div className="font-mono text-[11px] text-[var(--muted)] mt-1">
                {displayed.savedAt}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Aperçu sur objets + Fichiers d'impression directement après le kit de marque */}
      <MerchPreviewAndPrint
        brand={displayed}
        onToast={onToast}
        justSavedVersion={justSavedVersion}
        posts={posts}
        events={events}
        messaging={messaging}
      />

      {/* Brand Asset Library */}
      <section className="space-y-4 border-t border-[var(--hair)] pt-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <SectionKicker>Bibliothèque de la marque</SectionKicker>
            <h2 className="text-[17px] font-semibold mt-1">
              Logo & photos ({viewState === 'empty' ? 0 : assets.length})
            </h2>
          </div>
          <label className="inline-flex h-[40px] items-center justify-center gap-2 rounded-[8px] border border-[var(--hair-strong)] bg-[var(--panel)] px-4 text-[13px] font-medium hover:bg-[var(--hover)] cursor-pointer whitespace-nowrap">
            <Upload className="h-4 w-4" />
            Importer PNG/JPEG (max 2 Mo)
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleUploadAsset}
              className="hidden"
            />
          </label>
        </div>

        {viewState === 'empty' || assets.length === 0 ? (
          <EmptyBlock
            title="Aucun média dans la bibliothèque"
            message="Importez votre logo ou vos photos produits (PNG ou JPEG, 2 Mo maximum) pour enrichir vos prochains visuels."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="rounded-[12px] border border-[var(--hair)] bg-[var(--panel)] overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] border-b border-[var(--hair)] bg-[var(--page)] overflow-hidden">
                  <ImageWithFallback
                    src={asset.previewUrl}
                    alt={asset.name}
                    className="h-full w-full object-cover"
                    fallbackTitle={asset.type.toUpperCase()}
                  />
                </div>
                <div className="p-4 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium truncate">{asset.name}</div>
                    <div className="font-mono text-[11px] text-[var(--muted)] mt-0.5">
                      {asset.sizeLabel} · {asset.license}
                    </div>
                    <div className="font-mono text-[10px] text-[var(--muted)] mt-0.5">
                      Ajouté le {asset.uploadedAt}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Supprimer ${asset.name}`}
                    onClick={() => onDeleteAsset(asset.id)}
                    className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[8px] border border-[var(--hair)] text-[var(--muted)] hover:text-[var(--danger)] hover:border-[var(--danger)] cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
