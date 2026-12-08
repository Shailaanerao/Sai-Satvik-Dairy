
import { CartProvider } from "./context/CartContext";
import "./globals.css";

export const metadata = {
  title: "Sai Satvik Dairy",
  description: "Pure and Organic A2 Dairy Products",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      style={{
        "--font-inter":
          "Inter, Arial, Helvetica, sans-serif",
        "--font-cormorant":
          '"Cormorant Garamond", Georgia, serif',
      }}
    >
      <body>
        <CartProvider>
          <main style={{ flex: "1 0 auto" }}>
            {children}
          </main>
        </CartProvider>
      </body>
    </html>
  );
}
