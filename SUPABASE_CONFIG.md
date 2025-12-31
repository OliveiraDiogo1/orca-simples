# Configuração do Supabase para Recuperação de Password

Para que o fluxo de recuperação de password funcione corretamente, é necessário configurar as URLs no Supabase:

## 1. Aceder às Configurações
1. Ir ao dashboard do Supabase: https://supabase.com/dashboard
2. Selecionar o projeto
3. Ir a **Authentication** → **URL Configuration**

## 2. Configurar Site URL
- **Site URL**: `http://localhost:5173`
  - Para produção: usar o domínio real (ex: `https://seusite.com`)

## 3. Configurar Redirect URLs
Adicionar os seguintes URLs à lista de **Redirect URLs** permitidos:

```
http://localhost:5173/update-password
http://localhost:5173/**
```

Para produção, adicionar também:
```
https://seusite.com/update-password
https://seusite.com/**
```

## 4. Email Templates (Opcional)
Ir a **Authentication** → **Email Templates** → **Reset Password**

Garantir que o template inclui o link correto:
```html
<a href="{{ .ConfirmationURL }}">Redefinir Palavra-passe</a>
```

## 5. Desabilitar Click Tracking no SendGrid (IMPORTANTE!)
O click tracking do SendGrid pode interferir com os tokens do Supabase:

1. Ir ao SendGrid Dashboard
2. **Settings** → **Tracking**
3. **Desabilitar "Click Tracking"** para emails de recuperação de password
   
OU adicionar no código de envio do email (se usar API):
```json
{
  "tracking_settings": {
    "click_tracking": {
      "enable": false
    }
  }
}
```

## 6. Testar o Fluxo
1. Ir para `/reset-password`
2. Introduzir email
3. Verificar caixa de entrada
4. Clicar no link do email
5. Deve abrir `/update-password` automaticamente
6. Definir nova password
7. Será redirecionado para login

## Troubleshooting

### Link não funciona
- Verificar se Site URL está correto
- Verificar se `/update-password` está na lista de Redirect URLs
- Verificar se o email foi enviado (ver SendGrid logs)

### "Sessão inválida"
- Link pode ter expirado (válido por 1 hora)
- Solicitar novo link de recuperação
- Verificar se os tokens estão no hash da URL (devem aparecer `#access_token=...`)

### Redireciona para Dashboard
- Verificado e corrigido! O router guard agora permite acesso a `/update-password`
