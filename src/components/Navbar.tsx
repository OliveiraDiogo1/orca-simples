import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { User, FileText, Info, LogIn, LogOut } from "lucide-react";

interface NavbarProps {
  isLoggedIn: boolean;
  logo: string | null;
  onLogout: () => void;
}

const Navbar = ({ isLoggedIn, logo, onLogout }: NavbarProps) => {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Left side - Logo */}
        <Link to="/" className="flex items-center gap-2">
          {logo ? (
            <img src={logo} alt="Logo" className="h-10 w-auto max-w-[160px] object-contain" />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-lg">
              O
            </div>
          )}
          <span className="font-semibold text-foreground text-lg hidden sm:inline">
            Orçamentos
          </span>
        </Link>

        {/* Right side - Navigation */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/sobre" className="flex items-center gap-2">
              <Info className="h-4 w-4" />
              <span className="hidden sm:inline">Sobre</span>
            </Link>
          </Button>

          {isLoggedIn ? (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/perfil" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">Perfil</span>
                </Link>
              </Button>
              <Button variant="default" size="sm" asChild>
                <Link to="/criar-orcamento" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Criar Orçamento</span>
                </Link>
              </Button>
              <Button variant="outline" size="sm" onClick={onLogout} className="flex items-center gap-2">
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sair</span>
              </Button>
            </>
          ) : (
            <Button variant="default" size="sm" asChild>
              <Link to="/login" className="flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                <span>Entrar</span>
              </Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
