# Navbar Kit

Reusable floating tab bar for Expo: liquid glass pill, animated tab icons, and a center scan action.

## Layout

```
navbar-kit/
├── README.md
├── package.deps.json
├── assets/icons/tab/      # PNG idle + frame sequences
├── components/
│   ├── FloatingTabBar.tsx
│   ├── LiquidGlass.tsx
│   └── icons/
├── lib/
│   ├── chrome.tsx         # hide/show navbar
│   ├── labels.ts
│   ├── tabIconFrames.ts
│   └── theme.ts
├── integration/           # expo-router examples
└── scripts/
    └── regenerate-tab-frames.py
```

## Quick install

1. Keep or copy `navbar-kit/` into your Expo app.
2. Install deps listed in `package.deps.json`.
3. Ensure the Reanimated Babel plugin is last in `babel.config.js`.
4. Wrap the app with `ChromeProvider` + `NavbarThemeProvider` (see `integration/`).
5. Wire tabs: `tabBar={(p) => <FloatingTabBar {...p} />}`.
6. Native liquid glass needs a device build: `npx expo run:ios`.

## Hide the navbar

```tsx
import { useHideTabBarWhile, useHideTabBarOnFocus } from "./navbar-kit/lib/chrome";

useHideTabBarWhile(sheetOpen);
useHideTabBarOnFocus();
```

## Regenerate icon frames

```bash
python3 navbar-kit/scripts/regenerate-tab-frames.py lordicon-home.webp home
```
