import type { MouseEventHandler } from "react"
import { policyPublished, privacyPath } from "../../config/privacy"

type PrivacyLinkProps = {
  className?: string
  allowPreview?: boolean
  label?: string
  current?: boolean
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

export function PrivacyLink({ className, allowPreview = false, label = "Privacy Policy", current = false, onClick }: PrivacyLinkProps) {
  if (!policyPublished && !(import.meta.env.DEV && allowPreview)) return null

  return <a href={privacyPath} className={className} onClick={onClick} aria-current={current ? "page" : undefined}>
    {policyPublished ? label : "Preview approved Privacy Policy (development only)"}
  </a>
}
