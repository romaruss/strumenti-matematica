import { execFile } from 'node:child_process'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { readdir, rename, writeFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { promisify } from 'node:util'
import type { ActivityDefinition, ActivityMetadata } from '../shared/schema'
import { db } from './db'

const execFileAsync = promisify(execFile)

const CANVA_API_URL = 'https://api.canva.com/rest/v1'
const CANVA_AUTH_URL = 'https://www.canva.com/api/oauth/authorize'
const CANVA_TOKEN_URL = 'https://api.canva.com/rest/v1/oauth/token'
const TOKEN_SETTING_KEY = 'canva_tokens'
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000
const EXPORT_TIMEOUT_MS = 90 * 1000

const clientId = process.env.CANVA_CLIENT_ID?.trim()
const clientSecret = process.env.CANVA_CLIENT_SECRET?.trim()
const appBaseUrl = (process.env.APP_BASE_URL ?? 'http://localhost:3022').replace(/\/+$/, '')
const redirectUri =
  process.env.CANVA_REDIRECT_URI?.trim() || `${appBaseUrl}/api/canva/callback`
const scopes = process.env.CANVA_SCOPES?.trim() || 'design:meta:read design:content:read'
const canvaDataDir = process.env.CANVA_DATA_DIR ?? resolve(process.cwd(), 'data', 'canva')
const configuredDpi = Number(process.env.CANVA_PDF_DPI ?? 200)
const pdfDpi =
  Number.isFinite(configuredDpi) && configuredDpi >= 72
    ? Math.min(600, Math.round(configuredDpi))
    : 200

mkdirSync(canvaDataDir, { recursive: true })

export class CanvaError extends Error {
  status: number
  code?: string

  constructor(message: string, status = 500, code?: string) {
    super(message)
    this.name = 'CanvaError'
    this.status = status
    this.code = code
  }
}

interface CanvaTokens {
  accessToken: string
  refreshToken: string
  expiresAt: number
  scope?: string
}

interface CanvaTokenResponse {
  access_token: string
  refresh_token?: string
  token_type: string
  expires_in: number
  scope?: string
  code?: string
  message?: string
  error?: string
  error_description?: string
}

interface CanvaDesignApi {
  id: string
  title?: string
  thumbnail?: { width: number; height: number; url: string }
  page_count?: number
  updated_at?: number | string
  urls?: { edit_url?: string; view_url?: string }
}

function toIsoDate(value?: number | string): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const timestamp =
    typeof value === 'number'
      ? value * 1000
      : /^\d+$/.test(value)
        ? Number(value) * 1000
        : Date.parse(value)
  if (!Number.isFinite(timestamp)) return undefined
  return new Date(timestamp).toISOString()
}

export interface CanvaDesignSummary {
  id: string
  title: string
  thumbnailUrl?: string
  pageCount?: number
  updatedAt?: string
  viewUrl?: string
  editUrl?: string
}

interface CanvaExportJob {
  id: string
  status: 'failed' | 'in_progress' | 'success'
  urls?: string[]
  error?: { code?: string; message?: string }
}

export interface CanvaAssetRecord {
  id: string
  designId: string
  title: string
  format: 'png' | 'pdf'
  mimeType: string
  fileName: string
  filePath: string
  page: number
  totalPages: number
  createdAt: string
}

export interface CanvaAssetSummary {
  id: string
  format: 'png' | 'pdf'
  mimeType: string
  page: number
  totalPages: number
  url: string
}

export interface CanvaImportInput {
  designId: string
  title?: string
  format: 'png' | 'pdf'
  pages?: number[]
  subject?: ActivityMetadata['subject']
  grade?: number[]
  tags?: string[]
  authorId?: string
  isPublished?: boolean
}

export interface CanvaImportResult {
  activities: ActivityDefinition[]
  assets: CanvaAssetSummary[]
  pdfAsset?: CanvaAssetSummary
}

