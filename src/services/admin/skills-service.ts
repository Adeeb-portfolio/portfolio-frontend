import { apiFetch, apiFetchPaginated } from "@/services/api-client";
import { triggerPortfolioRevalidation } from "@/services/revalidate-client";
import type {
  AdminListParams,
  AdminListResult,
  AdminSkillCategoryRecord,
  AdminSkillRecord,
} from "@/types/admin";

interface BackendCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  displayOrder: number;
  visible: boolean;
  status?: "active" | "inactive";
}

interface BackendSkill {
  _id: string;
  name: string;
  description?: string;
  category: string | { _id: string; name: string; slug: string };
  icon?: string;
  proficiencyLevel?: string;
  featured: boolean;
  displayOrder: number;
  visible: boolean;
  status?: "active" | "inactive";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapCategory(doc: BackendCategory): AdminSkillCategoryRecord {
  return {
    id: doc._id,
    name: doc.name,
    slug: doc.slug,
    description: doc.description || "",
    iconName: doc.icon || "FolderTree",
    displayOrder: doc.displayOrder,
    visible: doc.visible,
    status: doc.status,
  };
}

function mapSkill(doc: BackendSkill): AdminSkillRecord {
  const categoryObj =
    typeof doc.category === "object" && doc.category !== null
      ? doc.category
      : null;

  return {
    id: doc._id,
    name: doc.name,
    categoryId: categoryObj ? categoryObj._id : String(doc.category),
    categoryName: categoryObj ? categoryObj.name : "Uncategorized",
    description: doc.description || "",
    iconName: doc.icon || "Code2",
    proficiencyLevel: doc.proficiencyLevel || "",
    featured: doc.featured,
    displayOrder: doc.displayOrder,
    visible: doc.visible,
    status: doc.status,
  };
}

export async function getSkillCategories(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminSkillCategoryRecord>> {
  const res = await apiFetchPaginated<BackendCategory>(
    "/admin/skill-categories",
    { params: { limit: 50, ...params } }
  );
  return {
    items: res.data.map(mapCategory),
    pagination: res.pagination,
  };
}

export async function createSkillCategory(
  payload: Omit<AdminSkillCategoryRecord, "id" | "slug">
): Promise<AdminSkillCategoryRecord> {
  const res = await apiFetch<BackendCategory>("/admin/skill-categories", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      slug: slugify(payload.name),
      description: payload.description,
      icon: payload.iconName,
      displayOrder: payload.displayOrder,
      visible: payload.visible,
      status: "active",
    }),
  });
  await triggerPortfolioRevalidation();
  return mapCategory(res.data);
}

export async function updateSkillCategory(
  id: string,
  payload: Partial<AdminSkillCategoryRecord>
): Promise<AdminSkillCategoryRecord> {
  const res = await apiFetch<BackendCategory>(`/admin/skill-categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify({
      ...(payload.name !== undefined
        ? { name: payload.name, slug: slugify(payload.name) }
        : {}),
      ...(payload.description !== undefined
        ? { description: payload.description }
        : {}),
      ...(payload.iconName !== undefined ? { icon: payload.iconName } : {}),
      ...(payload.displayOrder !== undefined
        ? { displayOrder: payload.displayOrder }
        : {}),
      ...(payload.visible !== undefined ? { visible: payload.visible } : {}),
    }),
  });
  await triggerPortfolioRevalidation();
  return mapCategory(res.data);
}

export async function deleteSkillCategory(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/skill-categories/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}

export async function getSkills(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminSkillRecord>> {
  const res = await apiFetchPaginated<BackendSkill>("/admin/skills", {
    params: { ...params },
  });
  return {
    items: res.data.map(mapSkill),
    pagination: res.pagination,
  };
}

export async function createSkill(
  payload: Omit<AdminSkillRecord, "id" | "categoryName">
): Promise<AdminSkillRecord> {
  const res = await apiFetch<BackendSkill>("/admin/skills", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      category: payload.categoryId,
      description: payload.description,
      icon: payload.iconName,
      proficiencyLevel: payload.proficiencyLevel || undefined,
      featured: payload.featured,
      displayOrder: payload.displayOrder,
      visible: payload.visible,
      status: "active",
    }),
  });
  await triggerPortfolioRevalidation();
  return mapSkill(res.data);
}

export async function updateSkill(
  id: string,
  payload: Partial<AdminSkillRecord>
): Promise<AdminSkillRecord> {
  const res = await apiFetch<BackendSkill>(`/admin/skills/${id}`, {
    method: "PATCH",
    body: JSON.stringify({
      ...(payload.name !== undefined ? { name: payload.name } : {}),
      ...(payload.categoryId !== undefined
        ? { category: payload.categoryId }
        : {}),
      ...(payload.description !== undefined
        ? { description: payload.description }
        : {}),
      ...(payload.iconName !== undefined ? { icon: payload.iconName } : {}),
      ...(payload.proficiencyLevel !== undefined
        ? { proficiencyLevel: payload.proficiencyLevel }
        : {}),
      ...(payload.featured !== undefined ? { featured: payload.featured } : {}),
      ...(payload.displayOrder !== undefined
        ? { displayOrder: payload.displayOrder }
        : {}),
      ...(payload.visible !== undefined ? { visible: payload.visible } : {}),
    }),
  });
  await triggerPortfolioRevalidation();
  return mapSkill(res.data);
}

export async function deleteSkill(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/skills/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}
