import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import Index from "./pages/Index";
import About from "./pages/About";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import CreateBudget from "./pages/CreateBudget";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppContent = () => {
  const { user, signOut } = useAuth();
  const [logo, setLogo] = useState<string | null>(null);

  const isLoggedIn = !!user;

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background">
        <Navbar isLoggedIn={isLoggedIn} logo={logo} onLogout={signOut} />
        <Routes>
          <Route path="/" element={<Index isLoggedIn={isLoggedIn} />} />
          <Route path="/sobre" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/perfil" element={<Profile logo={logo} onLogoChange={setLogo} />} />
          <Route path="/criar-orcamento" element={<CreateBudget logo={logo} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