export function canvaConfigured(): boolean {
  return Boolean(clientId && clientSecret)
}

export function canvaRedirectUri(): string {
  return redirectUri
}

export function canvaAppBaseUrl(): string {
  return appBaseUrl
}

function getSetting(key: string): string | undefined {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined
  return row?.value
}

function setSetting(key: string, value: string): void {
  db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
  ).run(key, value)
}

function getStoredTokens(): CanvaTokens | null {
  const raw = getSetting(TOKEN_SETTING_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Partial<CanvaTokens>
    if (
      typeof parsed.accessToken === 'string' &&
      typeof parsed.refreshToken === 'string' &&
      typeof parsed.expiresAt === 'number'
    ) {
      return {
        accessToken: parsed.accessToken,
        refreshToken: parsed.refreshToken,
        expiresAt: parsed.expiresAt,
        scope: parsed.scope,
      }
    }
  } catch {
    /* token corrotto: l'utente dovrà ricollegare Canva */
  }

  return null
}

function saveTokens(tokens: CanvaTokens): void {
  setSetting(TOKEN_SETTING_KEY, JSON.stringify(tokens))
}

export function isCanvaConnected(): boolean {
  return Boolean(getStoredTokens()?.refreshToken)
}

export function clearCanvaTokens(): void {
  db.prepare('DELETE FROM settings WHERE key = ?').run(TOKEN_SETTING_KEY)
}

async function requestToken(
  body: Record<string, string>,
  previousRefreshToken?: string,
): Promise<CanvaTokens> {
  if (!clientId || !clientSecret) {
    throw new CanvaError(
      'Canva non configurato: imposta CANVA_CLIENT_ID e CANVA_CLIENT_SECRET.',
      503,
    )
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
  const response = await fetch(CANVA_TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(body),
  })

  const data = (await response.json().catch(() => null)) as CanvaTokenResponse | null

  if (!response.ok || !data?.access_token) {
    throw new CanvaError(
      data?.message ?? data?.error_description ?? data?.error ?? `Token Canva ${response.status}`,
      response.status,
      data?.code,
    )
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? previousRefreshToken ?? '',
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
    scope: data.scope,
  }
}

let refreshInFlight: Promise<CanvaTokens> | null = null

async function refreshAccessToken(): Promise<CanvaTokens> {
  if (refreshInFlight) return refreshInFlight

  refreshInFlight = (async () => {
    const tokens = getStoredTokens()
    if (!tokens?.refreshToken) {
      throw new CanvaError('Account Canva non collegato.', 401)
    }

    const refreshed = await requestToken(
      {
        grant_type: 'refresh_token',
        refresh_token: tokens.refreshToken,
      },
      tokens.refreshToken,
    )
    saveTokens(refreshed)
    return refreshed
  })().finally(() => {
    refreshInFlight = null
  })

  return refreshInFlight
}

async function getAccessToken(forceRefresh = false): Promise<string> {
  const tokens = getStoredTokens()
  if (!tokens) throw new CanvaError('Account Canva non collegato.', 401)

  if (forceRefresh || !tokens.accessToken || Date.now() > tokens.expiresAt - 60_000) {
    const refreshed = await refreshAccessToken()
    return refreshed.accessToken
  }

  return tokens.accessToken
}

