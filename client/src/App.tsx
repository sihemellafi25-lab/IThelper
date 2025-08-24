import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import NavBar from "@/components/NavBar";
import Protected from "@/components/Protected";
import RoleGate from "@/components/RoleGate";

// Pages
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import Demand from "@/pages/Demand";
import Fiche from "@/pages/Fiche";
import CurrentWork from "@/pages/CurrentWork";
import PCs from "@/pages/PCs";
import Approbation from "@/pages/Approbation";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/login" component={Login} />
      
      {/* Protected routes */}
      <Route path="/">
        <Protected>
          <NavBar />
          <Dashboard />
        </Protected>
      </Route>
      
      <Route path="/profile">
        <Protected>
          <NavBar />
          <Profile />
        </Protected>
      </Route>
      
      <Route path="/demande">
        <Protected>
          <RoleGate allowed={["agent"]}>
            <NavBar />
            <Demand />
          </RoleGate>
        </Protected>
      </Route>
      
      {/* Admin only routes */}
      <Route path="/fiche">
        <Protected>
          <RoleGate allowed={["agent"]}>
            <NavBar />
            <Fiche />
          </RoleGate>
        </Protected>
      </Route>
      
      {/* Tech only routes */}
      <Route path="/work">
        <Protected>
          <RoleGate allowed={["tech"]}>
            <NavBar />
            <CurrentWork />
          </RoleGate>
        </Protected>
      </Route>
      
      {/* Admin approval route */}
      <Route path="/approbation">
        <Protected>
          <RoleGate allowed={["admin"]}>
            <NavBar />
            <Approbation />
          </RoleGate>
        </Protected>
      </Route>
      
      {/* Admin only routes */}
      <Route path="/pc">
        <Protected>
          <RoleGate allowed={["admin"]}>
            <NavBar />
            <PCs />
          </RoleGate>
        </Protected>
      </Route>
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
