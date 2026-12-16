import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { readPublication, storageReady } from "@/lib/content-store";
import { ContentEditor, SignIn } from "./editor";
import styles from "./admin.module.css";

export const metadata = { title: "Website admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <Suspense fallback={<main className={styles.login}>Loading editor…</main>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await connection();

  if (!adminConfigured() || !storageReady()) {
    return (
      <main className={styles.login}>
        <h1>Admin setup</h1>
        <p>
          {!adminConfigured()
            ? "Configure NMW_ADMIN_ACCESS_KEY to enable sign-in."
            : "Connect Supabase to enable publishing on this deployment."}
        </p>
        <Link href="/">Back to the website</Link>
      </main>
    );
  }
  if (!(await isAdmin())) return <SignIn />;

  const publication = await readPublication().catch((error: unknown) => {
    console.error("Website content could not be loaded", error);
    return null;
  });
  if (publication) return <ContentEditor publication={publication} />;
  return (
    <main className={styles.login}>
      <h1>Editor unavailable</h1>
      <p>The content store could not be reached.</p>
      <Link href="/admin">Try again</Link>
    </main>
  );
}