async function canvaApiFetch<T>(
  path: string,
  init: RequestInit = {},
  retry = true,
): Promise<T> {
  const token = await getAccessToken()
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${CANVA_API_URL}${path}`, { ...init, headers })

  if (response.status === 401 && retry) {
    await refreshAccessToken()
    return canvaApiFetch<T>(path, init, false)
  }

  const body = (await response.json().catch(() => null)) as
    | (T & { code?: string; message?: string })
    | null

  if (!response.ok) {
    throw new CanvaError(
      body?.message ?? `Canva API ${response.status}`,
      response.status,
      body?.code,
    )
  }

  if (!body) throw new CanvaError('Risposta Canva non valida.', 502)
  return body as T
}

export function createCanvaAuthorizationUrl(): string {
  if (!canvaConfigured()) {
    throw new CanvaError(
      'Canva non configurato: imposta CANVA_CLIENT_ID e CANVA_CLIENT_SECRET.',
      503,
    )
  }

  const state = randomUUID()
  const verifier = randomBytes(64).toString('base64url')
  const challenge = createHash('sha256').update(verifier).digest('base64url')
  const now = Date.now()

  db.prepare('DELETE FROM canva_oauth_states WHERE createdAt < ?').run(
    now - OAUTH_STATE_TTL_MS,
  )
  db.prepare(
    'INSERT INTO canva_oauth_states (state, verifier, createdAt) VALUES (?, ?, ?)',
  ).run(state, verifier, now)

  const params = new URLSearchParams({
    code_challenge: challenge,
    code_challenge_method: 'S256',
    scope: scopes,
    response_type: 'code',
    client_id: clientId!,
    state,
    redirect_uri: redirectUri,
  })

  return `${CANVA_AUTH_URL}?${params.toString()}`
}

export function consumeCanvaOAuthState(state: string): string | null {
  const row = db
    .prepare('SELECT verifier, createdAt FROM canva_oauth_states WHERE state = ?')
    .get(state) as { verifier: string; createdAt: number } | undefined

  db.prepare('DELETE FROM canva_oauth_states WHERE state = ?').run(state)

  if (!row) return null
  if (Date.now() - row.createdAt > OAUTH_STATE_TTL_MS) return null
  return row.verifier
}

export async function exchangeCanvaAuthorizationCode(
  code: string,
  verifier: string,
): Promise<void> {
  const tokens = await requestToken({
    grant_type: 'authorization_code',
    code,
    code_verifier: verifier,
    redirect_uri: redirectUri,
  })
  saveTokens(tokens)
}

function mapDesign(design: CanvaDesignApi): CanvaDesignSummary {
  return {
    id: design.id,
    title: design.title?.trim() || 'Design senza titolo',
    thumbnailUrl: design.thumbnail?.url,
    pageCount: design.page_count,
    updatedAt: toIsoDate(design.updated_at),
    viewUrl: design.urls?.view_url,
    editUrl: design.urls?.edit_url,
  }
}

export async function listCanvaDesigns(
  query?: string,
  continuation?: string,
): Promise<{ items: CanvaDesignSummary[]; continuation?: string }> {
  const params = new URLSearchParams({
    limit: '50',
    sort_by: 'modified_descending',
    ownership: 'owned',
  })

  if (query?.trim()) params.set('query', query.trim().slice(0, 255))
  if (continuation) params.set('continuation', continuation)

  const data = await canvaApiFetch<{ items: CanvaDesignApi[]; continuation?: string }>(
    `/designs?${params.toString()}`,
  )

  return {
    items: data.items.map(mapDesign),
    continuation: data.continuation,
  }
}

async function getCanvaDesign(designId: string): Promise<CanvaDesignSummary> {
  const data = await canvaApiFetch<{ design: CanvaDesignApi }>(
    `/designs/${encodeURIComponent(designId)}`,
  )
  return mapDesign(data.design)
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms))
}

async function exportCanvaDesign(
  designId: string,
  format: 'png' | 'pdf',
  pages?: number[],
): Promise<string[]> {
  const formatPayload: Record<string, unknown> = { type: format }
  if (format === 'pdf') formatPayload.size = 'a4'
  if (pages?.length) formatPayload.pages = pages

  const created = await canvaApiFetch<{ job: CanvaExportJob }>('/exports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      design_id: designId,
      format: formatPayload,
    }),
  })

  let job = created.job
  const deadline = Date.now() + EXPORT_TIMEOUT_MS

  while (job.status === 'in_progress') {
    if (Date.now() > deadline) {
      throw new CanvaError('Timeout durante l’esportazione da Canva.', 504)
    }
    await sleep(1500)
    const polled = await canvaApiFetch<{ job: CanvaExportJob }>(
      `/exports/${encodeURIComponent(job.id)}`,
    )
    job = polled.job
  }

  if (job.status !== 'success' || !job.urls?.length) {
    throw new CanvaError(
      job.error?.message ?? 'Esportazione Canva non riuscita.',
      502,
      job.error?.code,
    )
  }

  return job.urls
}

async function downloadCanvaFile(url: string, filePath: string): Promise<void> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new CanvaError(`Download del file Canva fallito (${response.status}).`, 502)
  }
  const buffer = Buffer.from(await response.arrayBuffer())
  await writeFile(filePath, buffer)
}

function insertCanvaAsset(asset: CanvaAssetRecord): void {
  db.prepare(
    `INSERT INTO canva_assets
      (id, designId, title, format, mimeType, fileName, filePath, page, totalPages, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    asset.id,
    asset.designId,
    asset.title,
    asset.format,
    asset.mimeType,
    asset.fileName,
    asset.filePath,
    asset.page,
    asset.totalPages,
    asset.createdAt,
  )
}

