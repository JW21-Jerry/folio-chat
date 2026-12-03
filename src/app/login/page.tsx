import { Header } from "@/components/Header";
import { LoginCard } from "@/components/LoginCard";

interface LoginPageProps {
  searchParams: Promise<{ error?: string; reason?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const initialError = params.error || params.reason;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <LoginCard initialError={initialError} />
      </main>
    </div>
  );
}
