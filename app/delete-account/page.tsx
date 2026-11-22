import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import DeleteAccountForm from "@/components/site/DeleteAccountForm";

export const metadata: Metadata = {
  title: "Delete Your Account",
  description: "Request deletion of your Lumjha AI account and its data.",
};

export default function DeleteAccountPage() {
  return (
    <div className="min-h-screen bg-page font-sans text-ink antialiased">
      <Navbar />
      <main id="top" className="relative overflow-x-clip">
        <div className="pointer-events-none absolute -left-40 top-24 h-[400px] w-[300px] rounded-full bg-glow/30 blur-[120px]" />
        <div className="relative mx-auto max-w-[640px] px-4 pb-20 pt-12 sm:px-6 md:pt-16">
          <Link href="/" className="text-[13px] font-medium text-[#527DFF] hover:text-ink">
            ← Back to home
          </Link>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">Delete your account</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Enter the email address you use to sign in to Lumjha AI and we&apos;ll delete your account and its
            data. We&apos;ll email you to confirm once it&apos;s done.
          </p>
          <div className="mt-8">
            <DeleteAccountForm />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
