# Mattermost Vega-Lite Plugin

A Mattermost plugin that renders interactive [Vega-Lite](https://vega.github.io/vega-lite/) charts directly in the chat.

Upload a `.vl.json` file as a message attachment and the chart appears inline — no clicking required. The raw JSON attachment is hidden so only the graphic is shown.

## Why Vega-Lite?

Vega-Lite is a declarative grammar for data visualisation: you describe *what* you want to show, not *how* to draw it. This makes it an excellent fit for LLM agents — a model can generate a valid, rich chart specification from a plain-text description without needing to write any imperative drawing code. Pair this plugin with an AI assistant or bot in Mattermost and you get charts on demand, straight in the conversation.

## Features

- **Inline rendering** — charts appear directly in the post when a `.vl.json` file is attached
- **Interactive** — tooltips on hover, brush selection, zoom, and export to PNG/SVG out of the box
- **File preview** — clicking the chart also opens it in the full-screen preview modal
- **Clean display** — the raw JSON attachment card is hidden when a chart is rendered

## Supported file types

| Extension | MIME type |
|-----------|-----------|
| `.vl.json` | `application/vnd.vegalite.v5+json` or `application/json` |

## Quick start

### Prerequisites

- Mattermost server ≥ 6.2.1
- Go 1.21+
- Node.js v16+ / npm v8+

### Build and deploy

```bash
# Clone the repo
git clone https://gitlab.seznam.net/andrej.babolcai/mattermost-plugin-vegalite.git
cd mattermost-plugin-vegalite

# Build and deploy to a local Mattermost instance (via local socket)
MM_SERVICESETTINGS_ENABLEDEVELOPER=1 make deploy

# Or deploy with credentials
export MM_SERVICESETTINGS_SITEURL=http://localhost:8065
export MM_ADMIN_USERNAME=admin
export MM_ADMIN_PASSWORD=password
make deploy
```

The server must have plugin uploads enabled:

```json
{
    "PluginSettings": {
        "Enable": true,
        "EnableUploads": true
    }
}
```

### Testing with a sample chart

Create a file `barchart.vl.json`:

```json
{
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "description": "A simple bar chart",
  "data": {
    "values": [
      {"category": "A", "value": 28},
      {"category": "B", "value": 55},
      {"category": "C", "value": 43},
      {"category": "D", "value": 91}
    ]
  },
  "mark": {"type": "bar", "tooltip": true},
  "encoding": {
    "x": {"field": "category", "type": "nominal"},
    "y": {"field": "value", "type": "quantitative"}
  }
}
```

Upload it as a Mattermost attachment and send the message.

## Development

```bash
# Watch mode — rebuilds and redeploys on every change
export MM_SERVICESETTINGS_SITEURL=http://localhost:8065
export MM_ADMIN_TOKEN=<your-token>
make watch

# Run tests
make test

# Type-check the webapp
cd webapp && npm run check-types
```

## Releasing

```bash
make patch   # bump patch version
make minor   # bump minor version
make major   # bump major version
```
