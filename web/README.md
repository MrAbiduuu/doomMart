# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Data model

Business collections in MongoDB:

| Collection | Purpose |
| --- | --- |
| `users` | Accounts, roles, moderation state, and each buyer's cart |
| `products` | Marketplace listings with seller reference and private file metadata |
| `reviews` | Product ratings (1-5) and comments |
| `payments` | Stripe Checkout/payment records (pending, paid, failed) |
| `orders` | Orders created from verified payments |
| `sellerapplications` | Buyer requests to become sellers |

Supporting/infrastructure collections: `session`, `account`, `verification` (Better Auth), `privateProductFiles` (GridFS private downloads), and `auditLogs` (admin action trail).
