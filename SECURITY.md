# Security Policy

## Reporting a Vulnerability

Si encuentras una vulnerabilidad de seguridad, repórtala de manera responsable a través de GitHub Security.

## Mejores Prácticas de Seguridad

### Para Usuarios

1. **Protege tus API Keys**
   - NUNCA las compartas públicamente
   - NUNCA las commitees en Git
   - Usa variables de entorno

2. **Archivo .env**
   ```bash
   # ✅ CORRECTO
   cp .env.example .env
   # Edita .env con tus API keys reales
   
   # ❌ INCORRECTO
   git add .env  # NUNCA HAGAS ESTO
   ```

3. **Rota tus keys regularmente**
   - Cambia tus API keys periódicamente
   - Revoca keys comprometidas inmediatamente

### Para Desarrolladores

1. **NO commitees datos sensibles**
   - API keys
   - Tokens
   - Credenciales

2. **Usa .env.example**
   ```env
   # .env.example (SÍ commitear)
   ANTHROPIC_API_KEY=your_api_key_here
   OPENAI_API_KEY=your_api_key_here
   ```

3. **Verifica antes de commit**
   ```bash
   git status
   git check-ignore -v .env
   ```

## Variables de Entorno

### Requeridas

- `ANTHROPIC_API_KEY`: API key de Anthropic (Claude)
- `OPENAI_API_KEY`: API key de OpenAI (GPT)

### Opcionales

- `PORT`: Puerto del servidor (default: 3000)
- `NODE_ENV`: Entorno (development/production)

## Actualizaciones de Seguridad

```bash
npm update
npm audit
npm audit fix
```

## Recursos

- [Anthropic Security](https://docs.anthropic.com/claude/docs/security)
- [OpenAI Security](https://platform.openai.com/docs/guides/safety-best-practices)
- [Node.js Security](https://nodejs.org/en/docs/guides/security/)

---

**Última actualización**: Diciembre 2025
