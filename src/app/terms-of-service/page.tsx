import type { Metadata } from "next";
import Link from "next/link";
import { LogoLink } from "@/components/LogoLink";
import { Button } from "@/components/ui/button";
import { FACEBOOK_PAGE_URL, buildMessengerUrl } from "@/lib/messenger";

export const metadata: Metadata = {
    title: "Terms of Service",
    alternates: { canonical: "/terms-of-service" },
    description:
        "HAP Installments Terms of Service — understand the terms governing our installment plans for tuition, travel, home appliances, furniture, and gadgets.",
};

export default function TermsOfServicePage() {
    return (
        <div className="flex flex-col min-h-screen font-sans text-brand-charcoal bg-surface-bg">
            {/* Navigation */}
            <nav className="sticky top-0 z-50 w-full border-b border-surface-line bg-surface-bg/92 backdrop-blur-md">
                <div className="container mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-2">
                    <LogoLink className="transition-opacity hover:opacity-85" />
                    <Button asChild className="bg-brand-accent hover:bg-brand-accent-hover text-white rounded-full px-3 sm:px-6 py-2.5 min-h-[44px] shrink whitespace-normal text-center text-xs sm:text-sm shadow-sm transition-colors motion-reduce:transition-none">
                        <a href={buildMessengerUrl("terms_nav")} target="_blank" rel="noopener noreferrer">
                            Inquire on Messenger
                        </a>
                    </Button>
                </div>
            </nav>

            <main id="main" tabIndex={-1} className="flex-1 scroll-mt-20">
                <div className="container mx-auto px-6 py-16 md:py-24 max-w-3xl">
                    <h1 className="font-display text-4xl md:text-5xl font-semibold text-brand-charcoal-dark tracking-[-0.02em] mb-4">
                        Terms of Service
                    </h1>
                    <p className="text-slate-600 font-medium mb-6 text-lg">Last updated: December 2026</p>
                    <p className="text-slate-600 leading-relaxed mb-12 text-lg">
                        By using HAP Installments, you agree to the following Terms of Service. Please read them carefully before proceeding.
                    </p>

                    <div className="space-y-10 text-slate-600 leading-relaxed">
                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">1. Nature of the Service</h2>
                            <p className="mb-3">
                                HAP Installments provides short-term installment-based payment assistance for specific expenses such as tuition fees, travel bookings, home appliances, furniture, and gadgets.
                            </p>
                            <ul className="list-disc list-inside space-y-2 pl-2">
                                <li>HAP Installments is not a bank, financing company, or licensed lending institution.</li>
                                <li>We do not offer cash loans. Payments are made directly to schools, accredited retail stores, or vendors, not to clients.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">2. Eligibility</h2>
                            <p className="mb-3">To use our service, you must:</p>
                            <ul className="list-disc list-inside space-y-2 pl-2">
                                <li>Provide accurate and truthful information</li>
                                <li>Agree to fixed monthly payments</li>
                                <li>Review and accept all terms before confirmation</li>
                            </ul>
                            <p className="mt-3">All requests are subject to review and approval.</p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">3. Installment Terms</h2>
                            <ul className="list-disc list-inside space-y-2 pl-2">
                                <li>Available tenures: 3 months or 6 months only</li>
                                <li>Monthly add-on interest is disclosed upfront</li>
                                <li>Monthly payments are fixed and known in advance</li>
                                <li>No hidden fees or changing rates apply</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">4. Upfront Requirement</h2>
                            <p className="mb-3">Before any payment is released, clients must pay either:</p>
                            <ul className="list-disc list-inside space-y-2 pl-2">
                                <li>The first monthly installment, or</li>
                                <li>A one-time service fee equivalent to one month</li>
                            </ul>
                            <p className="mt-3">This requirement helps ensure predictable and timely payments.</p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">5. Payments & Due Dates</h2>
                            <ul className="list-disc list-inside space-y-2 pl-2">
                                <li>Monthly payments must be made on the agreed due dates</li>
                                <li>A short grace period may apply</li>
                                <li>Late payments may result in a flat late fee as stated in the agreement</li>
                                <li>No compounding or daily interest is charged</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">6. Early Payment</h2>
                            <p>
                                Clients may request early settlement. Any applicable interest adjustment will be explained clearly at the time of request.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">7. Cancellations & Refunds</h2>
                            <p>
                                Once payment has been released to a school or vendor, cancellations and refunds are subject to the third party&apos;s own policies. HAP Installments is not responsible for vendor refund decisions.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">8. Client Responsibilities</h2>
                            <p className="mb-3">Clients agree to:</p>
                            <ul className="list-disc list-inside space-y-2 pl-2">
                                <li>Provide complete and accurate information</li>
                                <li>Pay installments on time</li>
                                <li>Communicate early if payment difficulties arise</li>
                            </ul>
                            <p className="mt-3">Failure to comply may result in account restriction or follow-up.</p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">9. Limitation of Liability</h2>
                            <p className="mb-3">HAP Installments is not responsible for:</p>
                            <ul className="list-disc list-inside space-y-2 pl-2">
                                <li>The quality of services provided by schools or vendors</li>
                                <li>Changes in third-party policies</li>
                                <li>Delays beyond our control</li>
                            </ul>
                            <p className="mt-3">Our responsibility is limited to the installment arrangement described in the agreement.</p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">10. Changes to These Terms</h2>
                            <p>
                                We may update these Terms of Service from time to time. Updated terms will apply to future transactions and will be posted on this page.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-[#3D454A] mb-4">11. Contact Us</h2>
                            <p>
                                For questions regarding these Terms of Service, please contact us through our{" "}
                                <a
                                    href={FACEBOOK_PAGE_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-brand-accent hover:text-brand-accent-hover hover:underline font-semibold"
                                >
                                    official Facebook Page
                                </a>
                                .
                            </p>
                        </section>
                    </div>

                    <div className="mt-16 pt-8 border-t border-slate-200">
                        <Link href="/" className="text-brand-accent hover:text-brand-accent-hover hover:underline font-semibold text-sm inline-flex items-center min-h-[44px]">
                            ← Back to Home
                        </Link>
                    </div>
                </div>
            </main>

            <footer className="bg-brand-charcoal-dark text-slate-300 py-10">
                <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm font-medium">
                    <p className="text-slate-300">© {new Date().getFullYear()} HAP Installments. All rights reserved.</p>
                    <div className="flex gap-8">
                        <Link href="/privacy-policy" className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/terms-of-service" className="min-h-[44px] inline-flex items-center text-slate-300 hover:text-white transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
