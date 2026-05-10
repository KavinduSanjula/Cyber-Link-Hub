import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { isAuthenticated } from "@/lib/auth";
import LoginPage from "@/pages/login";
import DashboardPage from "@/pages/dashboard";
import TodayPage from "@/pages/today";
import RoadmapPage from "@/pages/roadmap";
import DayDetailPage from "@/pages/day-detail";
import NotesPage from "@/pages/notes";
import PortfolioPage from "@/pages/portfolio";
import AnalyticsPage from "@/pages/analytics";
import AchievementsPage from "@/pages/achievements";
import SettingsPage from "@/pages/settings";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  if (!isAuthenticated()) {
    return <Redirect to="/login" />;
  }
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/dashboard" component={() => <ProtectedRoute component={DashboardPage} />} />
      <Route path="/dashboard/today" component={() => <ProtectedRoute component={TodayPage} />} />
      <Route path="/roadmap" component={() => <ProtectedRoute component={RoadmapPage} />} />
      <Route path="/roadmap/:id" component={() => <ProtectedRoute component={DayDetailPage} />} />
      <Route path="/notes" component={() => <ProtectedRoute component={NotesPage} />} />
      <Route path="/portfolio" component={() => <ProtectedRoute component={PortfolioPage} />} />
      <Route path="/analytics" component={() => <ProtectedRoute component={AnalyticsPage} />} />
      <Route path="/achievements" component={() => <ProtectedRoute component={AchievementsPage} />} />
      <Route path="/settings" component={() => <ProtectedRoute component={SettingsPage} />} />
      <Route path="/">
        {isAuthenticated() ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
      <Toaster />
    </QueryClientProvider>
  );
}
