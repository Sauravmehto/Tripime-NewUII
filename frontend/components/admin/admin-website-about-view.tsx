"use client";

import { useEffect, useMemo, useState } from "react";
import { FileText } from "lucide-react";
import { getAdminWebsite, updateAdminWebsiteAbout, updateAdminWebsiteAboutPage } from "@/lib/api/admin";
import { getErrorMessage } from "@/lib/api/client";
import { useAdminAuthError } from "./use-admin-auth-error";
import { AdminPageHeader } from "./admin-page-header";
import { AdminErrorState } from "./ui/admin-error-state";
import { AdminLoading } from "./ui/admin-loading";
import { AdminSection } from "./ui/admin-section";
import { AdminSectionEditBar } from "./ui/admin-section-edit-bar";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import type { WebsiteAbout, WebsiteAboutBlock, WebsiteAboutPage, WebsiteCms } from "@/types";

function AboutPreview({ block }: { block: WebsiteAboutBlock }) {
  const paragraphs = block.body
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <div className="space-y-2 text-[13px] leading-6 text-admin-ink">
      {block.heading.trim() ? (
        <h3 className="text-[14px] font-semibold text-admin-ink">{block.heading}</h3>
      ) : null}
      {paragraphs.map((paragraph, index) => (
        <p key={`${block.id}-p-${index}`} className="whitespace-pre-wrap">
          {paragraph}
        </p>
      ))}
      {block.bulletsTitle.trim() ? (
        <h4 className="pt-1 text-[13px] font-semibold text-admin-ink">{block.bulletsTitle}</h4>
      ) : null}
      {block.bullets.filter(Boolean).length > 0 ? (
        <ul className="list-disc space-y-0.5 pl-5">
          {block.bullets.filter(Boolean).map((item, index) => (
            <li key={`${block.id}-b-${index}`}>{item}</li>
          ))}
        </ul>
      ) : null}
      {block.tagline.trim() ? (
        <p className="font-semibold text-admin-accent">{block.tagline}</p>
      ) : null}
    </div>
  );
}

