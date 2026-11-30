import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import type { StoreSettings } from '../types';
import { SmartImage } from './SmartImage';

interface InfoAndPolicyViewsProps {
  page: 'about' | 'contact' | 'privacy' | 'returns' | 'shipping';
  settings: StoreSettings;
}

export function InfoAndPolicyViews({ page, settings }: InfoAndPolicyViewsProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [statusMsg, setStatusMsg] = useState('');

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('idle');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('err');
        setStatusMsg(data.error || 'Could not send enquiry.');
      } else {
        setStatus('ok');
        setStatusMsg('Your message has been received. Our concierge team will respond within 24 hours.');
        setName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setStatus('err');
      setStatusMsg('Connection error. Please try again.');
    }
  };

  if (page === 'about') {
    return (
      <div className="mx-auto max-w-[1160px] px-4 sm:px-8 py-14 space-y-12">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8E6B1E]">
              Our Heritage &amp; Craft
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141414] leading-tight">
              About {settings.brandName}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#4E473E]">
              Founded with the belief that everyday luxury should be expressive, skin-safe, and enduring, {settings.brandName} bridges traditional Indian goldsmith artistry with modern architectural minimalism.
            </p>
            <p className="text-[15px] leading-relaxed text-[#4E473E]">
              From heirloom Kundan bridal suites and delicate mangalsutras for women to 5x 18K gold-plated Cuban chains and hand-carved royal kadas for men, every creation undergoes 6-stage quality inspection and anti-tarnish sealing.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] overflow-hidden border border-[#E5DEC9] bg-[#F3EDE2]">
            <SmartImage
              src="/src/assets/images/hero_jewellery_banner_1795763222587.jpg"
              alt="Aurelia Atelier handcrafted imitation jewellery"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 border-t border-[#E5DEC9] pt-10">
          <div className="bg-white border border-[#E5DEC9] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#141414]">22K &amp; 18K Micro-Plating</h2>
            <p className="mt-2 text-sm text-[#5A5247] leading-relaxed">
              Multi-micron electroplating sealed with protective e-coating so lustre endures through celebrations and daily wear.
            </p>
          </div>
          <div className="bg-white border border-[#E5DEC9] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#141414]">Hypoallergenic Comfort</h2>
            <p className="mt-2 text-sm text-[#5A5247] leading-relaxed">
              Crafted over lead-free, nickel-free brass and 316L surgical steel for irritation-free wear across all skin types.
            </p>
          </div>
          <div className="bg-white border border-[#E5DEC9] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#141414]">Designed for All</h2>
            <p className="mt-2 text-sm text-[#5A5247] leading-relaxed">
              Thoughtfully curated collections spanning women’s bridal heritage, modern Western staples, men’s chains, and couple sets.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'contact') {
    return (
      <div className="mx-auto max-w-[1160px] px-4 sm:px-8 py-14">
        <div className="border-b border-[#E5DEC9] pb-6 mb-10">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8E6B1E]">
            Concierge Support
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#141414]">Contact Us</h1>
          <p className="mt-2 text-sm text-[#5A5247]">
            Have a bridal styling question, bulk gifting request, or order enquiry? Reach our atelier team directly.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 bg-[#0E0E0E] text-[#FAF8F5] p-8 space-y-6">
            <h2 className="font-display text-2xl font-semibold">Atelier Flagship</h2>
            <div className="space-y-4 text-sm text-[#D8D0C2]">
              <p className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#C59B38] shrink-0 mt-1" />
                <span>24 Kala Ghoda Heritage Arcade, Fort, Mumbai 400001</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#C59B38] shrink-0" />
                <span>{settings.supportPhone}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#C59B38] shrink-0" />
                <span>{settings.supportEmail}</span>
              </p>
            </div>
            <div className="pt-6 border-t border-[#2B2720] text-xs text-[#A59C8E]">
              Atelier Hours: Monday – Saturday, 10:30 AM to 7:30 PM IST
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="lg:col-span-7 bg-white border border-[#E5DEC9] p-8 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#141414]">Send an Enquiry</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Mobile Number"
                className="border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
              />
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject (e.g., Bridal Styling)"
                className="border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
              />
            </div>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how we can assist you..."
              className="w-full border border-[#D4CBB8] px-3.5 py-2.5 text-sm focus:border-[#C59B38] focus:outline-none"
            />
            <button
              type="submit"
              className="bg-[#0E0E0E] px-7 py-3 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C59B38] hover:text-[#0E0E0E] transition-colors"
            >
              Send Message
            </button>
            {status !== 'idle' && (
              <p className={`text-xs flex items-center gap-1.5 ${status === 'ok' ? 'text-[#2B593F]' : 'text-red-700'}`}>
                {status === 'ok' && <CheckCircle2 className="h-4 w-4" />}
                {statusMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    );
  }

  const policies = {
    privacy: {
      title: 'Privacy Policy',
      updated: 'November 2026',
      sections: [
        {
          heading: '1. Information We Collect',
          body: `When you browse or place an order with ${settings.brandName}, we collect only the details necessary to fulfill your purchase and deliver customer support: your name, email address, phone number, and delivery address.`,
        },
        {
          heading: '2. Payment & Account Security',
          body: 'Account passwords are protected using salted cryptographic scrypt hashing. Card and UPI details are processed securely during checkout and are never stored in plaintext on our servers.',
        },
        {
          heading: '3. Data Usage & Confidentiality',
          body: 'We never sell or rent customer information to third parties. Order tracking details are shared solely with our verified courier partners to ensure timely doorstep delivery.',
        },
      ],
    },
    returns: {
      title: 'Return & Refund Policy',
      updated: 'November 2026',
      sections: [
        {
          heading: '1. 7-Day Easy Returns & Exchanges',
          body: 'We offer a 7-day return or size-exchange window from the date of delivery for unused jewellery returned in its original box with intact tamper tags.',
        },
        {
          heading: '2. Damaged or Incorrect Items',
          body: 'In the rare event a piece arrives damaged in transit, share a brief unboxing photo within 48 hours via WhatsApp or Contact Us for an immediate complimentary replacement.',
        },
        {
          heading: '3. Refund Timelines',
          body: 'Prepaid refunds (UPI, Card, NetBanking) are processed back to the original payment source within 3–5 business days after quality inspection. COD orders are refunded via UPI or bank transfer.',
        },
      ],
    },
    shipping: {
      title: 'Shipping Policy',
      updated: 'November 2026',
      sections: [
        {
          heading: '1. Complimentary & Standard Shipping',
          body: `Orders above ₹${settings.freeShippingThreshold.toLocaleString('en-IN')} qualify for complimentary insured shipping across India. Orders below this threshold carry a flat shipping charge of ₹${settings.standardShippingFee}.`,
        },
        {
          heading: '2. Dispatch & Delivery Timelines',
          body: 'In-stock pieces are dispatched within 24–48 business hours. Metro cities receive delivery within 2–4 business days; other pin codes within 4–7 business days.',
        },
        {
          heading: '3. Live Order Tracking',
          body: 'Every shipment is assigned a tracking ID accessible anytime on our Track Order page.',
        },
      ],
    },
  }[page];

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-8 py-14">
      <div className="border-b border-[#E5DEC9] pb-6 mb-8">
        <p className="text-xs text-[#6B6459]">Last Updated: {policies.updated}</p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-[#141414]">{policies.title}</h1>
      </div>
      <div className="space-y-8 bg-white border border-[#E5DEC9] p-8">
        {policies.sections.map((sec) => (
          <div key={sec.heading}>
            <h2 className="font-display text-2xl font-semibold text-[#141414]">{sec.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E473E]">{sec.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
