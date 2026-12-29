export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
  errors?: Array<{ field: string; message: string }> | null;
  timestamp?: string;
  traceId?: string | null;
}

export interface PageResponse<T> {
  list: T[];
  total: number;
  offset?: number;
  page?: number;
  maxSize: number;
}

export interface UserProfile {
  userId?: string;
  id?: string;
  username?: string;
  email?: string;
  name?: string;
  orgId?: string;
  roles?: string[];
  permissions?: string[];
}

// ---- Sales ----
export interface Account {
  id: string;
  name: string;
  type?: string | null;
  industry?: string | null;
  website?: string | null;
  description?: string | null;
  assignedUserId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Contact {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
  title?: string | null;
  email?: string | null;
  accountId?: string | null;
  description?: string | null;
  assignedUserId?: string | null;
  createdAt?: string;
}

export interface Lead {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  name?: string | null;
  accountName?: string | null;
  status?: string | null;
  source?: string | null;
  email?: string | null;
  description?: string | null;
  assignedUserId?: string | null;
  createdAt?: string;
}

export interface Opportunity {
  id: string;
  name: string;
  amount?: number | null;
  currency?: string | null;
  probability?: number | null;
  stage?: string | null;
  stageId?: string | null;
  pipelineId?: string | null;
  accountId?: string | null;
  closeDate?: string | null;
  assignedUserId?: string | null;
  createdAt?: string;
}

export interface Pipeline {
  id: string;
  name: string;
  isDefault?: boolean;
  stages?: PipelineStage[];
}

export interface PipelineStage {
  id: string;
  name: string;
  probability?: number;
  sortOrder?: number;
}

// ---- Activity ----
export interface TaskItem {
  id: string;
  name: string;
  status: string;
  priority?: string | null;
  dateStart?: string | null;
  dateEnd?: string | null;
  description?: string | null;
  parentType?: string | null;
  parentId?: string | null;
  accountId?: string | null;
  assignedUserId?: string | null;
  version?: number;
  createdAt?: string;
}

export interface EmailItem {
  id: string;
  name?: string | null;
  status: string;
  isHtml: boolean;
  body?: string | null;
  bodyPlain?: string | null;
  dateSent?: string | null;
  parentType?: string | null;
  parentId?: string | null;
  accountId?: string | null;
  assignedUserId?: string | null;
  sentByUserId?: string | null;
  htiEmailMsgId?: string | null;
  hasAttachment?: boolean;
  createdAt?: string;
}

export interface NoteItem {
  id: string;
  type: string;
  post: string;
  parentType?: string | null;
  parentId?: string | null;
  createdBy?: string | null;
  createdAt?: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  isRead: boolean;
  readAt?: string | null;
  relatedType?: string | null;
  relatedId?: string | null;
  data?: Record<string, unknown> | null;
  createdAt: string;
}

export interface ReminderItem {
  id: string;
  type: string;
  secondsBefore: number;
  entityType: string;
  entityId: string;
  userId: string;
  remindAt: string;
  firedAt?: string | null;
  createdAt?: string;
}

// ---- Docs ----
export interface DocumentFolder {
  id: string;
  name: string;
  parentId?: string | null;
  assignedUserId?: string | null;
  ownerTeamId?: string | null;
  version?: number;
  createdAt?: string;
}

export interface CrmDocument {
  id: string;
  name: string;
  type?: string | null;
  status?: string | null;
  folderId?: string | null;
  fileAttachmentId?: string | null;
  description?: string | null;
  publishDate?: string | null;
  expirationDate?: string | null;
  version?: number;
  createdAt?: string;
}

export interface AttachmentItem {
  id: string;
  name: string;
  mimeType?: string | null;
  sizeBytes?: number;
  scanStatus?: string | null;
  parentType?: string | null;
  parentId?: string | null;
  createdAt?: string;
}

export interface PrintTemplate {
  id: string;
  name: string;
  entityType?: string | null;
  body?: string | null;
  createdAt?: string;
}

// ---- Support ----
export interface SupportCase {
  id: string;
  name: string;
  number?: number | null;
  status: string;
  priority?: string | null;
  type?: string | null;
  accountId?: string | null;
  description?: string | null;
  assignedUserId?: string | null;
  createdAt?: string;
}

export interface KbArticle {
  id: string;
  name: string;
  status?: string | null;
  body?: string | null;
  categoryId?: string | null;
  createdAt?: string;
}

export interface KbCategory {
  id: string;
  name: string;
  parentId?: string | null;
}

// ---- Marketing ----
export interface Campaign {
  id: string;
  name: string;
  type?: string | null;
  status?: string | null;
  budget?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  description?: string | null;
  createdAt?: string;
}

export interface TargetList {
  id: string;
  name: string;
  description?: string | null;
  createdAt?: string;
}

export interface MassEmail {
  id: string;
  name: string;
  campaignId?: string | null;
  status?: string | null;
  subject?: string | null;
  createdAt?: string;
}

// ---- Core ----
export interface AuditEvent {
  id: string;
  actorType?: string;
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  createdAt: string;
}

export interface UserShadow {
  userId: string;
  userName?: string | null;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  isActive?: boolean;
}

export interface OutboxDeadEvent {
  id: string;
  eventType: string;
  aggregateType?: string;
  aggregateId?: string;
  lastError?: string | null;
  createdAt: string;
}
