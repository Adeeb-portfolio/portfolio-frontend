import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("http://") ||
      val.startsWith("https://") ||
      val.startsWith("mailto:"),
    "Must be a valid URL (https://...) or relative path (/...)."
  );

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid administrator email."),
  password: z
    .string()
    .min(1, "Password is required.")
    .max(128, "Password is too long."),
  rememberMe: z.boolean(),
});

export const adminForgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid administrator email."),
});

export const adminResetPasswordSchema = z
  .object({
    token: z.string().trim().min(20, "Invalid or missing reset token."),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password must not exceed 72 characters."),
    confirmPassword: z.string().min(8, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const adminProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  designation: z.string().trim().min(2, "Designation is required.").max(160),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().max(40),
  location: z.string().trim().min(2, "Location is required.").max(120),
  shortIntroduction: z.string().trim().min(10, "Introduction is too short.").max(500),
  profileImageUrl: optionalUrlSchema,
  linkedinUrl: optionalUrlSchema,
  githubUrl: optionalUrlSchema,
  resumeReference: z.string().trim().max(200),
});

export const adminHeroSchema = z.object({
  greetingText: z.string().trim().min(1, "Greeting is required.").max(60),
  mainHeading: z.string().trim().min(5, "Main heading is required.").max(160),
  supportingDescription: z.string().trim().min(10, "Description is required.").max(500),
  designation: z.string().trim().min(2, "Designation is required.").max(160),
  primaryCtaLabel: z.string().trim().min(2, "Primary CTA label is required.").max(60),
  primaryCtaHref: z.string().trim().min(1, "Primary CTA link is required.").max(120),
  secondaryCtaLabel: z.string().trim().min(2, "Secondary CTA label is required.").max(60),
  secondaryCtaHref: z.string().trim().min(1, "Secondary CTA link is required.").max(120),
  heroImageUrl: optionalUrlSchema,
  showSocialLinks: z.boolean(),
  visible: z.boolean(),
});

export const adminAboutSchema = z.object({
  biography: z.string().trim().min(20, "Biography must be at least 20 characters.").max(4000),
  careerObjective: z.string().trim().min(10, "Career objective is required.").max(1000),
  professionalInterests: z.string().trim().min(3, "Add at least one interest.").max(1000),
  personalIntroduction: z.string().trim().min(10, "Personal introduction is required.").max(1000),
  profileImageUrl: optionalUrlSchema,
  visible: z.boolean(),
});

export const adminSkillCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(80),
  description: z.string().trim().min(5, "Description is required.").max(300),
  iconName: z.string().trim().min(2, "Icon name is required.").max(40),
  displayOrder: z.number().int().min(1).max(999),
  visible: z.boolean(),
});

export const adminSkillSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required.").max(80),
  categoryId: z.string().trim().min(1, "Category is required."),
  description: z.string().trim().max(300),
  iconName: z.string().trim().min(2, "Icon name is required.").max(40),
  proficiencyLevel: z.string().trim().max(40).optional(),
  featured: z.boolean(),
  displayOrder: z.number().int().min(1).max(999),
  visible: z.boolean(),
});

export const adminProjectSchema = z.object({
  title: z.string().trim().min(2, "Project title is required.").max(140),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers, and hyphens."),
  shortDescription: z.string().trim().min(10, "Short description is required.").max(320),
  fullDescription: z.string().trim().min(20, "Full description is required.").max(5000),
  coverImageUrl: optionalUrlSchema,
  galleryImagesText: z.string().trim().max(2000),
  technologiesText: z.string().trim().min(2, "Add at least one technology.").max(500),
  category: z.string().trim().min(2, "Category is required.").max(80),
  githubUrl: optionalUrlSchema,
  liveDemoUrl: optionalUrlSchema,
  featured: z.boolean(),
  status: z.enum(["published", "draft"]),
  visible: z.boolean(),
  displayOrder: z.number().int().min(1).max(999),
  startDate: z.string().trim().max(30),
  completionDate: z.string().trim().max(30),
});

export const adminExperienceSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required.").max(120),
  jobTitle: z.string().trim().min(2, "Job title is required.").max(120),
  employmentType: z.string().trim().min(2, "Employment type is required.").max(60),
  location: z.string().trim().min(2, "Location is required.").max(120),
  startDate: z.string().trim().min(2, "Start date is required.").max(40),
  endDate: z.string().trim().max(40),
  currentlyWorking: z.boolean(),
  responsibilitiesText: z.string().trim().max(2000),
  technologiesText: z.string().trim().max(500),
  displayOrder: z.number().int().min(1).max(999),
  visible: z.boolean(),
});

