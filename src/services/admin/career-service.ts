import { apiFetch, apiFetchPaginated } from "@/services/api-client";
import { triggerPortfolioRevalidation } from "@/services/revalidate-client";
import type {
  AdminAchievementRecord,
  AdminCertificationRecord,
  AdminEducationRecord,
  AdminExperienceRecord,
  AdminListParams,
  AdminListResult,
} from "@/types/admin";

interface BackendExperience {
  _id: string;
  companyName: string;
  jobTitle: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  responsibilities: string[];
  technologies: string[];
  displayOrder: number;
  visible: boolean;
}

interface BackendEducation {
  _id: string;
  institution: string;
  university: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
  description?: string;
  displayOrder: number;
  visible: boolean;
}

interface BackendCertification {
  _id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  certificateImage?: { url?: string };
  displayOrder?: number;
  visible: boolean;
}

interface BackendAchievement {
  _id: string;
  title: string;
  description: string;
  organization: string;
  achievementDate: string;
  supportingImage?: { url?: string };
  externalUrl?: string;
  displayOrder?: number;
  visible: boolean;
}

function mapExperience(doc: BackendExperience): AdminExperienceRecord {
  return {
    id: doc._id,
    companyName: doc.companyName,
    jobTitle: doc.jobTitle,
    employmentType: doc.employmentType,
    location: doc.location,
    startDate: doc.startDate,
    endDate: doc.endDate,
    currentlyWorking: doc.currentlyWorking,
    responsibilities: doc.responsibilities || [],
    technologies: doc.technologies || [],
    displayOrder: doc.displayOrder,
    visible: doc.visible,
  };
}

function mapEducation(doc: BackendEducation): AdminEducationRecord {
  return {
    id: doc._id,
    institution: doc.institution,
    university: doc.university,
    degree: doc.degree,
    fieldOfStudy: doc.fieldOfStudy,
    startYear: doc.startYear,
    endYear: doc.endYear,
    description: doc.description || "",
    displayOrder: doc.displayOrder,
    visible: doc.visible,
  };
}

function mapCertification(doc: BackendCertification): AdminCertificationRecord {
  return {
    id: doc._id,
    name: doc.name,
    issuingOrganization: doc.issuingOrganization,
    issueDate: doc.issueDate,
    expiryDate: doc.expiryDate || "",
    credentialId: doc.credentialId || "",
    credentialUrl: doc.credentialUrl || "",
    certificateImageUrl: doc.certificateImage?.url || "",
    displayOrder: doc.displayOrder,
    visible: doc.visible,
  };
}

function mapAchievement(doc: BackendAchievement): AdminAchievementRecord {
  return {
    id: doc._id,
    title: doc.title,
    description: doc.description,
    organization: doc.organization,
    achievementDate: doc.achievementDate,
    supportingImageUrl: doc.supportingImage?.url || "",
    externalUrl: doc.externalUrl || "",
    displayOrder: doc.displayOrder,
    visible: doc.visible,
  };
}

