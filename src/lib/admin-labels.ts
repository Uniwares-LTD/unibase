// English labels for administrative data; this is not a locale catalog.
const adminStates: Record<string, string> = {
  pending: "Pending",
  queued: "Queued",
  running: "Running",
  succeeded: "Succeeded",
  failed: "Failed",
  cancelled: "Cancelled",
  uncertain: "Uncertain",
  waiting: "Waiting",
  answered: "Answered",
  expired: "Expired",
  rejected: "Rejected",
  approved: "Approved",
  active: "Active",
  disabled: "Disabled",
  admin: "Administrator",
  user: "User",
  member: "Member",
  info: "Information",
  warn: "Warning",
  error: "Error",
  blocking: "Blocking",
  warning: "Warning",
  paid: "Paid",
  created: "Created",
  reversed: "Reversed",
  refunded: "Refunded",
  stale: "Stale",
  healthy: "Healthy",
  missing: "Missing",
  maintenance: "Maintenance",
  ai: "AI",
  payments: "Payments",
  runs: "Runs",
  credits: "Credits",
  account: "Account",
  fixed: "Fixed",
  tokens: "Tokens",
  "provider-cost": "Provider cost",
  hybrid: "Hybrid",
  total: "Total",
  split: "Input / output",
  "success-only": "Successful attempts only",
  "verified-usage": "Verified usage",
  classic: "Classic",
  glass: "Glass",
  "soft-blue": "Soft blue",
  ready: "Ready",
  deleting: "Deleting",
  staging: "Uploading",
  light: "Light",
  dark: "Dark",
  system: "System",
  suspended: "Suspended",
  role: "Role",
  status: "Status",
  request: "Request",
  "profile-save": "Profile save",
  "admin-access-change": "Admin access change",
  "admin-profile-edit": "Admin profile edit",
  "credit-adjustment": "Credit adjustment",
  "purchase-simulation-start": "Purchase simulation start",
  "purchase-simulation-event": "Purchase simulation event",
  "stripe-checkout": "Stripe checkout",
  "payment-maintenance": "Payment maintenance",
  "ai-maintenance": "Ai maintenance",
  "mcp-request": "Mcp request",
  "mcp-tool": "Mcp tool",
  "server-error": "Server error",
  "request-cancelled": "Request cancelled",
  "browser-error": "Browser error",
  "unhandled-rejection": "Unhandled rejection",
  "route-error": "Route error",
  "global-error": "Global error",
  offline: "Offline",
  online: "Online",
  "worker-ready": "Worker ready",
  "worker-failed": "Worker failed",
  "diagnostics-enabled": "Diagnostics enabled",
  "admin-bootstrap": "Admin bootstrap",
  "access-change": "Access change",
  "ai-resolution": "Ai resolution",
  "ai-cleanup": "Ai cleanup",
  "payment-review": "Payment review",
  starting: "Starting",
  "awaiting input": "Awaiting input",
  reconciling: "Reconciling",
  "partially completed": "Partially completed",
  "needs-review": "Needs review",
  all: "All",
  applying: "Saving",
  applied: "Saved",
  payment: "Payments",
  configured: "Configured",
  live: "Live",
  fake: "Fake (testing)",
  mongo: "MongoDB",
  simulation: "Simulation",
  stripe: "Stripe",
  deleted: "Deleted",
  "diagnostic-grant-requested": "Diagnostic access requested",
  "diagnostic-grant-activated": "Diagnostic access activated",
  "diagnostic-grant-failed": "Diagnostic access failed",
  "diagnostic-grant-revoked": "Diagnostic access revoked",
  "diagnostics-request": "Diagnostics API request",
};
const adminFields: Record<string, string> = {
  public: "Public",
  appName: "App name",
  defaultStyle: "Default style",
  credits: "Credits",
  packs: "Packs",
  holdMinutes: "Hold minutes",
  promotionDays: "Promotion days",
  runs: "Runs",
  enabled: "Enabled",
  pricing: "Pricing",
  failureCharging: "Failure charging",
  concurrentPerAccount: "Concurrent per account",
  reconciliationHours: "Reconciliation hours",
  pollSeconds: "Poll seconds",
  retryBaseSeconds: "Retry base seconds",
  retryMaxSeconds: "Retry max seconds",
  uploadBytes: "Upload size",
  fileBytes: "Resumable file size",
  filesPerAccount: "Files per account",
  uploadBytesPerAccount: "Upload storage per account",
  imageBytes: "Image size",
  imagePixels: "Image pixels",
  cleanupDays: "Cleanup days",
  mcp: "MCP transport limits",
  execution: "Execution evidence",
  rawLogRetentionDays: "Raw log retention",
  requestBytes: "Maximum request size",
  responseBytes: "Maximum encoded response size",
  toolResultBytes: "Maximum tool result size",
  timeoutMs: "Tool timeout",
  mode: "Mode",
  maxCredits: "Max credits",
  baseCredits: "Base credits",
  usage: "Usage",
  rate: "Rate",
  basis: "Basis",
  creditsPerMillion: "Credits per million",
  inputCreditsPerMillion: "Input credits per million",
  outputCreditsPerMillion: "Output credits per million",
  currency: "Currency",
  creditsPerCurrencyUnit: "Credits per currency unit",
  settings: "Settings",
  externalMcpMappings: "External MCP mappings",
  builtinToolCredentials: "Built-in tool credentials",
};

