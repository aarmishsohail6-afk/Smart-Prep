import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Terms & Conditions | SmartPrep Station",
  description: "Read the terms and conditions for using SmartPrep Station's website and services.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-[#C9C6D6] mb-4">Terms & Conditions</h1>
        <p className="text-[#9995AD] text-sm mb-10">
          Last updated: {new Date().toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" })}
        </p>

        <div className="space-y-8 text-[#C9C6D6]">
          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">1. Acceptance of Terms</h2>
            <p className="leading-relaxed">
              By accessing and using SmartPrep Station, you accept and agree to be
              bound by these Terms and Conditions. If you do not agree, please
              do not use our website or services.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">2. Use of Website</h2>
            <p className="leading-relaxed">
              You agree to use SmartPrep Station only for lawful purposes and in a
              way that does not infringe the rights of others or restrict
              their use and enjoyment of the site.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">3. Product Information</h2>
            <p className="leading-relaxed">
              We strive to display accurate product descriptions, images, and
              pricing. However, we do not warrant that product descriptions or
              other content is completely error-free. Colors may vary
              slightly due to screen settings.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">4. Pricing and Payment</h2>
            <p className="leading-relaxed">
              All prices are listed in Pakistani Rupees (PKR) and are subject
              to change without notice. Payment must be completed in full
              before order processing, except for Cash on Delivery orders.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">5. Order Acceptance</h2>
            <p className="leading-relaxed">
              We reserve the right to refuse or cancel any order for reasons
              including but not limited to product availability, errors in
              pricing, or suspected fraudulent activity.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">6. Intellectual Property</h2>
            <p className="leading-relaxed">
              All content on SmartPrep Station, including logos, text, graphics, and
              images, is the property of SmartPrep Station and protected by
              applicable copyright and trademark laws.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">7. Limitation of Liability</h2>
            <p className="leading-relaxed">
              SmartPrep Station shall not be liable for any indirect, incidental, or
              consequential damages arising from the use of our website or
              products.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">8. Governing Law</h2>
            <p className="leading-relaxed">
              These Terms and Conditions are governed by the laws of Pakistan.
              Any disputes shall be subject to the exclusive jurisdiction of
              the courts of Pakistan.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">9. Contact Us</h2>
            <p className="leading-relaxed">
              For any questions regarding these Terms, please contact us at
              smartprepstation@gmail.com.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}