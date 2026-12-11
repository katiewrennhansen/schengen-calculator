import { Alert } from "@heroui/react";
import { lazy, Suspense } from "react";

import { CalculatorSkeleton } from "@/components/CalculatorSkeleton/CalculatorSkeleton.tsx";
import { ClientOnly } from "@/components/ClientOnly/ClientOnly.tsx";
import { Faq } from "@/components/Faq/Faq.tsx";

// The calculator is a separate file, loaded after the rest of the page: its
// date pickers, calendar, form and dialog code don't hold up the header, the
// note and the FAQs.
const CalculatorTool = lazy(() =>
  import("@/components/CalculatorTool/CalculatorTool.tsx").then((m) => ({
    default: m.CalculatorTool,
  })),
);

export function Calculator() {
  return (
    <div id="calculator" className="scroll-mt-24 flex flex-col gap-4">
      <Alert
        role="note"
        title="Important information about Schengen visa rules"
        description="Non-EU visitors who don’t need a visa can spend up to 90 days in the Schengen Area within any rolling 180-day period. For each day, you count back 180 days, and entry and exit days both count. Days drop out of the window as time passes, so your allowance returns gradually, and overstaying can bring fines or an entry ban."
        variant="flat"
        hideIconWrapper
      />

      {/* The calculator depends on today's date and the visitor's date format,
          so it renders in the browser only. The note above and the FAQs
          below are in the prerendered page. */}
      <ClientOnly fallback={<CalculatorSkeleton />}>
        <Suspense fallback={<CalculatorSkeleton />}>
          <CalculatorTool />
        </Suspense>
      </ClientOnly>

      <Faq />
    </div>
  );
}