export function getCanvaAsset(id: string): CanvaAssetRecord | undefined {
  return db.prepare('SELECT * FROM canva_assets WHERE id = ?').get(id) as
    | CanvaAssetRecord
    | undefined
}

async function saveCanvaAsset(
  url: string,
  design: CanvaDesignSummary,
  format: 'png' | 'pdf',
  page: number,
  totalPages: number,
): Promise<CanvaAssetRecord> {
  const id = randomUUID()
  const extension = format === 'pdf' ? 'pdf' : 'png'
  const fileName = `${id}.${extension}`
  const filePath = resolve(canvaDataDir, fileName)

  await downloadCanvaFile(url, filePath)

  const asset: CanvaAssetRecord = {
    id,
    designId: design.id,
    title: design.title,
    format,
    mimeType: format === 'pdf' ? 'application/pdf' : 'image/png',
    fileName,
    filePath,
    page,
    totalPages,
    createdAt: new Date().toISOString(),
  }

  insertCanvaAsset(asset)
  return asset
}

function pageNumberFromFile(fileName: string): number {
  const match = fileName.match(/-(\d+)\.png$/)
  return match ? Number(match[1]) : 0
}

async function convertPdfToPngAssets(
  pdfAsset: CanvaAssetRecord,
  design: CanvaDesignSummary,
  totalPages: number,
): Promise<CanvaAssetRecord[]> {
  const prefix = resolve(canvaDataDir, `pdf-${pdfAsset.id}`)

  try {
    await execFileAsync('pdftoppm', [
      '-png',
      '-r',
      String(pdfDpi),
      pdfAsset.filePath,
      prefix,
    ])
  } catch (error) {
    console.warn(
      'Conversione PDF Canva non disponibile (pdftoppm):',
      error instanceof Error ? error.message : error,
    )
    return []
  }

  const prefixBase = basename(prefix)
  const files = (await readdir(canvaDataDir))
    .filter((name) => name.startsWith(`${prefixBase}-`) && name.endsWith('.png'))
    .map((name) => ({ name, page: pageNumberFromFile(name) }))
    .filter((item) => item.page > 0)
    .sort((a, b) => a.page - b.page)

  const assets: CanvaAssetRecord[] = []

  for (const item of files) {
    const id = randomUUID()
    const fileName = `${id}.png`
    const filePath = resolve(canvaDataDir, fileName)
    await rename(resolve(canvaDataDir, item.name), filePath)

    const asset: CanvaAssetRecord = {
      id,
      designId: design.id,
      title: design.title,
      format: 'png',
      mimeType: 'image/png',
      fileName,
      filePath,
      page: item.page,
      totalPages: totalPages || files.length,
      createdAt: new Date().toISOString(),
    }

    insertCanvaAsset(asset)
    assets.push(asset)
  }

  return assets
}

