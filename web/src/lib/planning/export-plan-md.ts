import type { AiPlan } from "@/mocks/ai-plans"

function sanitizeFilename(segment: string) {
  return segment.replace(/[^\w.-]+/g, "_").slice(0, 80)
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.rel = "noopener"
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function bulletList(items: string[] | undefined): string {
  if (!items?.length) return "_None._\n"
  return items.map((item) => `- ${item}`).join("\n") + "\n"
}

function taskTable(tasks: AiPlan["tasks"]): string {
  if (!tasks?.length) return "_No tasks defined._\n"
  const lines = [
    "| Status | Owner | Task |",
    "| --- | --- | --- |",
    ...tasks.map(
      (t) => `| ${t.status.replace("_", " ")} | ${t.owner} | ${t.title} |`
    ),
  ]
  return lines.join("\n") + "\n"
}

/** Agent-ready implementation brief (Markdown). */
export function renderPlanMarkdown(plan: AiPlan): string {
  const updated = plan.updatedAt.slice(0, 10)
  const lines: string[] = []

  lines.push(`# ${plan.title}`)
  lines.push("")
  lines.push("<!-- HelioAudit implementation plan · attach this file to your coding agent -->")
  lines.push("")
  lines.push("## Metadata")
  lines.push("")
  lines.push("| Field | Value |")
  lines.push("| --- | --- |")
  lines.push(`| Plan ID | \`${plan.id}\` |`)
  lines.push(`| Repository | \`${plan.repositoryLabel}\` |`)
  lines.push(`| Initiative | ${plan.initiativeType ?? "Engineering plan"} |`)
  lines.push(`| Status | ${plan.status.replace("_", " ")} |`)
  lines.push(`| Updated | ${updated} |`)
  if (plan.estimatedWeeks) {
    lines.push(`| Estimated duration | ${plan.estimatedWeeks} weeks |`)
  }
  lines.push("")

  lines.push("## Agent instructions")
  lines.push("")
  lines.push(
    "You are implementing this plan in the repository above. Follow the phased roadmap and PR merge batches in order. Do not skip risk gates. Keep `main` deployable after each batch. Ask for clarification only when a gate criterion cannot be verified."
  )
  lines.push("")

  lines.push("## Summary")
  lines.push("")
  lines.push(plan.summary)
  lines.push("")

  if (plan.userBrief) {
    lines.push("## Requested scope")
    lines.push("")
    lines.push(plan.userBrief)
    lines.push("")
  }

  lines.push("## Objectives")
  lines.push("")
  lines.push(bulletList(plan.objectives))

  if (plan.assumptions?.length) {
    lines.push("## Assumptions")
    lines.push("")
    lines.push(bulletList(plan.assumptions))
  }

  if (plan.stackDetected?.length) {
    lines.push("## Stack context")
    lines.push("")
    lines.push(plan.stackDetected.map((s) => `- \`${s}\``).join("\n"))
    lines.push("")
  }

  if (plan.roadmap?.length) {
    lines.push("## Phased roadmap")
    lines.push("")
    plan.roadmap.forEach((phase, index) => {
      lines.push(`### ${index + 1}. ${phase.title} (${phase.phase})`)
      lines.push("")
      lines.push(phase.detail)
      lines.push("")
      lines.push(`_Timing: ${phase.meta}${phase.durationWeeks ? ` · ${phase.durationWeeks}w` : ""}_`)
      lines.push("")
    })
  }

  if (plan.prBatches?.length) {
    lines.push("## PR merge batches")
    lines.push("")
    lines.push("| Batch | Stream | Scope | Merge gate |")
    lines.push("| --- | --- | --- | --- |")
    for (const batch of plan.prBatches) {
      lines.push(
        `| ${batch.batch} | ${batch.label} | ${batch.scope} | ${batch.mergeGate} |`
      )
    }
    lines.push("")
  }

  lines.push("## Workstream tasks")
  lines.push("")
  lines.push(taskTable(plan.tasks))

  if (plan.riskGateDetails?.length) {
    lines.push("## Risk gates (required)")
    lines.push("")
    lines.push("| Gate | Criterion | Owner |")
    lines.push("| --- | --- | --- |")
    for (const gate of plan.riskGateDetails) {
      lines.push(`| ${gate.name} | ${gate.criterion} | ${gate.owner} |`)
    }
    lines.push("")
  }

  if (plan.risks?.length) {
    lines.push("## Risks & mitigations")
    lines.push("")
    for (const risk of plan.risks) {
      lines.push(`### ${risk.title}`)
      lines.push("")
      lines.push(`- **Impact:** ${risk.impact}`)
      lines.push(`- **Mitigation:** ${risk.mitigation}`)
      lines.push("")
    }
  }

  if (plan.successCriteria?.length) {
    lines.push("## Success criteria")
    lines.push("")
    lines.push(bulletList(plan.successCriteria))
  }

  lines.push("## Delivery checklist")
  lines.push("")
  lines.push("- [ ] All PR batches merged in order with gates satisfied")
  lines.push("- [ ] Risk gate owners signed off")
  lines.push("- [ ] Success criteria verified in staging/production")
  lines.push("- [ ] Runbooks and ownership updated")
  lines.push("")

  return lines.join("\n")
}

export function planMarkdownFilename(plan: AiPlan): string {
  const slug = sanitizeFilename(plan.title.toLowerCase())
  return `${slug || "implementation-plan"}-${plan.id}.md`
}

export function downloadPlanMarkdown(plan: AiPlan) {
  const md = renderPlanMarkdown(plan)
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" })
  triggerDownload(blob, planMarkdownFilename(plan))
}

export async function copyPlanMarkdown(plan: AiPlan): Promise<void> {
  const md = renderPlanMarkdown(plan)
  await navigator.clipboard.writeText(md)
}