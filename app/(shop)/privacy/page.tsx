import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Privacy Policy | SmartPrep Station",
  description: "Read SmartPrep Station's privacy policy to understand how we collect, use, and protect your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-[#C9C6D6] mb-4">Privacy Policy</h1>
        <p className="text-[#9995AD] text-sm mb-10">
          Last updated: {new Date().toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" })}
        </p>

        <div className="prose prose-invert space-y-8 text-[#C9C6D6]">
          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">1. Information We Collect</h2>
            <p className="leading-relaxed">
              When you use SmartPrep Station, we collect information you provide directly,
              such as your name, email address, phone number, shipping address,
              and payment details necessary to process your orders. We also
              automatically collect certain data like your IP address, browser
              type, and browsing behavior on our site.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">2. How We Use Your Information</h2>
            <p className="leading-relaxed">
              We use your information to process orders, communicate with you
              about your purchases, send promotional emails (which you can opt
              out of anytime), improve our products and services, and prevent
              fraudulent activity.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">3. Sharing Your Information</h2>
            <p className="leading-relaxed">
              We do not sell your personal information to third parties. We may
              share your data with trusted service providers (such as payment
              processors and delivery partners) solely for the purpose of
              fulfilling your orders.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">4. Cookies</h2>
            <p className="leading-relaxed">
              We use cookies to enhance your browsing experience, remember your
              cart items, and analyze site traffic. You can disable cookies in
              your browser settings, though this may affect site functionality.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">5. Data Security</h2>
            <p className="leading-relaxed">
              We implement industry-standard security measures including
              encrypted passwords, secure payment processing, and restricted
              access to personal data to protect your information from
              unauthorized access.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">6. Your Rights</h2>
            <p className="leading-relaxed">
              You have the right to access, correct, or delete your personal
              information at any time. You can manage most of this directly
              from your account settings, or contact us at
              smartprepstation@gmail.com for assistance.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">7. Changes to This Policy</h2>
            <p className="leading-relaxed">
              We may update this privacy policy from time to time. Any changes
              will be posted on this page with an updated revision date.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[#C9C6D6] mb-3">8. Contact Us</h2>
            <p className="leading-relaxed">
              If you have any questions about this Privacy Policy, please
              contact us at smartprepstation@gmail.com.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}