import { Suspense } from "react";
import CoverLetterClient from "./CoverLetterClient";

export default function CoverLetterPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
          Loading Cover Letter Generator...
        </main>
      }
    >
      <CoverLetterClient />
    </Suspense>
  );
}