export function adminStateLabel(value: string | number | null | undefined) {
  const key = String(value ?? "");
  return Object.hasOwn(adminStates, key) ? adminStates[key] : key || "—";
}
export function adminFieldLabel(name: string) {
  return Object.hasOwn(adminFields, name) ? adminFields[name] : name;
}
// Sizes are stored in bytes and typed in the unit shown beside the box.
const KB = 1024;
const MB = 1024 * 1024;
const adminUnits: Record<string, { suffix: string; factor?: number }> = {
  requestBytes: { suffix: "KB", factor: KB },
  responseBytes: { suffix: "KB", factor: KB },
  toolResultBytes: { suffix: "KB", factor: KB },
  timeoutMs: { suffix: "ms" },
  rawLogRetentionDays: { suffix: "days" },
  uploadBytes: { suffix: "MB", factor: MB },
  fileBytes: { suffix: "MB", factor: MB },
  uploadBytesPerAccount: { suffix: "MB", factor: MB },
  imageBytes: { suffix: "MB", factor: MB },
};
export function adminFieldUnit(name: string) {
  return Object.hasOwn(adminUnits, name) ? adminUnits[name] : undefined;
}
// Allowed range per numeric settings field, in stored units; mirrors
// src/lib/contracts/settings.ts and mcp-limits.ts. The server still validates every save.
const adminRanges: Record<string, { min: number; max: number }> = {
  requestBytes: { min: 1024, max: 16 * MB },
  responseBytes: { min: 1024, max: 32 * MB },
  toolResultBytes: { min: 128, max: 16 * MB },
  timeoutMs: { min: 100, max: 120000 },
  rawLogRetentionDays: { min: 1, max: 3650 },
  holdMinutes: { min: 1, max: 1440 },
  promotionDays: { min: 1, max: 3650 },
  concurrentPerAccount: { min: 1, max: 20 },
  reconciliationHours: { min: 1, max: 168 },
  pollSeconds: { min: 2, max: 60 },
  retryBaseSeconds: { min: 2, max: 60 },
  retryMaxSeconds: { min: 60, max: 600 },
  uploadBytes: { min: 1024, max: 20 * MB },
  fileBytes: { min: 1024, max: 1024 * MB },
  filesPerAccount: { min: 1, max: 100_000 },
  uploadBytesPerAccount: { min: 1024, max: 1024 * 1024 * MB },
  imageBytes: { min: 1024, max: 8 * MB },
  imagePixels: { min: 1024, max: 16_000_000 },
  cleanupDays: { min: 1, max: 3650 },
};
export function adminFieldRange(name: string) {
  return Object.hasOwn(adminRanges, name) ? adminRanges[name] : undefined;
}
// One sentence per field, shown behind the information button beside its label.
const adminHelp: Record<string, string> = {
  appName: "Name used in page titles and the installed app.",
  defaultStyle:
    "Style for people who have not chosen one; their own choice overrides it.",
  requestBytes:
    "Largest MCP request body accepted. Larger requests are rejected.",
  responseBytes:
    "Largest complete MCP response, including protocol overhead. Must be above the tool result size.",
  toolResultBytes:
    "Largest text and image content one tool result may return. Must be below the response size.",
  timeoutMs: "Time a tool call may run before it is stopped with a 504.",
  rawLogRetentionDays:
    "How long raw execution logs are kept when a record sets no retention of its own.",
  packs:
    "Credit packs offered at checkout. Stripe packs need a price, currency and Stripe price ID. Keep the ID of a pack that has been sold.",
  holdMinutes: "How long reserved credits stay held before they are released.",
  promotionDays:
    "Days before granted promotional credits expire. Purchased credits do not expire.",
  enabled: "When off, new Runs are refused with “Runs are disabled.”",
  externalMcpMappings:
    "Approved third-party MCP providers for this environment. Copying a workflow swaps the source ID for the destination; unmapped providers block copying and registration.",
  builtinToolCredentials:
    "Pins a built-in tool provider to one named Dify credential. Create the credential in Dify first; only its name is stored. Leave empty to use Dify's default.",
  mode: "How the charge is worked out: a flat amount, reported tokens, provider cost, or a base charge plus usage.",
  credits: "Credits charged for a successful attempt. 0 makes it free.",
  maxCredits:
    "Most one attempt can cost. This amount is reserved at the start.",
  baseCredits:
    "Fixed credits added to the usage charge. Not charged for failed attempts.",
  basis:
    "Total uses one rate for all tokens. Input / output uses a separate rate for each.",
  creditsPerMillion: "Credits per million tokens, rounded up.",
  inputCreditsPerMillion: "Credits per million input tokens.",
  outputCreditsPerMillion: "Credits per million output tokens.",
  currency:
    "Currency the provider reports cost in, for example USD. A cost in another currency is not charged.",
  creditsPerCurrencyUnit:
    "Credits charged per one unit of provider cost, rounded up.",
  failureCharging:
    "Successful attempts only charges nothing for failed Runs. Verified usage still charges confirmed provider usage, without fixed or base credits.",
  concurrentPerAccount:
    "Unfinished Runs one account may have at once. Further starts are refused.",
  reconciliationHours:
    "Hours to wait for the provider to confirm a job before it goes to administrator review.",
  pollSeconds:
    "Seconds between status checks of a running job, and between refreshes of the Run page.",
  retryBaseSeconds:
    "First delay after a failed attempt. It doubles each time, up to the maximum.",
  retryMaxSeconds: "Longest delay between retries.",
  uploadBytes: "Largest file accepted in one upload request. At most 20 MB.",
  fileBytes:
    "Largest non-image file accepted through resumable uploads. At most 1024 MB.",
  filesPerAccount: "Files one account may keep. Further uploads are refused.",
  uploadBytesPerAccount: "Total storage one account may use for its files.",
  imageBytes:
    "Largest image a Run may return. Larger images fail. At most 8 MB.",
  imagePixels:
    "Most pixels (width × height) in an uploaded or returned image. At most 16,000,000.",
  cleanupDays:
    "Age prefilled in the Operations cleanup tool. Nothing is removed automatically.",
};
export function adminFieldHelp(name: string) {
  return Object.hasOwn(adminHelp, name) ? adminHelp[name] : undefined;
}
// Orchestrators page help, one sentence each.
export const orchestratorHelp = {
  difyAppId: "The app's identifier in the connected Dify workspace.",
  orchestratorId:
    "This application's own identifier for the registered orchestrator, given when the workflow is registered here.",
  registeredVersion:
    "The Dify workflow version this environment runs. Re-register to pick another published version.",
  copiedFrom:
    "The Dify app version this environment's copy was made from. The source stays unchanged.",
  mcp: "The MCP connection Dify uses to call this application. Shown as verified when the app is Ready; otherwise registration must verify it again.",
  environment:
    "The environment this Dify app belongs to. Only apps owned by this environment can be registered here; others must be copied first.",
  copy: "Creates a copy of the chosen published version for this environment. The source app stays unchanged.",
};
export const formatAdminNumber = new Intl.NumberFormat("en").format;
