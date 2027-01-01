import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { Character } from "@/components/character";
import { isSignedIn } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isSignedIn()) redirect("/");
  return (
    <main className="login">
      <Brand />
      <div className="crew">
        <Character who="clock" state="awake" size={104} />
        <Character who="moon" state="paused" size={104} />
        <Character who="mug" state="awake" size={104} />
      </div>
      <h1>Keep every project awake.</h1>
      <LoginForm />
    </main>
  );
}
