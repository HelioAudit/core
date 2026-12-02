import {
  getScannerAuthHeaders,
  getScannerStreamUrl,
} from "@/lib/scanner/config"
import { ScanApiError, isScanErrorResponse } from "@/lib/scanner/errors"
import { SCAN_STATUS } from "@/lib/scanner/constants"
import type { ScanCompletedResponse, ScanProgressEvent, ScanResponse } from "@/lib/scanner/types"

interface ParsedSseEvent {
  event: string
  data: string
}

function parseSseEvents(buffer: string): {
  events: ParsedSseEvent[]
  rest: string
} {
  const parts = buffer.split("\n\n")
  const rest = parts.pop() ?? ""
  const events: ParsedSseEvent[] = []

  for (const part of parts) {
    if (!part.trim()) continue
    let event = "message"
    let data = ""
    for (const line of part.split("\n")) {
      if (line.startsWith("event: ")) event = line.slice(7)
      if (line.startsWith("data: ")) data = line.slice(6)
    }
    if (data) events.push({ event, data })
  }

  return { events, rest }
}

function parseSseData(data: string): unknown {
  try {
    return JSON.parse(data) as unknown
  } catch {
    throw new Error("Scanner returned malformed progress data.")
  }
}

function isScanProgressEvent(value: unknown): value is ScanProgressEvent {
  if (!value || typeof value !== "object") return false
  const record = value as Record<string, unknown>
  return typeof record.step === "string" && typeof record.progress === "number"
}

function isScanCompletedResponse(value: unknown): value is ScanCompletedResponse {
  if (!value || typeof value !== "object") return false
  return (value as Record<string, unknown>).status === SCAN_STATUS.COMPLETED
}

function handleSseEvents(
  events: ParsedSseEvent[],
  onProgress?: (event: ScanProgressEvent) => void
): ScanResponse | null {
  let finalResult: ScanResponse | null = null

  for (const { event, data } of events) {
    const parsed = parseSseData(data)

    if (event === "progress" && isScanProgressEvent(parsed)) {
      onProgress?.(parsed)
      continue
    }

    if (event === "complete" && isScanCompletedResponse(parsed)) {
      finalResult = parsed
      continue
    }

    if (event === "error") {
      if (isScanErrorResponse(parsed)) {
        finalResult = parsed
      } else if (parsed && typeof parsed === "object") {
        const record = parsed as Record<string, unknown>
        finalResult = {
          repository: typeof record.repository === "string" ? record.repository : "",
          status:
            record.status === SCAN_STATUS.NOT_FOUND ||
            record.status === SCAN_STATUS.PRIVATE_REPO ||
            record.status === SCAN_STATUS.ERROR
              ? record.status
              : SCAN_STATUS.ERROR,
          message:
            typeof record.message === "string" && record.message.trim()
              ? record.message
              : "Scan failed.",
        }
      }
      continue
    }
  }

  return finalResult
}

export async function streamScanRepository(
  repoUrl: string,
  onProgress?: (event: ScanProgressEvent) => void
): Promise<ScanCompletedResponse> {
  let response: Response
  try {
    response = await fetch(getScannerStreamUrl(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        ...getScannerAuthHeaders(),
      },
      body: JSON.stringify({ repoUrl }),
    })
  } catch {
    throw new Error(
      "We're temporarily unable to reach the scanner service. Make sure it is running and try again."
    )
  }

  if (response.status === 401 || response.status === 403) {
    throw new Error("Unauthorized: invalid scanner API token")
  }

  if (!response.ok) {
    let detail = ""
    try {
      const body = (await response.json()) as { message?: string; status?: string }
      if (body.message) {
        detail = body.message
      }
    } catch {
      // ignore
    }
    throw new Error(
      detail || `Scanner request failed (${response.status}). Check the repository URL.`
    )
  }

  const reader = response.body?.getReader()
  if (!reader) {
    throw new Error("Scanner returned an empty response")
  }

  const decoder = new TextDecoder()
  /** Full SSE body — same accumulation model as the landing page (xhr.responseText). */
  let streamText = ""
  let parsedEventCount = 0
  let finalResult: ScanResponse | null = null

  const consumeNewEvents = () => {
    const { events } = parseSseEvents(streamText)
    const newEvents = events.slice(parsedEventCount)
    parsedEventCount = events.length
    const result = handleSseEvents(newEvents, onProgress)
    if (result) finalResult = result
  }

  while (true) {
    const { done, value } = await reader.read()
    if (value) {
      streamText += decoder.decode(value, { stream: !done })
      consumeNewEvents()
    }
    if (done) break
  }

  if (!finalResult) {
    const { events, rest } = parseSseEvents(streamText)
    if (rest.trim()) {
      throw new Error("Scan stream ended with incomplete data.")
    }
    const result = handleSseEvents(events.slice(parsedEventCount), onProgress)
    if (result) finalResult = result
  }

  if (!finalResult) {
    throw new Error("Scan ended without a result from the scanner.")
  }

  if (isScanErrorResponse(finalResult)) {
    throw new ScanApiError(finalResult)
  }

  if (!isScanCompletedResponse(finalResult)) {
    throw new Error("Scanner returned an unexpected response.")
  }

  return finalResult
}