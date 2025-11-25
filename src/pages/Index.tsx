import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FileText, CheckCircle, Clock, Shield } from "lucide-react";

interface IndexProps {
  isLoggedIn: boolean;
}

const Index = ({ isLoggedIn }: IndexProps) => {
  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
            Crie Orçamentos de Forma{" "}
            <span className="text-primary">Simples e Rápida</span>
          </h1>
          <p className="mb-8 text-lg text-muted-foreground md:text-xl">
            Uma ferramenta intuitiva para criar orçamentos profissionais em minutos. 
            Sem complicações, apenas resultados.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            {isLoggedIn ? (
              <Button size="lg" asChild>
                <Link to="/criar-orcamento" className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Criar Orçamento
                </Link>
              </Button>
            ) : (
              <>
                <Button size="lg" asChild>
                  <Link to="/login">Começar Agora</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/sobre">Saber Mais</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-border bg-muted/30 py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-foreground">
            Porquê Usar Esta Ferramenta?
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-xl bg-card p-6 shadow-sm border border-border">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">Fácil de Usar</h3>
              <p className="text-muted-foreground">
                Interface simples e intuitiva. Não precisa de conhecimentos técnicos.
              </p>
            </div>
            <div className="rounded-xl bg-card p-6 shadow-sm border border-border">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">Poupa Tempo</h3>
              <p className="text-muted-foreground">
                Crie orçamentos profissionais em apenas alguns minutos.
              </p>
            </div>
            <div className="rounded-xl bg-card p-6 shadow-sm border border-border">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">Seguro</h3>
              <p className="text-muted-foreground">
                Os seus dados estão protegidos e seguros connosco.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
