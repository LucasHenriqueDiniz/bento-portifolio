import "./i18n";
import { Suspense } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { LoadingPage } from "@/components/LoadingPage";
import { TooltipProvider } from "@/components/ui/tooltip";
import { FirstPage } from "@/components/FirstPage";
import { useStartAtTop } from "@/hooks/useStartAtTop";
import { NotFound, PAGES } from "@/routes";

/** What is one page to the router: the projects page has an address for each project, and moves between them itself. */
const pageOf = (location: string) => location.replace(/^\/projects(\/.*)?$/i, "/projects");

function Router() {
  const [location] = useLocation();
  const page = pageOf(location);
  useStartAtTop(page);

  return (
    // "clip", not "hidden": that one makes a scroller of it, and nothing inside could be sticky.
    <div className="relative overflow-x-clip">
      <motion.div
        key={page}
        initial={{ opacity: 0, y: 10, scale: 0.995 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Inside the keyed element, so going to another page starts clean. */}
        <ErrorBoundary>
          <Suspense fallback={<LoadingPage />}>
            <Switch>
              {Object.entries(PAGES).map(([path, page]) => (
                <Route key={path} path={path} component={page} />
              ))}
              <Route component={NotFound} />
            </Switch>
          </Suspense>
        </ErrorBoundary>
      </motion.div>
    </div>
  );
}

interface AppProps {
  /** The page's content is already on the screen, in the HTML the server sent. */
  fromServer?: boolean;
  /** The page to render where there is no address bar: scripts/prerender.mjs. */
  address?: string;
}

function App({ fromServer = false, address }: AppProps) {
  return (
    <HelmetProvider>
      {/* For what is outside a page. The one in Router keeps a page's error to that page. */}
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")} ssrPath={address}>
              <FirstPage fromServer={fromServer}>
                <Router />
              </FirstPage>
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </HelmetProvider>
  );
}

export default App;