export const adminEducationSchema = z.object({
  institution: z.string().trim().min(2, "Institution is required.").max(160),
  university: z.string().trim().min(2, "University is required.").max(160),
  degree: z.string().trim().min(2, "Degree is required.").max(140),
  fieldOfStudy: z.string().trim().min(2, "Field of study is required.").max(120),
  startYear: z.string().trim().min(4, "Start year is required.").max(10),
  endYear: z.string().trim().min(4, "End year is required.").max(20),
  description: z.string().trim().max(1000),
  displayOrder: z.number().int().min(1).max(999),
  visible: z.boolean(),
});

export const adminCertificationSchema = z.object({
  name: z.string().trim().min(2, "Certificate name is required.").max(140),
  issuingOrganization: z.string().trim().min(2, "Issuing organization is required.").max(140),
  issueDate: z.string().trim().min(2, "Issue date is required.").max(40),
  expiryDate: z.string().trim().max(40),
  credentialId: z.string().trim().max(100),
  credentialUrl: optionalUrlSchema,
  certificateImageUrl: optionalUrlSchema,
  visible: z.boolean(),
});

export const adminAchievementSchema = z.object({
  title: z.string().trim().min(2, "Achievement title is required.").max(140),
  description: z.string().trim().min(10, "Description is required.").max(1000),
  organization: z.string().trim().min(2, "Organization is required.").max(140),
  achievementDate: z.string().trim().min(2, "Date is required.").max(40),
  supportingImageUrl: optionalUrlSchema,
  externalUrl: optionalUrlSchema,
  visible: z.boolean(),
});

export const adminSocialLinkSchema = z.object({
  platform: z.string().trim().min(2, "Platform name is required.").max(60),
  url: z.string().trim().min(3, "URL is required.").max(300),
  iconName: z.string().trim().min(2, "Icon name is required.").max(40),
  displayOrder: z.number().int().min(1).max(999),
  visible: z.boolean(),
});

export const adminNavigationSchema = z.object({
  label: z.string().trim().min(1, "Label is required.").max(60),
  url: z.string().trim().min(1, "Route or URL is required.").max(200),
  displayOrder: z.number().int().min(1).max(999),
  visible: z.boolean(),
  isExternal: z.boolean(),
});

export const adminFooterSchema = z.object({
  description: z.string().trim().min(5, "Footer description is required.").max(400),
  copyrightText: z.string().trim().min(3, "Copyright text is required.").max(140),
  quickLinksSummary: z.string().trim().max(400),
  socialLinksSummary: z.string().trim().max(400),
  contactInfoSummary: z.string().trim().max(400),
  visible: z.boolean(),
});

export const adminSeoSettingsSchema = z.object({
  defaultMetaTitle: z.string().trim().min(5, "Default title is required.").max(140),
  defaultMetaDescription: z.string().trim().min(10, "Default description is required.").max(320),
  siteUrl: z.string().trim().url("Enter a valid site URL."),
  defaultKeywords: z.string().trim().max(400),
  ogImageUrl: optionalUrlSchema,
  twitterCardType: z.enum(["summary", "summary_large_image"]),
  allowIndexing: z.boolean(),
  allowFollow: z.boolean(),
});

export const adminPageSeoSchema = z.object({
  seoTitle: z.string().trim().min(2, "SEO title is required.").max(140),
  metaDescription: z.string().trim().min(10, "Meta description is required.").max(320),
  focusKeyword: z.string().trim().max(80),
  canonicalUrl: z.string().trim().min(1, "Canonical URL is required.").max(300),
  robotsIndex: z.boolean(),
  robotsFollow: z.boolean(),
});

export const adminWebsiteSettingsSchema = z.object({
  websiteName: z.string().trim().min(2, "Website name is required.").max(120),
  websiteUrl: z.string().trim().url("Enter a valid website URL."),
  contactEmail: z.string().trim().email("Enter a valid contact email."),
  contactPhone: z.string().trim().max(40),
  defaultLocation: z.string().trim().min(2, "Default location is required.").max(120),
  maintenanceMode: z.boolean(),
  defaultLanguage: z.string().trim().min(2).max(20),
  timezone: z.string().trim().min(2).max(60),
});
