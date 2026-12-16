import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  FileBarChart,
  FileWarning,
  FolderGit2,
  LayoutTemplate,
  Radar,
  Search,
} from "lucide-react"

import { Input } from "@/components/ui/input"
import { useMockStore } from "@/hooks/use-mock-store"
import {
  searchKindLabels,
  searchWorkspace,
  type SearchResult,
  type SearchResultKind,
} from "@/lib/global-search"
import { getPatches } from "@/mocks/runtime-patches"
import { cn } from "@/lib/utils"

const KIND_ICONS: Record<SearchResultKind, typeof Search> = {
  finding: FileWarning,
  repository: FolderGit2,
  scan: Radar,
  report: FileBarChart,
  page: LayoutTemplate,
}

export function GlobalSearch() {
  const navigate = useNavigate()
  const {
    actions,
    findings,
    repositories,
    scans,
    reports,
    getRepositoryById,
  } = useMockStore()

  const catalog = useMemo(
    () => ({
      findings,
      repositories,
      scans,
      reports,
      getRepositoryById,
    }),
    [findings, repositories, scans, reports, getRepositoryById]
  )

  const [search, setSearch] = useState(() => getPatches().searchQuery)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listId = "global-search-suggestions"

  const suggestions = useMemo(
    () => searchWorkspace(search, catalog, 8),
    [search, catalog]
  )

  const showSuggestions = open && suggestions.length > 0

  const goTo = useCallback(
    (result: SearchResult) => {
      setOpen(false)
      navigate(result.href)
    },
    [navigate]
  )

  const submitSearch = useCallback(() => {
    const q = search.trim()
    if (!q) {
      navigate("/findings")
      return
    }
    if (suggestions[activeIndex]) {
      goTo(suggestions[activeIndex])
      return
    }
    actions.setSearchQuery(q)
    navigate("/findings")
    setOpen(false)
  }, [search, suggestions, activeIndex, goTo, actions, navigate])

  useEffect(() => {
    setActiveIndex(0)
  }, [search, suggestions.length])

  useEffect(() => {
    function onDocPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onDocPointerDown)
    return () => document.removeEventListener("mousedown", onDocPointerDown)
  }, [])

  return (
    <div ref={rootRef} className="relative ms-auto hidden min-w-0 max-w-sm flex-1 md:block">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submitSearch()
        }}
      >
        <Search className="pointer-events-none absolute top-1/2 left-2.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          role="combobox"
          aria-expanded={showSuggestions}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showSuggestions ? `global-search-option-${activeIndex}` : undefined
          }
          placeholder="Search findings, repos…"
          className="ps-8"
          aria-label="Search"
          value={search}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setSearch(e.target.value)
            setOpen(true)
          }}
          onKeyDown={(e) => {
            if (!showSuggestions) return
            if (e.key === "ArrowDown") {
              e.preventDefault()
              setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1))
            } else if (e.key === "ArrowUp") {
              e.preventDefault()
              setActiveIndex((i) => Math.max(i - 1, 0))
            } else if (e.key === "Escape") {
              setOpen(false)
            }
          }}
        />
      </form>

      {showSuggestions ? (
        <MotionPanel
          id={listId}
          role="listbox"
          className="ui-menu-surface absolute top-[calc(100%+6px)] z-50 max-h-80 w-full overflow-auto rounded-lg border border-border/80 bg-popover p-1 shadow-lg"
        >
          <p className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {search.trim() ? "Results" : "Suggestions"}
          </p>
          {suggestions.map((item, index) => (
            <SuggestionRow
              key={`${item.kind}-${item.id}`}
              id={`global-search-option-${index}`}
              active={index === activeIndex}
              item={item}
              onSelect={() => goTo(item)}
              onHover={() => setActiveIndex(index)}
            />
          ))}
          {search.trim() ? (
            <button
              type="button"
              className="mt-0.5 flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                actions.setSearchQuery(search.trim())
                navigate("/findings")
                setOpen(false)
              }}
            >
              <Search className="size-4 shrink-0" />
              Search findings for “{search.trim()}”
            </button>
          ) : null}
        </MotionPanel>
      ) : null}
    </div>
  )
}

function MotionPanel({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("animate-in fade-in-0 zoom-in-95 duration-150", className)} {...props}>
      {children}
    </div>
  )
}

function SuggestionRow({
  id,
  item,
  active,
  onSelect,
  onHover,
}: {
  id: string
  item: SearchResult
  active: boolean
  onSelect: () => void
  onHover: () => void
}) {
  const Icon = KIND_ICONS[item.kind]

  return (
    <button
      type="button"
      id={id}
      role="option"
      aria-selected={active}
      className={cn(
        "ui-menu-option flex w-full cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 text-left text-sm",
        active && "bg-muted"
      )}
      onMouseDown={(e) => e.preventDefault()}
      onMouseEnter={onHover}
      onClick={onSelect}
    >
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium text-foreground">{item.label}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {searchKindLabels[item.kind]} · {item.description}
        </span>
      </span>
    </button>
  )
}