import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping & Service Policy | SmartPrep Station",
  description: "Read the Shipping and Service Policy for SmartPrep Station.",
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-[#C9C6D6] mb-4">
          Shipping and Service Policy
        </h1>
        <p className="text-[#9995AD] text-sm mb-10">
          Last updated: {new Date().toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" })}
        </p>

        <div className="space-y-8 text-[#C9C6D6]">
          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">1. Order Processing</h2>
            <p className="leading-relaxed">
              All orders are processed within 1-3 business days. Orders are not shipped or delivered on weekends or holidays.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">2. Shipping Timelines</h2>
            <p className="leading-relaxed">
              We ship all materials via reputable courier services. The expected shipping time for all orders is approximately 14 business days.
            </p>
            <p className="leading-relaxed mt-2">
              Please note that these are estimated delivery times. While we strive to deliver your order as quickly as possible, actual delivery dates may vary based on your location and courier schedules.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">3. Delays</h2>
            <p className="leading-relaxed">
              In the event of any significant delay in the shipment of your order (due to high volume, logistical issues, or other unforeseen circumstances), you will be notified promptly via email.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">4. Shipment Confirmation and Tracking</h2>
            <p className="leading-relaxed">
              You will receive a shipment confirmation email once your order has shipped containing your tracking number(s). The tracking number will be active within 24 hours.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">5. Service Quality</h2>
            <p className="leading-relaxed">
              We are committed to providing high-quality educational resources. If you encounter any issues with our service or materials, please reach out to our customer support team for assistance.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">6. International Shipping</h2>
            <p className="leading-relaxed">
              We currently only offer shipping within Pakistan. We do not offer international shipping for physical products.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

