# Font licensing

| File | Family | Foundry / owner | Status |
|---|---|---|---|
| cupra-screen-light.woff2 (300) | CUPRA Screen | SEAT, S.A.U. (CUPRA brand typeface) | proprietary — self-hosted as captured from cupra.com (replica register R-01); licence to be confirmed by the site owner |
| cupra-screen-book.woff2 (350) | CUPRA Screen | SEAT, S.A.U. | as above |
| cupra-screen-regular.woff2 (400) | CUPRA Screen | SEAT, S.A.U. | as above |
| cupra-screen-medium.woff2 (500) | CUPRA Screen | SEAT, S.A.U. | as above |

Remove path: delete the four `.woff2` files and their `@font-face` rules in `styles/fonts.css`; every
stack then renders `cupra-screen-fallback` (metric-matched Arial / Liberation Sans / Arimo, declared in
`styles/styles.css`).
