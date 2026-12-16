import { Outlet, useLocation } from "react-router-dom"

export function AnimatedOutlet({ className }: { className?: string }) {
  const location = useLocation()

  return (
    <div key={location.pathname} className={className ?? "helio-page-enter"}>
      <Outlet />
    </div>
  )
}