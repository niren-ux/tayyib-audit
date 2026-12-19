export type AuditRequestBody = { imageDataUrl?: string; presetId?: string };

const FRIENDLY_ERROR = "We could not complete the audit. Please try again or use a demo preset.";

export async function postAudit<T>(endpoint: string, body: AuditRequestBody): Promise<T> {
  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Network problem. Check your connection and try again, or use a demo preset.");
  }
  if (!res.ok) {
    if (res.status === 413) {
      throw new Error("The image is too large to analyse. Please use an image under 5 MB.");
    }
    throw new Error(FRIENDLY_ERROR);
  }
  try {
    return (await res.json()) as T;
  } catch {
    throw new Error(FRIENDLY_ERROR);
  }
}
