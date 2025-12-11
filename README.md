# Empresa Bot MCP

Bot MCP (Model Context Protocol) server para automatización y gestión de tareas empresariales con integración de IA.

## 🚀 Características

- ✅ Servidor MCP compatible
- ✅ Integración con APIs de IA (Anthropic, OpenAI)
- ✅ Herramientas personalizadas
- ✅ Búsqueda de productos
- ✅ Sistema de embeddings
- ✅ Configuración flexible

## 📋 Requisitos

- Node.js (v16 o superior)
- npm o yarn
- API Keys (Anthropic y/o OpenAI)

## 🔧 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/connexiontd/empresa-bot-mcp.git
cd empresa-bot-mcp
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
```

Edita `.env` con tus API keys:

```env
ANTHROPIC_API_KEY=tu-api-key-aqui
OPENAI_API_KEY=tu-api-key-aqui
PORT=3000
```

### 4. Iniciar el servidor

```bash
npm start
```

## 🏗️ Estructura del Proyecto

```
empresa-bot-mcp/
├── index.js           # Servidor principal MCP
├── config.js          # Configuración
├── tools/             # Herramientas personalizadas
│   └── buscar-productos.js
├── utils/             # Utilidades
├── .env.example       # Plantilla de variables
└── package.json
```

## 🛠️ Tecnologías

- **MCP**: Model Context Protocol
- **Node.js**: Runtime
- **Anthropic API**: Claude
- **OpenAI API**: GPT models
- **Embeddings**: Búsqueda semántica

## 📝 Uso

### Como Servidor MCP

```javascript
// Conectar al servidor MCP
const client = new MCPClient({
  serverUrl: 'http://localhost:3000'
});
```

### Herramientas Disponibles

- `buscar-productos`: Búsqueda de productos con embeddings
- Más herramientas en desarrollo...

## 🔐 Seguridad

- **NUNCA** commitees tu archivo `.env`
- Usa `.env.example` como plantilla
- Las API keys deben estar en variables de entorno
- Lee `SECURITY.md` para más información

## 🧪 Testing

```bash
# Test de embeddings
node test_embedding.js

# Test de búsqueda
node test_embedding_match.js

# Debug
node test_debug.js
```

## 📚 Documentación

- [MCP Protocol](https://modelcontextprotocol.io/)
- [Anthropic API](https://docs.anthropic.com/)
- [OpenAI API](https://platform.openai.com/docs/)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto.

## 📧 Contacto

Para preguntas o sugerencias, abre un issue en GitHub.

---

**Nota**: Este proyecto requiere API keys válidas de Anthropic y/o OpenAI.
