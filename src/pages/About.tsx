import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, Heart } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] py-12">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-6 text-center text-4xl font-bold text-foreground">
            Sobre Nós
          </h1>
          <p className="mb-12 text-center text-lg text-muted-foreground">
            Criamos esta ferramenta para simplificar a criação de orçamentos 
            e ajudar profissionais a poupar tempo.
          </p>

          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle>A Nossa Missão</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Tornar a criação de orçamentos acessível a todos, independentemente 
                  dos conhecimentos técnicos. Queremos que se foque no que realmente 
                  importa: o seu negócio.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle>Para Quem</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Esta ferramenta foi criada para pequenos empresários, freelancers 
                  e qualquer pessoa que precise de criar orçamentos de forma rápida 
                  e profissional.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Heart className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle>Os Nossos Valores</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Simplicidade, eficiência e foco no utilizador. Cada funcionalidade 
                  foi pensada para ser intuitiva e fácil de usar.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
