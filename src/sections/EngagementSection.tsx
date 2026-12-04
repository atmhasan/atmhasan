import { CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import { SectionHeading } from "../components/SectionHeading";

export const EngagementSection = () => (
  <section className="content-card engagement-section section-block reveal reveal-up" id="engagement">
    <SectionHeading title="Additional Professional Engagement" icon={ShieldCheck} />
    <article className="engagement-card">
      <div className="engagement-title-row">
        <div>
          <h3>Rapporteur (Official Appointment)</h3>
          <p className="engagement-event">National Cyber Security Summit (NCSS) 2026</p>
        </div>
        <time className="engagement-date" dateTime="2026-07"><CalendarDays size={16} aria-hidden="true" />Jul 2026</time>
      </div>
      <p className="engagement-location"><MapPin size={16} aria-hidden="true" />PICC, Putrajaya</p>
      <p className="engagement-description">Appointed by the National Cyber Security Agency (NACSA) to document and synthesize high-level discussions among government, industry, academia, and cybersecurity leaders.</p>
    </article>
  </section>
);
