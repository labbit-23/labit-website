import CartPage from "../components/CartPage";

export const metadata = {
  title: "Your cart",
  description: "Review your selected tests and packages before you book with Labit Diagnostics.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CartPage />;
}
