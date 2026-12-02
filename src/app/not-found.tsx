import { PageTransition } from "@/components/PageTransition";
import Link from "next/link";

export default function NotFound() {
  return (
    <PageTransition>
      <main className="page">
        <h1>Page not found</h1>
        <p className="lead">This page does not exist, or its content is still being reviewed.</p>
        <p>
          <Link href="/">Choose who you are</Link>
        </p>
      </main>
    </PageTransition>
  );
}
