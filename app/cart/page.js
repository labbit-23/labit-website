import CartPage from "../components/CartPage";
import { bookReady, leadsReady } from "../lib/readiness";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Your cart",
  description: "Review your selected tests and packages before you book with Labit Diagnostics.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CartPage leadsReady={leadsReady()} bookReady={bookReady()} />;
}
