"use client";

import { useState } from "react";
import Image from "next/image";
import { Tabs } from "radix-ui";
import {
  GraduationCap,
  Plane,
  Building2,
  Award,
  ShoppingBag,
  ArrowRight,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildMessengerUrl } from "@/lib/messenger";

interface ProviderItem {
  name: string;
  logoPath: string;
  logoAlt?: string;
  tightPadding?: boolean;
  monogram: string;
  categoryTag: string;
  paymentMethod: string;
  coverageNote: string;
}

function ProviderLogo({ item }: { item: ProviderItem }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`w-12 h-12 sm:w-14 sm:h-14 shrink-0 bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex items-center justify-center ${
        item.tightPadding ? "p-1.5" : "p-2"
      }`}
    >
      {item.logoPath && !failed ? (
        <Image
          src={item.logoPath}
          alt={item.logoAlt ?? `${item.name} logo`}
          width={40}
          height={40}
          loading="lazy"
          decoding="async"
          unoptimized
          className="w-full h-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          role="img"
          aria-label={`${item.name} logo unavailable`}
          className="text-xs font-bold tracking-tight text-brand-charcoal"
        >
          {item.monogram}
        </span>
      )}
    </div>
  );
}

interface CategoryData {
  id: string;
  label: string;
  icon: typeof GraduationCap;
  description: string;
  providers: ProviderItem[];
}

