import { Clock, Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { ContactFormClient } from "@/components/ContactFormClient";
import { SiteShell } from "@/components/SiteShell";
import { getSiteSettings } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact STAMINA BOOST customer support for order assistance, cancellations, delivery queries, and grievance redressal.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { contact } = getSiteSettings();

  return (
    <SiteShell>
      <section className="bg-botanical-mesh py-12 text-[#FFF8ED] sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-[#F47718] px-4 py-1 text-xs font-extrabold tracking-[0.2em] text-[#FFFFFF] uppercase">
            Dedicated Customer Care
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#FFFFFF] sm:text-4xl">
            Contact Us
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm text-[#FFF8ED]/80 sm:text-base">
            Have a question about the Stamina Boost Monthly Combo, payment
            options, or an existing order? Reach out to our team below.
          </p>
        </div>
      </section>

      <section
        id="support"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-[#E6DAC6] bg-[#FFFFFF] p-6 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-[#073F30]">
                Customer Support Channels
              </h2>
              <ul className="mt-5 space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#F47718]" />
                  <div>
                    <p className="text-xs font-bold text-[#073F30] uppercase">
                      Email Support
                    </p>
                    <p className="break-all text-[#535C57]">
                      {contact.supportEmail}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#F47718]" />
                  <div>
                    <p className="text-xs font-bold text-[#073F30] uppercase">
                      Phone Support
                    </p>
                    <p className="text-[#535C57]">{contact.supportPhone}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#F47718]" />
                  <div>
                    <p className="text-xs font-bold text-[#073F30] uppercase">
                      Support Hours
                    </p>
                    <p className="text-[#535C57]">{contact.supportHours}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#F47718]" />
                  <div>
                    <p className="text-xs font-bold text-[#073F30] uppercase">
                      Registered Business Address
                    </p>
                    <p className="text-[#535C57]">
                      {contact.brandLegalName}
                      <br />
                      {contact.registeredAddress}
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[#E6DAC6] bg-[#FFF0DF]/65 p-6 text-xs">
              <div className="flex items-center gap-2 font-serif text-base font-bold text-[#073F30]">
                <ShieldAlert className="h-5 w-5 text-[#F47718]" />
                Grievance Officer (Consumer Protection Rules)
              </div>
              <p className="mt-2.5 leading-relaxed text-[#535C57]">
                <strong>Name:</strong> {contact.grievanceOfficerName}
                <br />
                <strong>Email:</strong> {contact.grievanceOfficerEmail}
                <br />
                <strong>Phone:</strong> {contact.grievanceOfficerPhone}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactFormClient />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