function normalizeTitle(value: string): string {
  const title = value.trim().replace(/\s+/g, ' ')
  if (title.length >= 3) return title.slice(0, 120)
  return 'Design Canva'
}

function toAssetSummary(asset: CanvaAssetRecord): CanvaAssetSummary {
  return {
    id: asset.id,
    format: asset.format,
    mimeType: asset.mimeType,
    page: asset.page,
    totalPages: asset.totalPages,
    url: `/api/canva/assets/${asset.id}`,
  }
}

function createCanvaActivity(
  asset: CanvaAssetRecord,
  design: CanvaDesignSummary,
  baseTitle: string,
  input: CanvaImportInput,
  pdfAssetId?: string,
): ActivityDefinition {
  const pageTitle =
    asset.format !== 'pdf' && asset.totalPages > 1
      ? `${baseTitle} - pagina ${asset.page}`
      : baseTitle
  const stamp = new Date().toISOString()

  return {
    id: randomUUID(),
    authorId: input.authorId ?? 'local',
    createdAt: stamp,
    updatedAt: stamp,
    layout: { colsSpan: 2, rowsSpan: 4 },
    metadata: {
      title: pageTitle.slice(0, 80),
      subject: input.subject ?? 'altro',
      grade: input.grade?.length ? [...input.grade].sort((a, b) => a - b) : [1],
      tags: input.tags?.length ? input.tags : ['canva'],
      isPublished: input.isPublished ?? true,
    },
    payload: {
      type: 'canva_design',
      config: {
        assetId: asset.id,
        designId: design.id,
        title: pageTitle.slice(0, 120),
        format: asset.format,
        mimeType: asset.mimeType,
        page: asset.page,
        totalPages: asset.totalPages,
        pdfAssetId,
        viewUrl: design.viewUrl,
        editUrl: design.editUrl,
      },
    },
  }
}

export async function importCanvaDesign(input: CanvaImportInput): Promise<CanvaImportResult> {
  if (!canvaConfigured()) {
    throw new CanvaError(
      'Canva non configurato: imposta CANVA_CLIENT_ID e CANVA_CLIENT_SECRET.',
      503,
    )
  }

  const design = await getCanvaDesign(input.designId)
  const baseTitle = normalizeTitle(input.title ?? design.title)
  const urls = await exportCanvaDesign(input.designId, input.format, input.pages)

  let assets: CanvaAssetRecord[] = []
  let pdfAsset: CanvaAssetRecord | undefined

  if (input.format === 'pdf') {
    const totalPages = Math.max(1, design.pageCount ?? 1)
    pdfAsset = await saveCanvaAsset(urls[0], design, 'pdf', 1, totalPages)
    const converted = await convertPdfToPngAssets(pdfAsset, design, totalPages)
    assets = converted.length > 0 ? converted : [pdfAsset]
  } else {
    const totalPages = Math.max(1, design.pageCount ?? urls.length)
    for (let index = 0; index < urls.length; index += 1) {
      const page = input.pages?.[index] ?? index + 1
      assets.push(await saveCanvaAsset(urls[index], design, 'png', page, totalPages))
    }
  }

  const activities = assets.map((asset) =>
    createCanvaActivity(asset, design, baseTitle, input, pdfAsset?.id),
  )

  const insert = db.prepare(
    'INSERT INTO activities (id, title, subject, isPublished, data, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )

  const transaction = db.transaction((items: ActivityDefinition[]) => {
    for (const activity of items) {
      insert.run(
        activity.id,
        activity.metadata.title,
        activity.metadata.subject,
        activity.metadata.isPublished ? 1 : 0,
        JSON.stringify(activity),
        activity.createdAt,
        activity.updatedAt,
      )
    }
  })

  transaction(activities)

  return {
    activities,
    assets: assets.map(toAssetSummary),
    pdfAsset: pdfAsset ? toAssetSummary(pdfAsset) : undefined,
  }
}
