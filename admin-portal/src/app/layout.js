import "./globals.css";

export const metadata = {
  title: "Sai Satvik | Admin Portal",
  description: "Sai Satvik Dairy administration portal",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
