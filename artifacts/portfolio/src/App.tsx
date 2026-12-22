import "./i18n";
import { lazy, Suspense } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";

// Home is the primary (LCP) route and stays eagerly bundled. The remaining
// routes are code-split into their own async chunks so their heavy deps
// (GridMotion/FlowingMenu/Masonry/gsap, the large resume page, etc.) are kept
// out of the initial Home bundle.
const Projects = lazy(() => import("@/pages/projects"));
const ProjectDetail = lazy(() => import("@/pages/project-detail"));
const Resume = lazy(() => import("@/pages/resume"));
const Donate = lazy(() => import("@/pages/donate"));
const Contact = lazy(() => import("@/pages/contact"));
const Gallery = lazy(() => import("@/pages/gallery"));
const VoxelGame = lazy(() => import("@/pages/voxel-game"));
const NotFound = lazy(() => import("@/pages/not-found"));

function Router() {
  const [location] = useLocation();

  return (
    <div className="relative overflow-x-hidden">
      <motion.div
        key={location}
        initial={{ opacity: 0, y: 10, scale: 0.995 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Inside the keyed element, so going to another page starts clean. */}
        <ErrorBoundary>
          <Suspense
            fallback={
              <div className="min-h-screen">
                {/* The page being left took its title with it, and without one the tab shows the address. */}
                <title>Lucas Diniz</title>
              </div>
            }
          >
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/projects" component={Projects} />
              <Route path="/projects/:id" component={ProjectDetail} />
              <Route path="/resume" component={Resume} />
              <Route path="/donate" component={Donate} />
              <Route path="/contact" component={Contact} />
              <Route path="/gallery" component={Gallery} />
              <Route path="/games/voxel-zombie" component={VoxelGame} />
              <Route component={NotFound} />
            </Switch>
          </Suspense>
        </ErrorBoundary>
      </motion.div>
    </div>
  );
}

function App() {
  return (
    <HelmetProvider>
      {/* For what is outside a page. The one in Router keeps a page's error to that page. */}
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </HelmetProvider>
  );
}

export default App;
