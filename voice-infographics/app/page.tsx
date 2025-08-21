import AppClient from "@/components/AppClient";

export default function Home() {
  return (
    <div className="min-h-screen w-full p-6 sm:p-10">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Voice → Infographic</h1>
        <p className="text-sm text-neutral-500">Record, structure with AI, edit, and export to PDF.</p>
      </header>
      <AppClient />
    </div>
  );
}
