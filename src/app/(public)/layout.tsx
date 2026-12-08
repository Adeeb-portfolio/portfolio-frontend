import React, { Suspense } from "react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import {
  getFooterConfig,
  getNavigationItems,
  getProfile,
} from "@/services/portfolio-service";
import {
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_NAVIGATION,
} from "@/config/portfolio-defaults";
import type { ProfileData } from "@/types/portfolio";

const FALLBACK_PROFILE: ProfileData = {
  fullName: "Mohammad Adeeb",
  wordmark: "MA",
  designation: "Full Stack Developer | Data Science & AI/ML Enthusiast",
  location: "Nanded, Maharashtra, India",
  availabilityStatus: "Available",
  emailPlaceholder: "",
  profileImage: { url: "", alt: "Mohammad Adeeb", isPlaceholder: true },
  resumeUrl: null,
  resumeLabel: "Resume",
  socialLinks: [],
};

async function PublicChrome({ children }: { children: React.ReactNode }) {
  const [profileRes, navigation, footer] = await Promise.all([
    getProfile(),
    getNavigationItems(),
    getFooterConfig(),
  ]);

  const profile = profileRes.profile;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <PublicNavbar
        wordmark={profile.wordmark}
        fullName={profile.fullName}
        navigation={navigation}
        resumeUrl={profile.resumeUrl}
        resumeLabel={profile.resumeLabel}
      />
      <main className="flex-1">{children}</main>
      <PublicFooter profile={profile} footer={footer} />
    </div>
  );
}

function PublicChromeFallback({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <PublicNavbar
        wordmark={FALLBACK_PROFILE.wordmark}
        fullName={FALLBACK_PROFILE.fullName}
        navigation={DEFAULT_NAVIGATION}
        resumeUrl={FALLBACK_PROFILE.resumeUrl}
        resumeLabel={FALLBACK_PROFILE.resumeLabel}
      />
      <main className="flex-1">{children}</main>
      <PublicFooter profile={FALLBACK_PROFILE} footer={DEFAULT_FOOTER_CONFIG} />
    </div>
  );
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<PublicChromeFallback>{children}</PublicChromeFallback>}>
      <PublicChrome>{children}</PublicChrome>
    </Suspense>
  );
}
