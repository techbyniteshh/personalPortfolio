import React, { useState, useEffect } from 'react';
import {
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Lock,
  ShieldCheck,
  Server,
  FileText,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext.tsx';
import { validateContactForm } from '../utils/portfolio-logic.ts';
import { ResumeModal } from '../components/ResumeModal.tsx';
import { TextReveal } from '../components/TextReveal.tsx';
import type { ContactFormData, ContactApiResponse } from '../types/portfolio.ts';

export const ContactSection: React.FC = () => {
  const { data } = usePortfolio();
  const PORTFOLIO_CONFIG = { profile: data.profile, donation: data.donation, contact: data.contact };
  const [formData, setFormData] = useState<ContactFormData>({
    fullName: '',
    email: '',
    subject: '',
    category: 'Collaboration',
    message: '',
    preferredContact: 'Email',
    consent: false,
    websiteHoneypot: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<ContactApiResponse | null>(null);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState<{
    emailServiceConfigured: boolean;
    provider: string;
    ownerEmailConfigured: boolean;
  } | null>(null);

  // Check backend service status on mount
  useEffect(() => {
    fetch('/api/contact/status')
      .then((res) => res.json())
      .then((data) => setBackendStatus(data))
      .catch((err) => console.log('Backend status check:', err));
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateContactForm(formData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data: ContactApiResponse = await response.json();

      if (response.ok && data.success) {
        setSubmitResult(data);
        setFormData({
          fullName: '',
          email: '',
          subject: '',
          category: 'Collaboration',
          message: '',
          preferredContact: 'Email',
          consent: false,
          websiteHoneypot: '',
        });
      } else {
        setSubmitResult(data);
        if (data.details) {
          setFormErrors(data.details);
        }
      }
    } catch (err: any) {
      setSubmitResult({
        success: false,
        message: 'Could not connect to the backend server. Please check your internet connection or email directly.',
        error: 'NETWORK_ERROR',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitResult(null);
    setFormErrors({});
  };

  return (
    <section id="contact" className="py-28 bg-[#07090D] text-[#F5F7FA] border-t border-white/[0.08] relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#FF8A24]/[0.05] rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header without chapter badge */}
        <div data-reveal className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#FF8A24] mb-3 tracking-widest uppercase">
            <Mail className="w-3.5 h-3.5" />
            <span>TRANSMISSION // DIRECT INBOX</span>
          </div>
          <TextReveal
            as="h2"
            variant="mask"
            text="Have a Project in Mind? Let's Build It."
            highlight="Let's Build It."
            className="font-display text-display-2 text-white font-bold leading-tight"
          />
          <p className="font-body mt-4 text-sm sm:text-base text-[#A3ADBA] leading-relaxed">
            {PORTFOLIO_CONFIG.contact.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 max-w-5xl mx-auto items-start">
          
          {/* Left Side: Contact Information & Resume Block (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl p-6 sm:p-8 bg-[#0D1118] border border-white/[0.08] shadow-xl">
              <h3 className="font-display font-bold text-xl text-white mb-4">
                Let's Build Something Meaningful
              </h3>
              <p className="font-body text-xs sm:text-sm text-[#A3ADBA] leading-relaxed mb-6">
                Whether you're looking for an enthusiastic student developer, collaborating on open-source software, or discussing hardware IoT prototypes, I respond promptly.
              </p>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#121923] border border-white/[0.08] flex items-center justify-center text-[#FF8A24] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 block">DIRECT INBOX</span>
                    <a
                      href={`mailto:${PORTFOLIO_CONFIG.contact.ownerEmail}`}
                      className="font-mono font-medium text-white hover:text-[#FF8A24] transition-colors"
                    >
                      {PORTFOLIO_CONFIG.contact.ownerEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#121923] border border-white/[0.08] flex items-center justify-center text-[#FF8A24] shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 block">RESPONSE PROTOCOL</span>
                    <span className="font-mono text-slate-200">Within 24–48 Business Hours</span>
                  </div>
                </div>
              </div>

              {/* Resume CTA Block */}
              <div className="mt-6 pt-5 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsResumeOpen(true)}
                  className="w-full py-3 px-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white hover:border-[#FF8A24]/40 hover:text-[#FF8A24] transition-all flex items-center justify-between font-mono text-xs"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#FF8A24]" />
                    <span>INSPECT OFFICIAL RESUME</span>
                  </span>
                  <span className="text-[10px] text-[#FF8A24]">VIEW PDF &rarr;</span>
                </button>
              </div>

              {/* Backend Service Status Badge */}
              {backendStatus && (
                <div className="mt-4 pt-4 border-t border-white/[0.08] flex items-center justify-between text-[11px] font-mono text-[#A3ADBA]">
                  <div className="flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-emerald-400" />
                    <span>API: {backendStatus.provider}</span>
                  </div>
                  <span className="font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[10px]">
                    ONLINE
                  </span>
                </div>
              )}
            </div>

            {/* Email Flow Transparency Note */}
            <div className="rounded-xl p-4 bg-[#040609] border border-white/[0.06] text-xs font-mono text-[#A3ADBA] space-y-2">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#FF8A24]" />
                <span>WHAT HAPPENS ON SUBMISSION?</span>
              </span>
              <p className="font-body text-xs text-slate-400 leading-relaxed">
                1. Your inquiry is validated and sanitized on the API gateway.<br />
                2. A secure notification is dispatched to Nitesh.<br />
                3. You receive an automatic confirmation receipt at your email address.
              </p>
            </div>
          </div>

          {/* Right Side: Working Hairline-Underlined Contact Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl p-6 sm:p-8 bg-[#0D1118] border border-white/[0.08] shadow-xl">
              {submitResult && submitResult.success ? (
                /* Success State */
                <div className="text-center py-8 animate-in fade-in duration-300">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto mb-4">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white mb-2">
                    Message Dispatched!
                  </h3>
                  <p className="font-body text-xs sm:text-sm text-[#A3ADBA] leading-relaxed max-w-md mx-auto mb-6">
                    {submitResult.message}
                  </p>

                  <div className="p-4 rounded-xl bg-[#040609] border border-white/[0.06] max-w-md mx-auto text-left text-xs font-mono space-y-2 mb-6">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Owner Alert:</span>
                      <span className="text-emerald-400 font-medium">Dispatched</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Visitor Receipt:</span>
                      <span className="text-emerald-400 font-medium">Sent to your inbox</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="border border-[#FF8A24] text-[#FF8A24] hover:bg-[#FF8A24]/10 px-5 py-2.5 rounded-lg text-xs font-mono font-medium transition-all"
                  >
                    SEND ANOTHER MESSAGE
                  </button>
                </div>
              ) : (
                /* Interactive Hairline-Underlined Form */
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  {/* Honeypot Spam Protection Field */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="websiteHoneypot">Leave this blank</label>
                    <input
                      type="text"
                      id="websiteHoneypot"
                      name="websiteHoneypot"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.websiteHoneypot}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Submission Error Banner */}
                  {submitResult && !submitResult.success && (
                    <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-semibold">Delivery Warning</strong>
                        <span>{submitResult.message}</span>
                        <div className="mt-2">
                          <a
                            href={`mailto:${PORTFOLIO_CONFIG.contact.ownerEmail}?subject=Direct Inquiry via Portfolio&body=${encodeURIComponent(
                              formData.message
                            )}`}
                            className="underline font-mono text-[#FF8A24]"
                          >
                            Click here to email directly via your mail client &rarr;
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Name and Email with Hairline Underlines */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="fullName" className="block text-xs font-mono text-slate-300 mb-1">
                        FULL NAME <span className="text-[#FF8A24]">*</span>
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        required
                        placeholder="e.g. Maya Sharma"
                        value={formData.fullName}
                        onChange={handleChange}
                        className={`w-full bg-transparent border-0 border-b ${
                          formErrors.fullName ? 'border-red-500' : 'border-white/20'
                        } focus:border-[#FF8A24] focus:ring-0 px-1 py-2 text-sm text-white placeholder-slate-600 transition-colors outline-none`}
                      />
                      {formErrors.fullName && (
                        <p className="mt-1 text-[11px] font-mono text-red-400">{formErrors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-xs font-mono text-slate-300 mb-1">
                        EMAIL ADDRESS <span className="text-[#FF8A24]">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        placeholder="e.g. maya@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full bg-transparent border-0 border-b ${
                          formErrors.email ? 'border-red-500' : 'border-white/20'
                        } focus:border-[#FF8A24] focus:ring-0 px-1 py-2 text-sm text-white placeholder-slate-600 transition-colors outline-none`}
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-[11px] font-mono text-red-400">{formErrors.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Category and Subject */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="category" className="block text-xs font-mono text-slate-300 mb-1">
                        INQUIRY CATEGORY <span className="text-[#FF8A24]">*</span>
                      </label>
                      <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full bg-transparent border-0 border-b border-white/20 focus:border-[#FF8A24] focus:ring-0 px-1 py-2 text-sm text-white transition-colors outline-none cursor-pointer"
                      >
                        {PORTFOLIO_CONFIG.contact.categories.map((cat) => (
                          <option key={cat} value={cat} className="bg-[#0D1118] text-white">
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-xs font-mono text-slate-300 mb-1">
                        SUBJECT LINE <span className="text-[#FF8A24]">*</span>
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        required
                        placeholder="e.g. Collaboration on Embedded IoT System"
                        value={formData.subject}
                        onChange={handleChange}
                        className={`w-full bg-transparent border-0 border-b ${
                          formErrors.subject ? 'border-red-500' : 'border-white/20'
                        } focus:border-[#FF8A24] focus:ring-0 px-1 py-2 text-sm text-white placeholder-slate-600 transition-colors outline-none`}
                      />
                      {formErrors.subject && (
                        <p className="mt-1 text-[11px] font-mono text-red-400">{formErrors.subject}</p>
                      )}
                    </div>
                  </div>

                  {/* Message Field with Hairline Underline */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label htmlFor="message" className="block text-xs font-mono text-slate-300">
                        MESSAGE DETAILS <span className="text-[#FF8A24]">*</span>
                      </label>
                      <span className="text-[11px] font-mono text-slate-500">
                        {formData.message.length}/2000
                      </span>
                    </div>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={4}
                      placeholder="Share your project vision, timeline, questions or hardware specs..."
                      value={formData.message}
                      onChange={handleChange}
                      className={`w-full bg-transparent border-0 border-b ${
                        formErrors.message ? 'border-red-500' : 'border-white/20'
                      } focus:border-[#FF8A24] focus:ring-0 px-1 py-2 text-sm text-white placeholder-slate-600 transition-colors outline-none resize-y`}
                    />
                    {formErrors.message && (
                      <p className="mt-1 text-[11px] font-mono text-red-400">{formErrors.message}</p>
                    )}
                  </div>

                  {/* Consent Checkbox */}
                  <div className="flex items-start gap-2.5 pt-2">
                    <input
                      type="checkbox"
                      id="consent"
                      name="consent"
                      checked={formData.consent}
                      onChange={handleChange}
                      className="mt-1 rounded bg-[#040609] border-white/20 text-[#FF8A24] focus:ring-[#FF8A24]"
                    />
                    <label htmlFor="consent" className="text-xs text-slate-400 leading-snug">
                      I understand this message will be transmitted directly to Nitesh Chaurasiya and a receipt confirmation will be sent to my email.
                    </label>
                  </div>
                  {formErrors.consent && (
                    <p className="text-[11px] font-mono text-red-400">{formErrors.consent}</p>
                  )}

                  {/* Outlined Accent-Colored Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 border border-[#FF8A24] text-[#FF8A24] hover:bg-[#FF8A24]/10 bg-transparent rounded-xl font-mono text-xs font-semibold tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_0_14px_rgba(255,138,36,0.15)] disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>DISPATCHING TELEMETRY PACKET...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>DISPATCH TRANSMISSION</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Official Resume Modal */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
      />
    </section>
  );
};
