# Guia de Conexão GitHub via SSH

Para garantir segurança e evitar digitar senhas ou tokens constantemente, o projeto Pescou utiliza conexão via **SSH**.

## 1. Verificando chaves existentes

Antes de criar uma nova chave, verifique se você já possui uma:

```bash
ls -al ~/.ssh
```

Procure por arquivos como `id_ed25519.pub` ou `id_rsa.pub`.

## 2. Gerando uma nova chave SSH

Se não tiver uma, gere uma nova usando o algoritmo Ed25519:

```bash
ssh-keygen -t ed25519 -C "seu-email@exemplo.com"
```

Pressione Enter para aceitar o local padrão e escolha uma passphrase se desejar.

## 3. Adicionando a chave ao SSH-Agent

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

No Windows (PowerShell), use o agente OpenSSH do sistema ou o Git Bash equivalente.

## 4. Adicionando a chave ao GitHub

1. Copie o conteúdo da chave **pública**:
   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```
2. No GitHub: **Settings** → **SSH and GPG keys** → **New SSH key**.
3. Cole o conteúdo e dê um nome (ex: "Notebook - Pescou").

## 5. Testando a conexão

```bash
ssh -T git@github.com
```

Você deve receber uma mensagem de boas-vindas do GitHub.

## 6. Configurando o repositório local

Garanta que o remote usa URL SSH:

```bash
git remote set-url origin git@github.com:<ORG_OU_USUARIO>/<REPOSITORIO>.git
```

Substitua `<ORG_OU_USUARIO>` e `<REPOSITORIO>` pelos valores reais.

---

*Segurança é prioridade no ecossistema Pescou.*
