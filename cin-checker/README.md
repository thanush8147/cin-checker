# CIN and LLPIN checker

Static page, no backend: pasted numbers never leave the browser. It checks format only, not registration.

## Architecture
```mermaid
flowchart TD
  A[User pastes list] --> B[app.js: reads input]
  B --> C[cin.js: split, trim, uppercase]
  C --> D{What is it?}
  D -->|3 letters + 4 digits| E[LLPIN check]
  D -->|21 characters| F[CIN part checks]
  D -->|anything else| G[Error message]
  T[(data.js: states and types)] --> F
  E --> H[Result objects]
  F --> H
  G --> H
  H --> I[app.js: filter and search]
  I --> J[Result cards]
  I --> K[CSV download]
```

## Run
Open `index.html`. Test with `node --test`.
