import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez Balla Business Service à Dakar : WhatsApp, téléphone 78 837 99 19 ou e-mail. Conseil, commande et suivi de livraison.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
