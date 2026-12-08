import { apiFetch, apiFetchPaginated } from "@/services/api-client";
import { triggerPortfolioRevalidation } from "@/services/revalidate-client";
import type {
  AdminContactMessageRecord,
  AdminListParams,
  AdminListResult,
  AdminSocialLinkRecord,
} from "@/types/admin";

interface BackendSocialLink {
  _id: string;
  platform: string;
  url: string;
  icon?: string;
  displayOrder: number;
  visible: boolean;
}

interface BackendContactMessage {
  _id: string;
  senderName: string;
  email: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "archived";
  receivedAt: string;
}

function mapSocial(doc: BackendSocialLink): AdminSocialLinkRecord {
  return {
    id: doc._id,
    platform: doc.platform,
    url: doc.url,
    iconName: doc.icon || "Globe",
    displayOrder: doc.displayOrder,
    visible: doc.visible,
  };
}

function mapMessage(doc: BackendContactMessage): AdminContactMessageRecord {
  return {
    id: doc._id,
    senderName: doc.senderName,
    email: doc.email,
    subject: doc.subject,
    message: doc.message,
    receivedDate: doc.receivedAt ? String(doc.receivedAt).slice(0, 10) : "",
    status: doc.status,
    read: doc.status !== "unread",
  };
}

export async function getSocialLinks(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminSocialLinkRecord>> {
  const res = await apiFetchPaginated<BackendSocialLink>(
    "/admin/social-links",
    { params: { limit: 50, ...params } }
  );
  return {
    items: res.data.map(mapSocial),
    pagination: res.pagination,
  };
}

export async function createSocialLink(
  payload: Omit<AdminSocialLinkRecord, "id">
): Promise<AdminSocialLinkRecord> {
  const res = await apiFetch<BackendSocialLink>("/admin/social-links", {
    method: "POST",
    body: JSON.stringify({
      platform: payload.platform,
      url: payload.url,
      icon: payload.iconName,
      displayOrder: payload.displayOrder,
      visible: payload.visible,
    }),
  });
  await triggerPortfolioRevalidation();
  return mapSocial(res.data);
}

export async function updateSocialLink(
  id: string,
  payload: Partial<AdminSocialLinkRecord>
): Promise<AdminSocialLinkRecord> {
  const res = await apiFetch<BackendSocialLink>(`/admin/social-links/${id}`, {
    method: "PATCH",
    body: JSON.stringify({
      ...(payload.platform !== undefined ? { platform: payload.platform } : {}),
      ...(payload.url !== undefined ? { url: payload.url } : {}),
      ...(payload.iconName !== undefined ? { icon: payload.iconName } : {}),
      ...(payload.displayOrder !== undefined
        ? { displayOrder: payload.displayOrder }
        : {}),
      ...(payload.visible !== undefined ? { visible: payload.visible } : {}),
    }),
  });
  await triggerPortfolioRevalidation();
  return mapSocial(res.data);
}

export async function deleteSocialLink(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/social-links/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}

export async function getContactMessages(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminContactMessageRecord>> {
  const res = await apiFetchPaginated<BackendContactMessage>(
    "/admin/contact-messages",
    { params: { ...params } }
  );
  return {
    items: res.data.map(mapMessage),
    pagination: res.pagination,
  };
}

export async function updateContactMessageStatus(
  id: string,
  status: "unread" | "read" | "archived"
): Promise<AdminContactMessageRecord> {
  const res = await apiFetch<BackendContactMessage>(
    `/admin/contact-messages/${id}/${status}`,
    { method: "PATCH" }
  );
  return mapMessage(res.data);
}

export async function deleteContactMessage(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/contact-messages/${id}`, {
    method: "DELETE",
  });
}
