"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus, RefreshCw } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatCard } from "@/components/admin/common/AdminStatCard";
import { AdminStatusBadge } from "@/components/admin/common/AdminStatusBadge";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";
import { AdminErrorState } from "@/components/admin/common/AdminErrorState";
import { Card } from "@/components/ui/Card";
import { Button, buttonStyles } from "@/components/ui/Button";
import { ApiClientError } from "@/services/api-client";
import { getAdminDashboardSummary } from "@/services/admin/dashboard-service";
import type { AdminDashboardSummary } from "@/types/admin";

const QUICK_ACTIONS = [
  { label: "Add Project", href: "/admin/projects", icon: Plus },
  { label: "Add Experience", href: "/admin/experience", icon: Plus },
  { label: "Add Certification", href: "/admin/certifications", icon: Plus },
  { label: "Update Profile", href: "/admin/profile", icon: ArrowRight },
  { label: "View Contact Messages", href: "/admin/contact-messages", icon: ArrowRight },
];

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to load dashboard metrics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAdminDashboardSummary()
      .then((data) => {
        if (!active) return;
        setSummary(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load dashboard metrics."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <AdminLoadingState label="Loading live portfolio statistics..." />;
  }

  if (error || !summary) {
    return (
      <AdminErrorState
        message={error || "Dashboard data unavailable."}
        onRetry={fetchSummary}
      />
    );
  }

  const { counts } = summary;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Overview"
        title="CMS Dashboard"
        description="Live statistics aggregated directly from MongoDB collections."
        badgeText="Live Database"
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={fetchSummary}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </Button>
            <Link
              href="/admin/projects"
              className={buttonStyles({ variant: "primary", size: "sm" })}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Manage Projects</span>
            </Link>
          </div>
        }
      />

      <section
        aria-label="Portfolio Statistics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <AdminStatCard
          label="Total Projects"
          value={counts.totalProjects}
          helper={`${counts.publishedProjects} published · ${counts.draftProjects} draft`}
          iconName="Briefcase"
          badgeLabel="DB"
        />
        <AdminStatCard
          label="Published"
          value={counts.publishedProjects}
          helper="Visible on public portfolio"
          iconName="Globe"
          badgeLabel="DB"
        />
        <AdminStatCard
          label="Drafts"
          value={counts.draftProjects}
          helper="Hidden from public routes"
          iconName="FileText"
          badgeLabel="DB"
        />
        <AdminStatCard
          label="Total Skills"
          value={counts.totalSkills}
          helper="Across skill categories"
          iconName="Cpu"
          badgeLabel="DB"
        />
        <AdminStatCard
          label="Experience"
          value={counts.totalExperience}
          helper={`${counts.totalEducation} education · ${counts.totalCertifications} certs`}
          iconName="Building2"
          badgeLabel="DB"
        />
      </section>

      <section
        aria-label="Secondary Portfolio Metrics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <AdminStatCard
          label="Education"
          value={counts.totalEducation}
          iconName="GraduationCap"
          badgeLabel="DB"
        />
        <AdminStatCard
          label="Certifications"
          value={counts.totalCertifications}
          iconName="Award"
          badgeLabel="DB"
        />
        <AdminStatCard
          label="Achievements"
          value={counts.totalAchievements}
          iconName="Trophy"
          badgeLabel="DB"
        />
        <AdminStatCard
          label="Contact Messages"
          value={counts.totalContactMessages}
          helper={`${counts.unreadContactMessages} unread message(s)`}
          iconName="Inbox"
          badgeLabel="Inbox"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card elevated className="p-6 space-y-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="editorial-heading text-2xl font-semibold text-foreground">
                Recent Projects
              </h2>
              <p className="text-xs text-foreground-secondary">
                Most recently updated project documents
              </p>
            </div>
            <Link
              href="/admin/projects"
              className="font-mono text-xs uppercase tracking-wider text-navy dark:text-champagne hover:underline"
            >
              View All →
            </Link>
          </div>

          {summary.recentProjects.length === 0 ? (
            <p className="text-sm text-foreground-secondary">
              No projects stored in MongoDB yet. Create your first project to populate this list.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {summary.recentProjects.map((project) => (
                <div
                  key={project._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {project.title}
                    </p>
                    <p className="font-mono text-[11px] text-foreground-muted">
                      /projects/{project.slug} · {project.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {project.featured ? (
                      <AdminStatusBadge status="featured" />
                    ) : null}
                    <AdminStatusBadge status={project.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-6 lg:col-span-5">
          <Card elevated className="p-6 space-y-4">
            <h2 className="editorial-heading text-2xl font-semibold text-foreground">
              Quick Actions
            </h2>
            <div className="grid gap-2">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href + action.label}
                    href={action.href}
                    className="flex items-center justify-between rounded-sm border border-border bg-background px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-champagne hover:bg-surface-elevated"
                  >
                    <span>{action.label}</span>
                    <Icon className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card elevated className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="editorial-heading text-2xl font-semibold text-foreground">
                Recent Messages
              </h2>
              <Link
                href="/admin/contact-messages"
                className="font-mono text-xs uppercase tracking-wider text-navy dark:text-champagne hover:underline"
              >
                Open Inbox →
              </Link>
            </div>

            {summary.recentMessages.length === 0 ? (
              <p className="text-sm text-foreground-secondary">
                No contact messages received yet.
              </p>
            ) : (
              <div className="space-y-3">
                {summary.recentMessages.map((msg) => (
                  <div
                    key={msg._id}
                    className="rounded-sm border border-border bg-background p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground">
                        {msg.senderName}
                      </p>
                      <AdminStatusBadge
                        status={msg.status === "unread" ? "unread" : "read"}
                        label={msg.status}
                      />
                    </div>
                    <p className="truncate text-xs text-navy dark:text-champagne">
                      {msg.subject}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
