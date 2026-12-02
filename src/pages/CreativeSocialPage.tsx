import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Hash,
  ImagePlus,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useOps } from '../context/OpsContext';
import { uploadChapterAsset } from '../lib/cloudinary';
import { HASHTAG_PRESETS, formatHashtags } from '../lib/hashtags';
import {
  canApproveDesign,
  canCreateDesignBrief,
  canPublishSocial,
  canUploadDesign,
} from '../lib/permissions';
import { buildSocialCaptionText, formatDateTime } from '../lib/whatsappFormat';
import type { CreativeAsset, CreativeStatus } from '../types';

const STATUS_STYLE: Record<CreativeStatus, { label: string; badge: string }> = {
  requested: { label: 'Brief Requested', badge: 'bg-slate-100 text-slate-700' },
  in_design: { label: 'In Design (Graphics)', badge: 'bg-purple-100 text-purple-800' },
  in_review: { label: 'Waiting Approval', badge: 'bg-amber-100 text-amber-800' },
  revision_needed: { label: 'Revision Needed', badge: 'bg-red-100 text-red-700' },
  approved: { label: 'Ready for Social', badge: 'bg-emerald-100 text-emerald-800' },
  published: { label: 'Published Live', badge: 'bg-blue-100 text-blue-800' },
};

