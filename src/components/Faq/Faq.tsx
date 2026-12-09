import { Accordion, AccordionItem, Card, CardBody, Link } from "@heroui/react";

type FaqEntry = { question: string; answer: string };

const FAQS: FaqEntry[] = [
  {
    question: "What is the 90/180-day rule?",
    answer:
      "If you can visit the Schengen Area without a visa, or hold a short-stay Schengen visa, you can spend at most 90 days there in any 180-day period. On any given day, look back at the 180 days up to and including that day: the days you were in the Schengen Area during that time can't add up to more than 90.",
  },
  {
    question: "Which countries are in the Schengen Area?",
    answer:
      "29 countries: 25 EU countries plus Iceland, Liechtenstein, Norway and Switzerland. Cyprus and Ireland are in the EU but not in the Schengen Area, so days you spend there don't count toward your 90 days, and neither do days in any other country outside the area. The list can change when new countries join, so check the current list before you travel.",
  },
  {
    question: "Does my allowance reset after 180 days?",
    answer:
      "No. There is no fixed reset date. The 180-day window moves forward one day at a time, so each day you were in the Schengen Area drops out of the count exactly 180 days later. Your allowance comes back gradually, not all at once.",
  },
  {
    question: "Do the days I arrive and leave count?",
    answer:
      "Yes. The day you enter and the day you leave both count as full days, even if you were only there for a few hours. If you leave and come back on the same day, that day is only counted once.",
  },
  {
    question: "Do I need a visa, and does the 90/180 rule still apply?",
    answer:
      "It depends on your nationality. The EU keeps a list, in Regulation (EU) 2018/1806, of the countries whose citizens need a Schengen visa for short stays and the countries whose citizens can visit without one, and individual Schengen countries can make exceptions for certain groups of travellers. Either way, the 90-days-in-180 limit applies. If you need a visa, check the length of stay printed on your visa sticker: if it allows fewer than 90 days, that is your limit and this calculator can't account for it, so go by your visa instead.",
  },
  {
    question: "Does time on a residence permit or long-stay visa count?",
    answer:
      "Generally not. Days spent in a Schengen country while you hold its residence permit or long-stay national visa don't count toward the 90 days. Once that permit or visa ends, the short-stay rules apply again, so plan any travel after it with that in mind.",
  },
  {
    question: "Do airport transits count?",
    answer:
      "If you change planes without going through passport control, you haven't entered the Schengen Area and the day doesn't count. Once you pass through passport control, even for a short layover, that day counts. Note that citizens of some countries need an airport transit visa even to change planes without leaving the airport, so check before you book.",
  },
  {
    question: "What happens if I overstay?",
    answer:
      "Consequences depend on the country and how long you stayed over, but they can include a fine, being removed from the country, and a ban on entering the Schengen Area for a period of time. An overstay is also recorded and can make future visits or visa applications harder, even if it was only a day or two.",
  },
  {
    question: "How do border guards know how long I've stayed?",
    answer:
      "Your entries and exits are recorded at the border. This used to be done with passport stamps, and the EU has been rolling out its Entry/Exit System, which records them electronically instead. Either way, assume your days are being counted accurately.",
  },
  {
    question: "Are the dates I enter saved anywhere?",
    answer:
      "No. Everything is calculated in your browser. Your dates aren't sent anywhere or saved, and they're cleared when you reload the page.",
  },
  {
    question: "Is this calculator's result official?",
    answer:
      "No. It's a planning aid that follows the official counting method, but border guards decide how long you can stay. If your situation is unusual or your plans are close to the limit, check with the embassy or consulate of the country you're visiting.",
  },
];

export function Faq() {
  return (
    <Card shadow="sm" className="bg-default-100">
      <CardBody className="p-4 sm:p-5">
        <h2 id="faq-heading" className="text-large font-semibold">
          FAQs
        </h2>
        <Accordion className="px-0">
          {FAQS.map(({ question, answer }) => (
            <AccordionItem
              key={question}
              aria-label={question}
              title={question}
            >
              <p className="pb-2 text-default-600">{answer}</p>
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
