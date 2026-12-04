import { DOCS_URL, DOWNLOAD_URL, GITHUB_URL, ISSUES_URL } from "../config/site";
/** Resolve apelidos usados na copy ("download", "github"...) em URLs. */
export function resolveHref(h: string): string {
  switch (h) {
    case "download": return DOWNLOAD_URL;
    case "github": return GITHUB_URL;
    case "issues": return ISSUES_URL;
    case "docs": return DOCS_URL;
    default: return h;
  }
}
export const isExternal = (h: string) => /^https?:/.test(h);
