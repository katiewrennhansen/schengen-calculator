import {
  Accordion,
  AccordionItem,
  Card,
  CardBody,
  Link,
  type Selection,
} from "@heroui/react";
import { useEffect, useRef, useState } from "react";

import { FAQS } from "@/content/faqs.ts";

export function Faq() {
  // Which answers are open.
  const [open, setOpen] = useState<Selection>(new Set());
  const isOpen = (question: string) => open === "all" || open.has(question);

  // Collapsed answers get hidden="until-found": still in the page for search
  // engines and the browser's find-in-page, but hidden from everyone else,
  // screen readers included (HeroUI only hides them visually). React 18
  // renders that value as a plain `hidden`, so it's set here, after the
  // prerendered page loads, rather than in the markup.
  const answers = useRef(new Map<string, HTMLParagraphElement>());

  useEffect(() => {
    const cleanups = FAQS.map(({ question }) => {
      const el = answers.current.get(question);
      if (!el) return () => {};
      el.setAttribute("hidden", "until-found");
      // Find-in-page matched this hidden answer: the browser has unhidden
      // it, so open its item too.
      const reveal = () =>
        setOpen((prev) => new Set([...(prev === "all" ? [] : prev), question]));
      el.addEventListener("beforematch", reveal);
      return () => el.removeEventListener("beforematch", reveal);
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  useEffect(() => {
    for (const { question } of FAQS) {
      if (isOpen(question))
        answers.current.get(question)?.removeAttribute("hidden");
    }
  });

  return (
    <Card shadow="sm" className="bg-default-100">
      <CardBody className="p-4 sm:p-5">
        <h2 id="faq-heading" className="text-large font-semibold">
          FAQs
        </h2>
        {/* keepContentMounted: the answers are in the page's HTML even when
            collapsed, so search engines can read them. */}
        <Accordion
          className="px-0"
          keepContentMounted
          selectedKeys={open}
          onSelectionChange={setOpen}
        >
          {FAQS.map(({ question, answer }) => (
            <AccordionItem
              key={question}
              aria-label={question}
              title={question}
              motionProps={{
                // Hide a closed answer once it has finished animating shut,
                // so the text doesn't vanish mid-collapse.
                onAnimationComplete: (state) => {
                  if (state === "exit" && !isOpen(question)) {
                    answers.current
                      .get(question)
                      ?.setAttribute("hidden", "until-found");
                  }
                },
              }}
            >
              <p
                ref={(el) => {
                  if (el) answers.current.set(question, el);
                }}
                className="pb-2 text-default-600"
              >
                {answer}
              </p>
            </AccordionItem>
          ))}
        </Accordion>
        <p className="text-tiny text-default-600">
          For the official rules, see the European Commission's{" "}
          <Link
            href="https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en"
            isExternal
            showAnchorIcon
            className="text-tiny"
          >
            EU visa policy
            <span className="sr-only"> (opens in a new tab)</span>
          </Link>{" "}
          page.
        </p>
      </CardBody>
    </Card>
  );
}
