"use client";

import { useState } from "react";
import { ChevronDown, Truck, RotateCcw, CreditCard, BookOpen } from "lucide-react";

const FAQ_SECTIONS = [
  {
    category: "Products & Materials",
    icon: BookOpen,
    items: [
      {
        q: "What types of study materials do you sell?",
        a: "We provide premium study materials specifically tailored for AKU-EB (Aga Khan University Examination Board) preparation. Our highly curated resources include detailed past papers, comprehensive notes, and complete SLOs (Student Learning Outcomes) resources.",
      },
      {
        q: "Are these physical books or digital downloads?",
        a: "We currently provide physical, printed study materials that are shipped directly to your provided address anywhere within Pakistan.",
      },
      {
        q: "How can I be sure of the quality?",
        a: "We maintain a strict quality assurance process. All of our premium educational resources are thoroughly inspected and verified before shipment to ensure you receive only the best materials to help you ace your exams.",
      },
    ],
  },
  {
    category: "Shipping",
    icon: Truck,
    items: [
      {
        q: "How long does delivery take?",
        a: "All orders are processed within 1-3 business days. Once processed, the expected shipping time via our reputable courier services is approximately 14 business days.",
      },
      {
        q: "Do you ship internationally?",
        a: "No, we currently only offer shipping within Pakistan. We do not offer international shipping for our physical products at this time.",
      },
      {
        q: "Can I track my order?",
        a: "Yes, you will receive a shipment confirmation email containing your tracking number once your order has shipped. The tracking number will become active within 24 hours.",
      },
    ],
  },
  {
    category: "Returns & Refunds",
    icon: RotateCcw,
    items: [
      {
        q: "What is your return policy?",
        a: "All sales are final. We maintain a strict no-returns, no-exchanges, and no-refunds policy for any order placed on our website.",
      },
      {
        q: "Can I cancel my order?",
        a: "Customers can cancel their order within 2 hours after placing it. Once this 2-hour window has passed, the order is finalized and cannot be canceled or refunded under any circumstances.",
      },
      {
        q: "What if there is an issue with my order?",
        a: "If you encounter any issues with your order or have concerns about the items received, please contact our support team at smartprepstation@gmail.com within 24 hours of delivery.",
      },
    ],
  },
  {
    category: "Payments",
    icon: CreditCard,
    items: [
      {
        q: "What payment methods do you accept?",
        a: "We currently accept Cash on Delivery (COD) as our primary payment method. Online payment gateways will be integrated soon.",
      },
      {
        q: "Is it safe to pay online?",
        a: "Absolutely. When online payments are active, all transactions are encrypted and processed through secure, industry-standard payment gateways.",
      },
      {
        q: "Can I get a refund if I don't need the materials anymore?",
        a: "As stated in our Refund Policy, all items are sold on a final, non-returnable basis outside of the initial 2-hour cancellation window.",
      },
    ],
  },
];

function AccordionItem({ q, a }: { q: string; a: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-[rgba(201,198,214,0.14)] last:border-b-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 text-left"
      >
        <span className="text-[#C9C6D6] font-medium text-sm pr-4">{q}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#C9C6D6] shrink-0 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? "max-h-40 pb-4" : "max-h-0"
        }`}
      >
        <p className="text-[#C9C6D6] text-sm leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-[#C9C6D6] mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-[#C9C6D6]">
            Find answers to common questions about shopping with SmartPrep Station.
          </p>
        </div>

        <div className="space-y-8">
          {FAQ_SECTIONS.map(({ category, icon: Icon, items }) => (
            <div key={category}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-[#C8FF1F]/10 rounded-lg flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#C8FF1F]" />
                </div>
                <h2 className="text-[#C9C6D6] font-bold text-lg">{category}</h2>
              </div>
              <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl px-5">
                {items.map((item) => (
                  <AccordionItem key={item.q} q={item.q} a={item.a} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}