const CATEGORIES: CategoryData[] = [
  {
    id: "universities",
    label: "Colleges & Universities",
    icon: GraduationCap,
    description:
      "Share your school assessment and official payment details to check eligibility.",
    providers: [
      {
        name: "De La Salle University (DLSU)",
        logoPath: "/logos/providers/universities/dlsu.webp",
        monogram: "DLSU",
        categoryTag: "Private University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Semestral tuition, clearance & enrollment fees",
      },
      {
        name: "University of Santo Tomas (UST)",
        logoPath: "/logos/providers/universities/ust.webp",
        monogram: "UST",
        categoryTag: "Private University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Prelim, midterm & balance settlements",
      },
      {
        name: "Ateneo de Manila University (ADMU)",
        logoPath: "/logos/providers/universities/admu.webp",
        monogram: "ADMU",
        categoryTag: "Private University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Full semester tuition & lab fees",
      },
      {
        name: "Far Eastern University (FEU)",
        logoPath: "/logos/providers/universities/feu.webp",
        monogram: "FEU",
        categoryTag: "Private University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Down payments & installment clearances",
      },
      {
        name: "Mapúa University",
        logoPath: "/logos/providers/universities/mapua.svg",
        tightPadding: true,
        monogram: "MU",
        categoryTag: "Private University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Quarterm tuition & enrollment assessments",
      },
      {
        name: "University of the East (UE)",
        logoPath: "/logos/providers/universities/ue.webp",
        monogram: "UE",
        categoryTag: "Private University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Matriculation & exam clearance balances",
      },
      {
        name: "Lyceum of the Philippines (LPU)",
        logoPath: "/logos/providers/universities/lpu.webp",
        monogram: "LPU",
        categoryTag: "Private University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Semestral enrollment & special assessments",
      },
      {
        name: "Adamson University",
        logoPath: "/logos/providers/universities/adamson.webp",
        monogram: "AdU",
        categoryTag: "Private University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Tuition down payments & midterm balances",
      },
      {
        name: "National University (NU)",
        logoPath: "/logos/providers/universities/nu.webp",
        monogram: "NU",
        categoryTag: "Private University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Trimester enrollment & term payments",
      },
      {
        name: "STI College & AMA University",
        logoPath: "/logos/providers/universities/sti.webp",
        logoAlt: "STI College logo",
        tightPadding: true,
        monogram: "STI",
        categoryTag: "Collegiate System",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Tuition installments & exam permit fees",
      },
      {
        name: "University of the Philippines (UP)",
        logoPath: "/logos/providers/universities/up.webp",
        monogram: "UP",
        categoryTag: "State University",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Graduate school, dorms & institutional fees",
      },
    ],
  },
  {
    id: "airlines",
    label: "Airlines & Flights",
    icon: Plane,
    description:
      "Share your flight quote and booking reference to check eligibility.",
    providers: [
      {
        name: "Cebu Pacific Air",
        logoPath: "/logos/providers/airlines/cebupacific.svg",
        monogram: "CEB",
        categoryTag: "Domestic & Regional Airline",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Round-trip flights, baggage & seat selection",
      },
      {
        name: "Philippine Airlines (PAL)",
        logoPath: "/logos/providers/airlines/pal.svg",
        monogram: "PAL",
        categoryTag: "Flag Carrier",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Domestic & international booking itineraries",
      },
      {
        name: "AirAsia Philippines",
        logoPath: "/logos/providers/airlines/airasia.svg",
        monogram: "AA",
        categoryTag: "Low-Cost Carrier",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Regional flights, promo fares & add-ons",
      },
    ],
  },
  {
    id: "hotels-travel",
    label: "Hotels & Travel Platforms",
    icon: Building2,
    description:
      "Share your hotel or tour quote and payment details to check eligibility.",
    providers: [
      {
        name: "Agoda",
        logoPath: "/logos/providers/travel/agoda.svg",
        monogram: "A",
        categoryTag: "Online Travel Agency",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Hotel reservations, resort stays & villas",
      },
      {
        name: "Booking.com",
        logoPath: "/logos/providers/travel/booking.svg",
        monogram: "B.",
        categoryTag: "Accommodation Platform",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Hotels, serviced apartments & guest houses",
      },
      {
        name: "Traveloka",
        logoPath: "/logos/providers/travel/traveloka.svg",
        monogram: "TV",
        categoryTag: "Flights & Hotels Platform",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Domestic flights, hotels & attraction vouchers",
      },
      {
        name: "Klook",
        logoPath: "/logos/providers/travel/klook.svg",
        monogram: "K",
        categoryTag: "Travel Experiences",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Attractions, tour vouchers & hotel passes",
      },
      {
        name: "Trip.com",
        logoPath: "/logos/providers/travel/tripcom.svg",
        monogram: "T",
        categoryTag: "Global Travel Platform",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Combined flight + hotel package itineraries",
      },
      {
        name: "Expedia",
        logoPath: "/logos/providers/travel/expedia.svg",
        monogram: "EX",
        categoryTag: "Global Travel Agency",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "International flights, stays & bundle bookings",
      },
    ],
  },
  {
    id: "review-centers",
    label: "Board Review Centers",
    icon: Award,
    description:
      "Share your review assessment and center payment details to check eligibility.",
    providers: [
      {
        name: "Top Rank Review Academy",
        logoPath: "/logos/providers/review/toprank.webp",
        monogram: "TR",
        categoryTag: "Nursing & Allied Health",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "NLE, MTLE, PT & PhLE comprehensive review",
      },
      {
        name: "Carl Balita Review Center (CBRC)",
        logoPath: "/logos/providers/review/cbrc.webp",
        tightPadding: true,
        monogram: "CBRC",
        categoryTag: "Education & Criminology",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "LET, CLE & Civil Service comprehensive batches",
      },
      {
        name: "CPAR & RESA",
        logoPath: "/logos/providers/review/cpar.webp",
        logoAlt: "CPAR logo",
        monogram: "CPAR",
        categoryTag: "Accountancy (CPALE)",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "CPA board review batches & materials fee",
      },
      {
        name: "Legal Edge",
        logoPath: "/logos/providers/review/legaledge.webp",
        monogram: "LE",
        categoryTag: "Bar Licensure (Law)",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Pre-bar & pre-week review enrollment",
      },
    ],
  },
  {
    id: "appliances-gadgets",
    label: "Appliances, Furniture & Gadgets",
    icon: ShoppingBag,
    description:
      "Share your store quote or invoice for brand-new items to check eligibility.",
    providers: [
      {
        name: "Abenson",
        logoPath: "/logos/providers/retail/abenson.webp",
        monogram: "AB",
        categoryTag: "Home Appliances & Electronics",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Air conditioners, refrigerators & home essentials",
      },
      {
        name: "SM Appliance Center",
        logoPath: "/logos/providers/retail/sm-appliance.webp",
        monogram: "SMA",
        categoryTag: "Home Appliances",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Major appliances, TVs & cooling units",
      },
      {
        name: "Power Mac Center & Authorized Apple Resellers",
        logoPath: "/logos/providers/retail/power-mac-center.webp",
        logoAlt: "Power Mac Center logo",
        monogram: "PMC",
        categoryTag: "Phones, Tablets & MacBooks",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "iPhones, iPads & MacBooks for school or work",
      },
      {
        name: "PC Express & Accredited Tech Retailers",
        logoPath: "/logos/providers/retail/pc-express.webp",
        logoAlt: "PC Express logo",
        monogram: "TECH",
        categoryTag: "Laptops & Devices",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Laptops, desktops & study/work accessories",
      },
      {
        name: "IKEA & Accredited Furniture Stores",
        logoPath: "/logos/providers/retail/ikea.svg",
        logoAlt: "IKEA logo",
        tightPadding: true,
        monogram: "FURN",
        categoryTag: "Home Furniture",
        paymentMethod: "Channel confirmed on inquiry",
        coverageNote: "Cabinets, desks & home fixtures",
      },
    ],
  },
];