export const CreativeSocialPage: React.FC = () => {
  const {
    currentUser,
    creativeAssets,
    events,
    profiles,
    getMemberName,
    addCreativeAsset,
    updateCreativeAsset,
    transitionCreativeStatus,
    notify,
  } = useOps();

  const [stageFilter, setStageFilter] = useState<'all' | 'graphics' | 'review' | 'social' | 'published'>('all');
  const [showNew, setShowNew] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [revisionNote, setRevisionNote] = useState<Record<string, string>>({});

  // New Brief Form
  const [title, setTitle] = useState('');
  const [assetType, setAssetType] = useState<CreativeAsset['asset_type']>('poster');
  const [eventId, setEventId] = useState(events[0]?.id || '');
  const [brief, setBrief] = useState('');
  const [caption, setCaption] = useState('');
  const [deadline, setDeadline] = useState('2026-12-05T20:00');
  const [selectedPreset, setSelectedPreset] = useState('Core Chapter (Always Include)');

  if (!currentUser) return null;

  const canBrief = canCreateDesignBrief(currentUser.role);
  const canUpload = canUploadDesign(currentUser.role);
  const canApprove = canApproveDesign(currentUser.role);
  const canSocial = canPublishSocial(currentUser.role);

  const designers = profiles.filter((p) => p.role === 'graphics_designer' && p.status === 'active');

  const filtered = creativeAssets.filter((a) => {
    if (stageFilter === 'graphics') return ['requested', 'in_design', 'revision_needed'].includes(a.status);
    if (stageFilter === 'review') return a.status === 'in_review';
    if (stageFilter === 'social') return a.status === 'approved';
    if (stageFilter === 'published') return a.status === 'published';
    return true;
  });

  const handleCreateBrief = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addCreativeAsset({
      title: title.trim(),
      asset_type: assetType,
      event_id: eventId || null,
      brief: brief.trim(),
      caption: caption.trim(),
      deadline: new Date(deadline).toISOString(),
      status: 'requested',
      assigned_to: designers[0]?.id || null,
      hashtags: HASHTAG_PRESETS[selectedPreset] || HASHTAG_PRESETS['Core Chapter (Always Include)'],
    });
    setTitle('');
    setBrief('');
    setCaption('');
    setShowNew(false);
  };

  const handleFileUpload = async (asset: CreativeAsset, file?: File) => {
    if (!file) return;
    setUploadingId(asset.id);
    try {
      const res = await uploadChapterAsset(file, 'cs-pusbc-designs');
      updateCreativeAsset(asset.id, {
        preview_url: res.previewUrl,
        download_url: res.downloadUrl,
        status: 'in_review',
      });
      notify(`Uploaded via ${res.provider} & sent for approval!`);
    } catch {
      notify('Upload failed — try a smaller file or attach a Drive link');
    } finally {
      setUploadingId(null);
    }
  };

  const toggleChecklist = (
    asset: CreativeAsset,
    key: keyof CreativeAsset['brand_checklist']
  ) => {
    updateCreativeAsset(asset.id, {
      brand_checklist: {
        ...asset.brand_checklist,
        [key]: !asset.brand_checklist[key],
      },
    });
  };

  const togglePlatform = (
    asset: CreativeAsset,
    platform: keyof CreativeAsset['platforms_posted']
  ) => {
    const next = {
      ...asset.platforms_posted,
      [platform]: !asset.platforms_posted[platform],
    };
    const anyPosted = Object.values(next).some(Boolean);
    updateCreativeAsset(asset.id, {
      platforms_posted: next,
      status: anyPosted && asset.status === 'approved' ? 'published' : asset.status,
    });
  };

  const applyHashtagPreset = (asset: CreativeAsset, presetName: string) => {
    const tags = HASHTAG_PRESETS[presetName] || [];
    updateCreativeAsset(asset.id, { hashtags: tags });
    notify(`Applied "${presetName}" hashtags`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#2c3e50]">Designs & Social Pipeline</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Graphics uploads full-res designs → Chair approves → Social Media downloads losslessly & publishes.
          </p>
        </div>
        {canBrief && (
          <button
            onClick={() => setShowNew((v) => !v)}
            className="btn-cs-primary px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Request New Design
          </button>
        )}
      </div>

      {/* Stage Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: `All (${creativeAssets.length})` },
          {
            id: 'graphics',
            label: `🎨 Graphics Queue (${creativeAssets.filter((a) => ['requested', 'in_design', 'revision_needed'].includes(a.status)).length})`,
          },
          {
            id: 'review',
            label: `👀 Needs Approval (${creativeAssets.filter((a) => a.status === 'in_review').length})`,
          },
          {
            id: 'social',
            label: `🚀 Ready for Social (${creativeAssets.filter((a) => a.status === 'approved').length})`,
          },
          {
            id: 'published',
            label: `✅ Published (${creativeAssets.filter((a) => a.status === 'published').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStageFilter(tab.id as typeof stageFilter)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              stageFilter === tab.id
                ? 'cs-gradient text-white shadow-md shadow-orange-500/20'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-[#f39c12]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* New Brief Form */}
      {showNew && canBrief && (
        <form onSubmit={handleCreateBrief} className="cs-card cs-card-accent p-5 space-y-3.5">
          <h3 className="text-sm font-bold text-[#2c3e50]">Create Graphics & Social Brief</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Design Title (e.g., Session 2 Reminder Poster)"
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <select
              value={assetType}
              onChange={(e) => setAssetType(e.target.value as CreativeAsset['asset_type'])}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
            >
              <option value="poster">Poster (4:5 / 1:1)</option>
              <option value="carousel">Multi-Slide Carousel</option>
              <option value="reel">Reel / Promo Video Cover</option>
              <option value="banner">Event Banner / Standee</option>
              <option value="certificate">Certificate</option>
              <option value="condolence">Condolence / Memorial (No AI Art)</option>
            </select>
            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
            >
              <option value="">General Chapter Post</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <select
              value={selectedPreset}
              onChange={(e) => setSelectedPreset(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white"
            >
              {Object.keys(HASHTAG_PRESETS).map((k) => (
                <option key={k} value={k}>
                  Tags: {k}
                </option>
              ))}
            </select>
            <textarea
              required
              rows={2}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Instructions for Graphics Designer (headline text, date/time, QR code, theme)..."
              className="sm:col-span-3 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Draft Facebook/LinkedIn caption (Social Media can edit before posting)..."
              className="sm:col-span-3 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="btn-cs-primary px-5 py-2 rounded-xl text-xs cursor-pointer">
              Send to Graphics
            </button>
          </div>
        </form>
      )}

      {/* Asset Cards */}
      <div className="space-y-4">
        {filtered.map((asset) => {
          const ev = events.find((e) => e.id === asset.event_id);
          const statusInfo = STATUS_STYLE[asset.status];
          return (
            <div key={asset.id} className="cs-card p-5 grid lg:grid-cols-12 gap-5">
              {/* Left Preview & Upload */}
              <div className="lg:col-span-4 space-y-3">
                <div className="aspect-square max-h-64 w-full rounded-2xl bg-[#f8f9fb] border border-slate-200/80 flex items-center justify-center overflow-hidden p-3">
                  {asset.preview_url ? (
                    <img
                      src={asset.preview_url}
                      alt={asset.title}
                      className="max-h-full max-w-full object-contain rounded-lg"
                    />
                  ) : (
                    <div className="text-center text-slate-400 space-y-1.5">
                      <ImagePlus className="w-8 h-8 mx-auto text-slate-300" />
                      <p className="text-xs font-semibold">No design uploaded yet</p>
                    </div>
                  )}
                </div>

                {/* Graphics Upload / Social Download Buttons */}
                <div className="flex flex-wrap gap-2">
                  {canUpload && (
                    <label className="flex-1 btn-cs-primary px-3 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingId === asset.id ? 'Uploading...' : 'Upload Design'}
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={(e) => handleFileUpload(asset, e.target.files?.[0])}
                      />
                    </label>
                  )}
                  {asset.download_url && (
                    <a
                      href={asset.download_url}
                      download={`${asset.title.replace(/\s+/g, '_')}.png`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 px-3 py-2 rounded-xl bg-[#2c3e50] hover:bg-[#34495e] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Full-Res
                    </a>
                  )}
                  {asset.source_drive_url && (
                    <a
                      href={asset.source_drive_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1"
                    >
                      PSD/Drive <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Right Details, Checklist, Approval & Social Desk */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${statusInfo.badge}`}>
                        {statusInfo.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase">
                        {asset.asset_type}
                      </span>
                      {ev && <span className="text-xs font-semibold text-[#e67e22]">{ev.title}</span>}
                    </div>
                    <h3 className="text-lg font-extrabold text-[#2c3e50] mt-1">{asset.title}</h3>
                    <p className="text-[11px] text-slate-500">
                      Deadline: <strong>{formatDateTime(asset.deadline)}</strong> · Designer:{' '}
                      <strong>{getMemberName(asset.assigned_to)}</strong>
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#f8f9fb] border border-slate-100 text-xs sm:text-sm text-slate-700">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Design Brief
                  </span>
                  {asset.brief}
                </div>

                {/* IEEE Co-Branding Guardrail Checklist */}
                <div className="p-3.5 rounded-xl border border-amber-200/80 bg-amber-50/40 space-y-2">
                  <p className="text-[11px] font-bold text-[#2c3e50] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#e67e22]" /> IEEE CS PUSBC Brand Checklist
                  </p>
                  <div className="grid sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
                    {(
                      [
                        ['pu_sb_logo', 'Premier Univ + IEEE PU SB logo (Top-Left)'],
                        ['cs_pusbc_logo', 'IEEE CS PUSBC badge (Top-Right)'],
                        ['brand_colors', 'Official CS colors & readable typography'],
                        ['no_ai_sensitive', 'No AI-tagged imagery on solemn posts'],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={asset.brand_checklist[key]}
                          onChange={() => toggleChecklist(asset, key)}
                          className="accent-[#f39c12]"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Review / Approval Controls */}
                {asset.review_note && (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                    <strong>Review Note:</strong> {asset.review_note}
                  </p>
                )}

                {canApprove && ['in_review', 'in_design', 'requested', 'revision_needed'].includes(asset.status) && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() =>
                        transitionCreativeStatus(
                          asset.id,
                          'approved',
                          revisionNote[asset.id] || 'Approved for Social Media publishing.'
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve for Social
                    </button>
                    <input
                      value={revisionNote[asset.id] || ''}
                      onChange={(e) =>
                        setRevisionNote((prev) => ({ ...prev, [asset.id]: e.target.value }))
                      }
                      placeholder="Optional feedback or revision note..."
                      className="flex-1 min-w-[180px] rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <button
                      onClick={() =>
                        transitionCreativeStatus(
                          asset.id,
                          'revision_needed',
                          revisionNote[asset.id] || 'Please adjust alignment / date copy.'
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" /> Request Revision
                    </button>
                  </div>
                )}

                {/* Social Media Publishing Desk */}
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2c3e50] flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-pink-500" /> Social Media Publishing Desk
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        aria-label="Apply hashtag preset"
                        onChange={(e) => {
                          if (e.target.value) applyHashtagPreset(asset, e.target.value);
                        }}
                        defaultValue=""
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] bg-white font-semibold"
                      >
                        <option value="" disabled>
                          + Apply Hashtag Preset
                        </option>
                        {Object.keys(HASHTAG_PRESETS).map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          navigator.clipboard
                            .writeText(buildSocialCaptionText(asset))
                            .then(() => notify('Caption + standardized hashtags copied!'));
                        }}
                        className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy Caption & Tags
                      </button>
                    </div>
                  </div>

                  {asset.caption && (
                    <p className="text-xs text-slate-600 whitespace-pre-line bg-slate-50 rounded-xl p-3">
                      {asset.caption}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#0066cc]">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formatHashtags(asset.hashtags)}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(['facebook', 'instagram', 'linkedin', 'youtube'] as const).map((plat) => {
                      const posted = asset.platforms_posted[plat];
                      return (
                        <button
                          key={plat}
                          disabled={!canSocial}
                          onClick={() => togglePlatform(asset, plat)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize flex items-center gap-1.5 transition ${
                            posted
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          } ${canSocial ? 'cursor-pointer' : 'opacity-70 cursor-not-allowed'}`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {plat} {posted ? 'Posted' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
