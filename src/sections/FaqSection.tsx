import { CircleHelp } from "lucide-react";
import { SectionHeading } from "../components/SectionHeading";
import faq from "../../public/data/faq.json";

export const FaqSection = () => (
  <section className="content-card faq-section section-block" id="faq">
    <SectionHeading title="Frequently Asked Questions" icon={CircleHelp} />
    <div className="faq-items">
      {faq.items.map(({ question, answer }) => (
        <details key={question}><summary>{question}</summary><p>{answer}</p></details>
      ))}
    </div>
  </section>
);