export async function getExperiences(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminExperienceRecord>> {
  const res = await apiFetchPaginated<BackendExperience>("/admin/experience", {
    params: { ...params },
  });
  return {
    items: res.data.map(mapExperience),
    pagination: res.pagination,
  };
}

export async function createExperience(
  payload: Omit<AdminExperienceRecord, "id">
): Promise<AdminExperienceRecord> {
  const res = await apiFetch<BackendExperience>("/admin/experience", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  await triggerPortfolioRevalidation();
  return mapExperience(res.data);
}

export async function updateExperience(
  id: string,
  payload: Partial<AdminExperienceRecord>
): Promise<AdminExperienceRecord> {
  const res = await apiFetch<BackendExperience>(`/admin/experience/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  await triggerPortfolioRevalidation();
  return mapExperience(res.data);
}

export async function deleteExperience(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/experience/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}

export async function getEducationRecords(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminEducationRecord>> {
  const res = await apiFetchPaginated<BackendEducation>("/admin/education", {
    params: { ...params },
  });
  return {
    items: res.data.map(mapEducation),
    pagination: res.pagination,
  };
}

export async function createEducationRecord(
  payload: Omit<AdminEducationRecord, "id">
): Promise<AdminEducationRecord> {
  const res = await apiFetch<BackendEducation>("/admin/education", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  await triggerPortfolioRevalidation();
  return mapEducation(res.data);
}

export async function updateEducationRecord(
  id: string,
  payload: Partial<AdminEducationRecord>
): Promise<AdminEducationRecord> {
  const res = await apiFetch<BackendEducation>(`/admin/education/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  await triggerPortfolioRevalidation();
  return mapEducation(res.data);
}

export async function deleteEducationRecord(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/education/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}

export async function getCertifications(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminCertificationRecord>> {
  const res = await apiFetchPaginated<BackendCertification>(
    "/admin/certifications",
    { params: { ...params } }
  );
  return {
    items: res.data.map(mapCertification),
    pagination: res.pagination,
  };
}

export async function createCertification(
  payload: Omit<AdminCertificationRecord, "id">
): Promise<AdminCertificationRecord> {
  const res = await apiFetch<BackendCertification>("/admin/certifications", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      issuingOrganization: payload.issuingOrganization,
      issueDate: payload.issueDate,
      expiryDate: payload.expiryDate,
      credentialId: payload.credentialId,
      credentialUrl: payload.credentialUrl,
      certificateImage: {
        url: payload.certificateImageUrl,
        alt: payload.name,
      },
      displayOrder: payload.displayOrder ?? 1,
      visible: payload.visible,
    }),
  });
  await triggerPortfolioRevalidation();
  return mapCertification(res.data);
}

export async function updateCertification(
  id: string,
  payload: Partial<AdminCertificationRecord>
): Promise<AdminCertificationRecord> {
  const res = await apiFetch<BackendCertification>(
    `/admin/certifications/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        ...(payload.name !== undefined ? { name: payload.name } : {}),
        ...(payload.issuingOrganization !== undefined
          ? { issuingOrganization: payload.issuingOrganization }
          : {}),
        ...(payload.issueDate !== undefined
          ? { issueDate: payload.issueDate }
          : {}),
        ...(payload.expiryDate !== undefined
          ? { expiryDate: payload.expiryDate }
          : {}),
        ...(payload.credentialId !== undefined
          ? { credentialId: payload.credentialId }
          : {}),
        ...(payload.credentialUrl !== undefined
          ? { credentialUrl: payload.credentialUrl }
          : {}),
        ...(payload.certificateImageUrl !== undefined
          ? {
              certificateImage: {
                url: payload.certificateImageUrl,
                alt: payload.name || "Certificate image",
              },
            }
          : {}),
        ...(payload.visible !== undefined ? { visible: payload.visible } : {}),
      }),
    }
  );
  await triggerPortfolioRevalidation();
  return mapCertification(res.data);
}

export async function deleteCertification(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/certifications/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}

export async function getAchievements(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminAchievementRecord>> {
  const res = await apiFetchPaginated<BackendAchievement>(
    "/admin/achievements",
    { params: { ...params } }
  );
  return {
    items: res.data.map(mapAchievement),
    pagination: res.pagination,
  };
}

export async function createAchievement(
  payload: Omit<AdminAchievementRecord, "id">
): Promise<AdminAchievementRecord> {
  const res = await apiFetch<BackendAchievement>("/admin/achievements", {
    method: "POST",
    body: JSON.stringify({
      title: payload.title,
      description: payload.description,
      organization: payload.organization,
      achievementDate: payload.achievementDate,
      supportingImage: {
        url: payload.supportingImageUrl,
        alt: payload.title,
      },
      externalUrl: payload.externalUrl,
      displayOrder: payload.displayOrder ?? 1,
      visible: payload.visible,
    }),
  });
  await triggerPortfolioRevalidation();
  return mapAchievement(res.data);
}

export async function updateAchievement(
  id: string,
  payload: Partial<AdminAchievementRecord>
): Promise<AdminAchievementRecord> {
  const res = await apiFetch<BackendAchievement>(
    `/admin/achievements/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        ...(payload.title !== undefined ? { title: payload.title } : {}),
        ...(payload.description !== undefined
          ? { description: payload.description }
          : {}),
        ...(payload.organization !== undefined
          ? { organization: payload.organization }
          : {}),
        ...(payload.achievementDate !== undefined
          ? { achievementDate: payload.achievementDate }
          : {}),
        ...(payload.supportingImageUrl !== undefined
          ? {
              supportingImage: {
                url: payload.supportingImageUrl,
                alt: payload.title || "Achievement image",
              },
            }
          : {}),
        ...(payload.externalUrl !== undefined
          ? { externalUrl: payload.externalUrl }
          : {}),
        ...(payload.visible !== undefined ? { visible: payload.visible } : {}),
      }),
    }
  );
  await triggerPortfolioRevalidation();
  return mapAchievement(res.data);
}

export async function deleteAchievement(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/achievements/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}
