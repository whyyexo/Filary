# `@helios/sdk`

Portable Helios client for the browser, React, and Next.js. Zero runtime dependencies beyond the host app.

## Install

```bash
npm i @helios/sdk
# monorepo / local:
# "file:../packages/helios-sdk"
```

## Next.js

1. Env (placeholders — see repo root `.env.example`):

```bash
NEXT_PUBLIC_HELIOS_URL=http://localhost:3000
NEXT_PUBLIC_HELIOS_KEY=hk_filary_dev_replace_me
NEXT_PUBLIC_HELIOS_PROJECT=filary
```

2. Mount once in the root layout:

```tsx
import { Helios } from "@helios/sdk/next";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Helios />
        {children}
      </body>
    </html>
  );
}
```

Add `transpilePackages: ["@helios/sdk"]` when using the file dependency from this monorepo.

## License

MIT — see the repository [LICENSE](../../LICENSE).
