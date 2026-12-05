"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { FaWhatsapp, FaInstagram } from "react-icons/fa";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        setIsSuccess(true);
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setError(data.error || "Something went wrong.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="bg-[#161A35]">
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-[#C9C6D6] mb-2 tracking-[-0.02em]">
            Get in Touch
          </h1>
          <p className="text-[#C9C6D6] text-sm md:text-base">
            Have a question about study packs, delivery, or bulk school orders? Send us a message.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Contact Info */}
          <div className="space-y-4">
            <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-5 flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#C8FF1F] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <h3 className="text-[#C9C6D6] font-semibold text-sm">Email Us</h3>
                <p className="text-[#C9C6D6] text-sm mt-1">smartprepstation@gmail.com</p>
              </div>
            </div>

            <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-5 flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-[#C8FF1F] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <h3 className="text-[#C9C6D6] font-semibold text-sm">Call or WhatsApp</h3>
                <p className="text-[#C9C6D6] text-sm mt-1 tabular-nums">+92 334 3520477</p>
              </div>
            </div>

            <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-5 flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#C8FF1F] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <h3 className="text-[#C9C6D6] font-semibold text-sm">Location</h3>
                <p className="text-[#C9C6D6] text-sm mt-1">
                  I. I. Chundrigar Road, Karachi, Pakistan
                </p>
              </div>
            </div>

            <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-5">
              <h3 className="text-[#C9C6D6] font-semibold text-sm mb-3">Follow Us</h3>
              <div className="flex gap-3">
                <a
                  href="https://api.whatsapp.com/send/?phone=923343520477&text=Hi%21+I+have+a+question+about+a+product%2Fitem+in+your+store.+Can+you+help+me%3F&type=phone_number&app_absent=0"
                  aria-label="WhatsApp"
                  className="w-9 h-9 bg-[#101329] rounded-lg flex items-center justify-center text-[#C9C6D6] hover:text-[#C8FF1F] transition-colors"
                >
                  <FaWhatsapp size={16} />
                </a>
                <a
                  href="https://www.instagram.com/smartprep_station?stkn=dXZpamQzbXJ2c3Rj"
                  aria-label="Instagram"
                  className="w-9 h-9 bg-[#101329] rounded-lg flex items-center justify-center text-[#C9C6D6] hover:text-[#C8FF1F] transition-colors"
                >
                  <FaInstagram size={16} />
                </a>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-2 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-6 md:p-8">
            {isSuccess ? (
              <div className="text-center py-12">
                <CheckCircle2 className="w-12 h-12 text-[#C8FF1F] mx-auto mb-4" strokeWidth={1.5} />
                <h3 className="text-xl font-bold text-[#C9C6D6] mb-2">
                  Message Sent
                </h3>
                <p className="text-[#C9C6D6] text-sm">
                  Thank you for reaching out. We will reply within 24 hours.
                </p>
                <button
                  onClick={() => setIsSuccess(false)}
                  className="mt-6 text-[#C8FF1F] hover:text-[#B4EA10] text-sm font-medium"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm text-[#C9C6D6] mb-1.5">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Full name"
                      required
                      className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm text-[#C9C6D6] mb-1.5">
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@example.com"
                      required
                      className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm text-[#C9C6D6] mb-1.5">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Order inquiry, syllabus question, etc."
                    required
                    className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm text-[#C9C6D6] mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={5}
                    placeholder="Write your message..."
                    required
                    className="w-full bg-[#161A35] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm resize-none"
                  />
                </div>

                {error && <p className="text-red-400 text-sm">{error}</p>}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-semibold py-3 rounded-lg transition-colors active:scale-[0.97]"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Send Message"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}