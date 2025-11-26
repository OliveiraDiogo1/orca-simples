import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, FileText, Download } from "lucide-react";
import { exportBudgetToPDF } from "@/utils/pdfExport";
import { useToast } from "@/hooks/use-toast";

interface BudgetItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

interface CreateBudgetProps {
  logo?: string | null;
}

const CreateBudget = ({ logo }: CreateBudgetProps) => {
  const { toast } = useToast();
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<BudgetItem[]>([
    { id: "1", description: "", quantity: 1, unitPrice: 0 },
  ]);

  const addItem = () => {
    setItems([
      ...items,
      { id: Date.now().toString(), description: "", quantity: 1, unitPrice: 0 },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof BudgetItem, value: string | number) => {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  };

  const handleExport = async () => {
    if (!clientName.trim()) {
      toast({
        title: "Nome obrigatório",
        description: "Por favor, preencha o nome do cliente.",
        variant: "destructive"
      });
      return;
    }

    const hasValidItems = items.some(item => item.description.trim() && item.unitPrice > 0);
    if (!hasValidItems) {
      toast({
        title: "Itens obrigatórios",
        description: "Adicione pelo menos um item com descrição e preço.",
        variant: "destructive"
      });
      return;
    }

    try {
      await exportBudgetToPDF({
        clientName,
        clientEmail,
        notes,
        items: items.filter(item => item.description.trim()),
        logo
      });
      
      toast({
        title: "PDF exportado!",
        description: "O orçamento foi exportado com sucesso."
      });
    } catch (error) {
      toast({
        title: "Erro ao exportar",
        description: "Não foi possível exportar o PDF.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Criar Orçamento</h1>
              <p className="text-muted-foreground">Preencha os dados do orçamento</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Client Info */}
            <Card>
              <CardHeader>
                <CardTitle>Dados do Cliente</CardTitle>
                <CardDescription>Informações de contacto do cliente</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="client-name">Nome do Cliente *</Label>
                  <Input
                    id="client-name"
                    placeholder="Nome completo"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="client-email">Email do Cliente</Label>
                  <Input
                    id="client-email"
                    type="email"
                    placeholder="email@exemplo.com"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Budget Items */}
            <Card>
              <CardHeader>
                <CardTitle>Itens do Orçamento</CardTitle>
                <CardDescription>Adicione os produtos ou serviços</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="grid gap-4 rounded-lg border border-border p-4 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5 space-y-2">
                      <Label>Descrição</Label>
                      <Input
                        placeholder="Descrição do item"
                        value={item.description}
                        onChange={(e) =>
                          updateItem(item.id, "description", e.target.value)
                        }
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <Label>Quantidade</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, "quantity", parseInt(e.target.value) || 1)
                        }
                      />
                    </div>
                    <div className="sm:col-span-3 space-y-2">
                      <Label>Preço Unit. (€)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)
                        }
                      />
                    </div>
                    <div className="sm:col-span-2 flex items-end">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        disabled={items.length === 1}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                <Button variant="outline" onClick={addItem} className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Adicionar Item
                </Button>

                {/* Total */}
                <div className="flex justify-end border-t border-border pt-4">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="text-3xl font-bold text-foreground">
                      {calculateTotal().toFixed(2)} €
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Notas Adicionais</CardTitle>
                <CardDescription>Observações ou condições especiais</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Adicione notas ou observações..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                />
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-end">
              <Button size="lg" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" />
                Exportar PDF
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateBudget;
