import { Suspense } from "react";
import { ContactsPage } from "@/components/contacts/contacts-page";

export default function ContactsRoutePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          در حال بارگذاری مخاطبین...
        </div>
      }
    >
      <ContactsPage />
    </Suspense>
  );
}
