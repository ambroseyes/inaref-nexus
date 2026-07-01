import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { resolveRedirect } from "@/lib/redirects";

/**
 * RedirectHandler — mounts inside BrowserRouter.
 * Checks every navigation for a known old-WP URL and 301-redirects to the new route.
 * Uses replace:true so the old URL doesn't stay in history (semantic 301 equivalent in SPA).
 */
export default function RedirectHandler() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const target = resolveRedirect(location.pathname);
    if (target) {
      navigate(target, { replace: true });
      return;
    }

    // Handle old WP query param ?p=123 or ?page_id=123
    const params = new URLSearchParams(location.search);
    if (params.has("p") || params.has("page_id")) {
      navigate("/", { replace: true });
    }
  }, [location.pathname, location.search]);

  return null;
}