import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="md:ml-60 pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto px-4 py-6">{children}</div>
      </main>
    </div>
  );
}