export function CompatibleProviders() {
  return (
    <section
      id="providers"
      aria-labelledby="providers-heading"
      className="py-20 md:py-28 bg-surface-bg border-b border-surface-line relative"
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <div className="max-w-2xl">
            <h2
              id="providers-heading"
              className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold text-brand-charcoal-dark tracking-[-0.02em] leading-[1.12]"
            >
              Schools, stores &amp; travel sites you can ask about
            </h2>
          </div>
          <p className="text-sm sm:text-base text-brand-charcoal-muted leading-relaxed max-w-md">
            We verify your bill and payment channel before remitting directly. Listings do not imply partnership or guaranteed approval.
          </p>
        </div>

        <Tabs.Root defaultValue="universities">
          {/* Radix tabs provide roving focus and arrow-key navigation. */}
          <Tabs.List
            aria-label="Provider categories"
            className="flex flex-wrap items-center gap-2 mb-8 pb-4 border-b border-surface-line"
          >
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;

              return (
                <Tabs.Trigger
                  key={cat.id}
                  value={cat.id}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold min-h-[44px] bg-white text-brand-charcoal border border-surface-line hover:bg-surface-well data-[state=active]:bg-brand-charcoal-dark data-[state=active]:text-white data-[state=active]:border-brand-charcoal-dark transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{cat.label}</span>
                </Tabs.Trigger>
              );
            })}
          </Tabs.List>

          {CATEGORIES.map((currentCategory) => (
            <Tabs.Content key={currentCategory.id} value={currentCategory.id} className="space-y-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent focus-visible:ring-offset-2 rounded-lg">
              <p className="text-sm sm:text-base text-brand-charcoal-muted font-medium max-w-3xl">
                {currentCategory.description}
              </p>

              {/* Provider Grid */}
              <ul role="list" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
                {currentCategory.providers.map((item) => (
                  <li
                    key={item.name}
                    className="group bg-white rounded-2xl p-5 border border-surface-line hover:border-brand-accent/45 transition-colors duration-150 motion-reduce:transition-none flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-3.5 mb-3">
                        <ProviderLogo key={item.logoPath || item.name} item={item} />
                        <div className="min-w-0 flex-1 pt-0.5">
                          <h3 className="text-base font-bold text-brand-charcoal-dark leading-snug group-hover:text-brand-accent transition-colors motion-reduce:transition-none">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-xs font-medium text-brand-charcoal-muted">
                            {item.categoryTag}
                          </p>
                        </div>
                      </div>

                      <p className="text-sm text-brand-charcoal-muted leading-relaxed">
                        {item.coverageNote}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-surface-line/80 flex items-center justify-between gap-2 text-xs text-brand-charcoal-muted">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <CreditCard className="w-3.5 h-3.5 text-brand-accent shrink-0" aria-hidden="true" />
                        <span>{item.paymentMethod}</span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Catch-All Banner */}
              <div className="rounded-2xl bg-brand-accent-subtle p-6 sm:p-8 border border-brand-accent/20 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
                <div className="space-y-1.5 max-w-2xl">
                  <h3 className="font-display text-2xl font-semibold text-brand-charcoal-dark tracking-[-0.015em]">
                    Don&apos;t see your school, store, or travel site?
                  </h3>
                  <p className="text-sm sm:text-base text-brand-charcoal leading-relaxed max-w-[60ch]">
                    Send a bill, store quote, or even a portal screenshot. We will tell you what official document is needed before confirming anything.
                  </p>
                </div>

                <Button
                  asChild
                  className="w-full md:w-auto h-11 min-h-[44px] whitespace-normal shrink-0 bg-brand-accent hover:bg-brand-accent-hover text-white rounded-full px-6 font-semibold text-sm shadow-sm transition-colors motion-reduce:transition-none"
                >
                  <a
                    href={buildMessengerUrl(`provider_${currentCategory.id}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2"
                  >
                    <span>Check Your Provider on Messenger</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>
    </section>
  );
}