export function AdminWebsiteAboutView() {
  const handleAuthError = useAdminAuthError();
  const [cms, setCms] = useState<WebsiteCms | null>(null);
  const [about, setAbout] = useState<WebsiteAbout | null>(null);
  const [aboutPage, setAboutPage] = useState<WebsiteAboutPage | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"home" | "about-page">("about-page");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await getAdminWebsite();
        if (cancelled) return;
        setCms(data);
        setAbout(data.about);
        setAboutPage(data.aboutPage);
      } catch (err) {
        if (handleAuthError(err)) return;
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [handleAuthError]);

  const saved = cms?.about;
  const dirty = useMemo(() => {
    if (!saved || !about || !editingId) return false;
    const current = about.blocks.find((block) => block.id === editingId);
    const original = saved.blocks.find((block) => block.id === editingId);
    return JSON.stringify(current) !== JSON.stringify(original);
  }, [about, editingId, saved]);
  const aboutPageDirty = useMemo(
    () => Boolean(cms?.aboutPage && aboutPage && JSON.stringify(cms.aboutPage) !== JSON.stringify(aboutPage)),
    [aboutPage, cms],
  );

  function patchBlock(id: string, patch: Partial<WebsiteAboutBlock>) {
    if (!about) return;
    setAbout({
      ...about,
      blocks: about.blocks.map((block) => (block.id === id ? { ...block, ...patch } : block)),
    });
  }

  function cancel() {
    if (!saved) return;
    setAbout(saved);
    setEditingId(null);
    setError("");
    setNotice("");
  }

  async function save() {
    if (!about) return;
    setSaving(true);
    setError("");
    try {
      const payload: WebsiteAbout = {
        blocks: about.blocks.map((block) => ({
          ...block,
          bullets: block.bullets.map((item) => item.trim()).filter(Boolean),
        })),
      };
      const updated = await updateAdminWebsiteAbout(payload);
      setCms(updated);
      setAbout(updated.about);
      setEditingId(null);
      setNotice("Home about us saved");
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function patchAboutPage(patch: Partial<WebsiteAboutPage>) {
    setAboutPage((prev) => (prev ? { ...prev, ...patch } : prev));
  }

  function patchAboutPageHero(patch: Partial<WebsiteAboutPage["hero"]>) {
    setAboutPage((prev) => (prev ? { ...prev, hero: { ...prev.hero, ...patch } } : prev));
  }

  function patchAboutPageWhat(index: number, field: "title" | "body" | "ctaLabel" | "ctaHref", value: string) {
    setAboutPage((prev) =>
      prev
        ? {
            ...prev,
            whatWeDo: {
              ...prev.whatWeDo,
              cards: prev.whatWeDo.cards.map((card, i) => (i === index ? { ...card, [field]: value } : card)),
            },
          }
        : prev,
    );
  }

  function patchAboutPageStep(index: number, field: "title" | "body", value: string) {
    setAboutPage((prev) =>
      prev
        ? {
            ...prev,
            howItWorks: {
              ...prev.howItWorks,
              steps: prev.howItWorks.steps.map((step, i) => (i === index ? { ...step, [field]: value } : step)),
            },
          }
        : prev,
    );
  }

  function patchAboutPageWhy(index: number, field: "title" | "body", value: string) {
    setAboutPage((prev) =>
      prev
        ? {
            ...prev,
            why: {
              ...prev.why,
              cards: prev.why.cards.map((card, i) => (i === index ? { ...card, [field]: value } : card)),
            },
          }
        : prev,
    );
  }

  function patchAboutPageContactChannel(index: number, field: "title" | "body" | "href", value: string) {
    setAboutPage((prev) =>
      prev
        ? {
            ...prev,
            contact: {
              ...prev.contact,
              channels: prev.contact.channels.map((channel, i) =>
                i === index ? { ...channel, [field]: value } : channel,
              ),
            },
          }
        : prev,
    );
  }

  async function saveAboutPage() {
    if (!aboutPage) return;
    setSaving(true);
    setError("");
    try {
      const updated = await updateAdminWebsiteAboutPage(aboutPage);
      setCms(updated);
      setAboutPage(updated.aboutPage);
      setNotice("About page content saved");
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return error ? <AdminErrorState message={error} /> : <AdminLoading rows={8} />;
  }
  if (!about || !aboutPage) {
    return (
      <AdminErrorState
        message={error || "About content is not available. Restart the API server."}
      />
    );
  }

  return (
    <div className="space-y-3">
      <AdminPageHeader
        title="Home about us"
        description="About copy shown on the home, hotel, holiday, and bus landing pages."
      />
      {error ? <AdminErrorState message={error} /> : null}
      {notice ? (
        <p role="status" className="rounded-md bg-success-50 px-3 py-1.5 text-[12px] text-success-700">
          {notice}
        </p>
      ) : null}

      <div className="inline-flex rounded-md border border-admin-border bg-white p-1">
        <button
          type="button"
          onClick={() => setActiveTab("about-page")}
          className={`rounded px-2.5 py-1.5 text-[12px] font-semibold transition ${
            activeTab === "about-page" ? "bg-admin-accent text-white" : "text-admin-ink-muted hover:bg-admin-muted"
          }`}
        >
          About page
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("home")}
          className={`rounded px-2.5 py-1.5 text-[12px] font-semibold transition ${
            activeTab === "home" ? "bg-admin-accent text-white" : "text-admin-ink-muted hover:bg-admin-muted"
          }`}
        >
          Home about blocks
        </button>
      </div>

      {activeTab === "home" ? (
        about.blocks.map((block) => (
          <AdminSection
            key={block.id}
            title={block.label}
            icon={FileText}
            action={
              <AdminSectionEditBar
                editing={editingId === block.id}
                dirty={dirty}
                saving={saving}
                onEdit={() => setEditingId(block.id)}
                onCancel={cancel}
                onSave={() => void save()}
              />
            }
          >
            {editingId === block.id ? (
              <div className="grid gap-2.5">
                <Field label="Heading">
                  <Input
                    value={block.heading}
                    onChange={(e) => patchBlock(block.id, { heading: e.target.value })}
                  />
                </Field>
                <Field label="Body" hint="Separate paragraphs with a blank line.">
                  <Textarea
                    rows={6}
                    value={block.body}
                    onChange={(e) => patchBlock(block.id, { body: e.target.value })}
                  />
                </Field>
                <Field label="List heading">
                  <Input
                    value={block.bulletsTitle}
                    onChange={(e) => patchBlock(block.id, { bulletsTitle: e.target.value })}
                  />
                </Field>
                <Field label="Bullet points" hint="One item per line.">
                  <Textarea
                    rows={4}
                    value={block.bullets.join("\n")}
                    onChange={(e) =>
                      patchBlock(block.id, {
                        bullets: e.target.value.split("\n"),
                      })
                    }
                  />
                </Field>
                <Field label="Tagline">
                  <Input
                    value={block.tagline}
                    onChange={(e) => patchBlock(block.id, { tagline: e.target.value })}
                  />
                </Field>
              </div>
            ) : (
              <AboutPreview block={block} />
            )}
          </AdminSection>
        ))
      ) : (
        <AdminSection
          title="About page content"
          icon={FileText}
          action={
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={!aboutPageDirty || saving}
                onClick={() => setAboutPage(cms?.aboutPage ?? aboutPage)}
              >
                Reset
              </Button>
              <Button
                type="button"
                variant="admin"
                size="xs"
                disabled={!aboutPageDirty || saving}
                onClick={() => void saveAboutPage()}
              >
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          }
        >
          <div className="space-y-3">
            <Field label="Hero badge">
              <Input value={aboutPage.hero.badge} onChange={(e) => patchAboutPageHero({ badge: e.target.value })} />
            </Field>
            <Field label="Hero title">
              <Input value={aboutPage.hero.title} onChange={(e) => patchAboutPageHero({ title: e.target.value })} />
            </Field>
            <Field label="Hero subtitle">
              <Textarea rows={3} value={aboutPage.hero.subtitle} onChange={(e) => patchAboutPageHero({ subtitle: e.target.value })} />
            </Field>
            <Field label="Hero tagline">
              <Input value={aboutPage.hero.tagline} onChange={(e) => patchAboutPageHero({ tagline: e.target.value })} />
            </Field>
            <Field label="Primary CTA label">
              <Input
                value={aboutPage.hero.primaryCta.label}
                onChange={(e) =>
                  patchAboutPageHero({ primaryCta: { ...aboutPage.hero.primaryCta, label: e.target.value } })
                }
              />
            </Field>
            <Field label="Primary CTA href">
              <Input
                value={aboutPage.hero.primaryCta.href}
                onChange={(e) =>
                  patchAboutPageHero({ primaryCta: { ...aboutPage.hero.primaryCta, href: e.target.value } })
                }
              />
            </Field>
            <Field label="Secondary CTA label">
              <Input
                value={aboutPage.hero.secondaryCta.label}
                onChange={(e) =>
                  patchAboutPageHero({ secondaryCta: { ...aboutPage.hero.secondaryCta, label: e.target.value } })
                }
              />
            </Field>
            <Field label="Secondary CTA href">
              <Input
                value={aboutPage.hero.secondaryCta.href}
                onChange={(e) =>
                  patchAboutPageHero({ secondaryCta: { ...aboutPage.hero.secondaryCta, href: e.target.value } })
                }
              />
            </Field>

            <Field label="What-we-do eyebrow">
              <Input
                value={aboutPage.whatWeDo.eyebrow}
                onChange={(e) => patchAboutPage({ whatWeDo: { ...aboutPage.whatWeDo, eyebrow: e.target.value } })}
              />
            </Field>
            <Field label="What-we-do title">
              <Input
                value={aboutPage.whatWeDo.title}
                onChange={(e) => patchAboutPage({ whatWeDo: { ...aboutPage.whatWeDo, title: e.target.value } })}
              />
            </Field>
            <Field label="What-we-do subtitle">
              <Textarea
                rows={2}
                value={aboutPage.whatWeDo.subtitle}
                onChange={(e) => patchAboutPage({ whatWeDo: { ...aboutPage.whatWeDo, subtitle: e.target.value } })}
              />
            </Field>

            {aboutPage.whatWeDo.cards.map((card, i) => (
              <div key={`wwd-${i}`} className="rounded-md border border-admin-border p-2.5">
                <p className="mb-2 text-[11px] font-semibold text-admin-ink-muted">What we do card {i + 1}</p>
                <Field label="Title">
                  <Input value={card.title} onChange={(e) => patchAboutPageWhat(i, "title", e.target.value)} />
                </Field>
                <Field label="Body">
                  <Textarea rows={2} value={card.body} onChange={(e) => patchAboutPageWhat(i, "body", e.target.value)} />
                </Field>
                <Field label="CTA label">
                  <Input value={card.ctaLabel} onChange={(e) => patchAboutPageWhat(i, "ctaLabel", e.target.value)} />
                </Field>
                <Field label="CTA href">
                  <Input value={card.ctaHref} onChange={(e) => patchAboutPageWhat(i, "ctaHref", e.target.value)} />
                </Field>
              </div>
            ))}

            <Field label="How-it-works eyebrow">
              <Input
                value={aboutPage.howItWorks.eyebrow}
                onChange={(e) => patchAboutPage({ howItWorks: { ...aboutPage.howItWorks, eyebrow: e.target.value } })}
              />
            </Field>
            <Field label="How-it-works title">
              <Input
                value={aboutPage.howItWorks.title}
                onChange={(e) => patchAboutPage({ howItWorks: { ...aboutPage.howItWorks, title: e.target.value } })}
              />
            </Field>
            <Field label="How-it-works subtitle">
              <Textarea
                rows={2}
                value={aboutPage.howItWorks.subtitle}
                onChange={(e) => patchAboutPage({ howItWorks: { ...aboutPage.howItWorks, subtitle: e.target.value } })}
              />
            </Field>
            {aboutPage.howItWorks.steps.map((step, i) => (
              <div key={`step-${i}`} className="rounded-md border border-admin-border p-2.5">
                <p className="mb-2 text-[11px] font-semibold text-admin-ink-muted">Step {i + 1}</p>
                <Field label="Title">
                  <Input value={step.title} onChange={(e) => patchAboutPageStep(i, "title", e.target.value)} />
                </Field>
                <Field label="Body">
                  <Textarea rows={2} value={step.body} onChange={(e) => patchAboutPageStep(i, "body", e.target.value)} />
                </Field>
              </div>
            ))}

            <Field label="Why eyebrow">
              <Input value={aboutPage.why.eyebrow} onChange={(e) => patchAboutPage({ why: { ...aboutPage.why, eyebrow: e.target.value } })} />
            </Field>
            <Field label="Why title">
              <Input value={aboutPage.why.title} onChange={(e) => patchAboutPage({ why: { ...aboutPage.why, title: e.target.value } })} />
            </Field>
            {aboutPage.why.cards.map((card, i) => (
              <div key={`why-${i}`} className="rounded-md border border-admin-border p-2.5">
                <p className="mb-2 text-[11px] font-semibold text-admin-ink-muted">Why card {i + 1}</p>
                <Field label="Title">
                  <Input value={card.title} onChange={(e) => patchAboutPageWhy(i, "title", e.target.value)} />
                </Field>
                <Field label="Body">
                  <Textarea rows={2} value={card.body} onChange={(e) => patchAboutPageWhy(i, "body", e.target.value)} />
                </Field>
              </div>
            ))}

            <Field label="Contact title">
              <Input
                value={aboutPage.contact.title}
                onChange={(e) => patchAboutPage({ contact: { ...aboutPage.contact, title: e.target.value } })}
              />
            </Field>
            <Field label="Contact subtitle">
              <Textarea
                rows={2}
                value={aboutPage.contact.subtitle}
                onChange={(e) => patchAboutPage({ contact: { ...aboutPage.contact, subtitle: e.target.value } })}
              />
            </Field>
            {aboutPage.contact.channels.map((channel, i) => (
              <div key={`channel-${i}`} className="rounded-md border border-admin-border p-2.5">
                <p className="mb-2 text-[11px] font-semibold text-admin-ink-muted">Contact channel {i + 1}</p>
                <Field label="Title">
                  <Input
                    value={channel.title}
                    onChange={(e) => patchAboutPageContactChannel(i, "title", e.target.value)}
                  />
                </Field>
                <Field label="Body">
                  <Input
                    value={channel.body}
                    onChange={(e) => patchAboutPageContactChannel(i, "body", e.target.value)}
                  />
                </Field>
                <Field label="Href">
                  <Input
                    value={channel.href}
                    onChange={(e) => patchAboutPageContactChannel(i, "href", e.target.value)}
                  />
                </Field>
              </div>
            ))}
            <Field label="Footer CTA label">
              <Input
                value={aboutPage.contact.footerCta.label}
                onChange={(e) =>
                  patchAboutPage({
                    contact: {
                      ...aboutPage.contact,
                      footerCta: { ...aboutPage.contact.footerCta, label: e.target.value },
                    },
                  })
                }
              />
            </Field>
            <Field label="Footer CTA href">
              <Input
                value={aboutPage.contact.footerCta.href}
                onChange={(e) =>
                  patchAboutPage({
                    contact: {
                      ...aboutPage.contact,
                      footerCta: { ...aboutPage.contact.footerCta, href: e.target.value },
                    },
                  })
                }
              />
            </Field>
          </div>
        </AdminSection>
      )}
    </div>
  );
}
