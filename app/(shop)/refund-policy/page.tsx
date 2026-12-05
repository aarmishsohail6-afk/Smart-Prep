import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Return & Refund Policy | SmartPrep Station",
  description: "Read the Return and Refund Policy for SmartPrep Station.",
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-[#C9C6D6] mb-4">
          Return and Refund Policy
        </h1>
        <p className="text-[#9995AD] text-sm mb-10">
          Last updated: {new Date().toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" })}
        </p>

        <div className="space-y-8 text-[#C9C6D6]">
          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">No Returns and No Refunds Policy</h2>
            <p className="leading-relaxed">
              Please be advised that all sales are final. We do not offer returns, exchanges, or refunds for any order placed on our website.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">1. Order Cancellation</h2>
            <p className="leading-relaxed">
              Customers can cancel their order within 2 hours after placing it. Once this 2-hour window has passed, the order is finalized and cannot be canceled or refunded under any circumstances.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">2. Final Sale</h2>
            <p className="leading-relaxed">
              Outside of the initial 2-hour cancellation window, all items are sold on a non-returnable basis. Once an order is confirmed and the cancellation window has expired, it cannot be canceled or refunded.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">3. Product Inspection</h2>
            <p className="leading-relaxed">
              We maintain a strict no-return policy. We ensure that all materials are thoroughly inspected and verified before shipment to ensure quality.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">4. Issues with Your Order</h2>
            <p className="leading-relaxed">
              If you encounter any issues with your order or have concerns about the items received, please contact our support team within 24 hours of delivery.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">5. Contact Us</h2>
            <p className="leading-relaxed">
              If you have any questions about our Return and Refund Policy, please contact us at smartprepstation@gmail.com before making a purchase.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}