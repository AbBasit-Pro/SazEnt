"use client";

import React, { useState } from "react";
import { Mail, MapPin, MessageCircle, Send } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export default function ContactPage() {
  const { showToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSentSuccess(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Please check your fields", "error");
        return;
      }
      showToast("Message sent to info@sazenterprises.com! We will reply shortly.");
      setSentSuccess(true);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
          Get In Touch
        </span>
        <h1 className="font-display mt-2 text-4xl font-bold text-navy-900">
          Contact Saz Enterprises
        </h1>
        <p className="mt-2 text-sm text-navy-800/75">
          Questions about orders, wholesale inquiries, or international Bank Transfers?
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl border border-cream-200 bg-white p-7 shadow-xs">
            <h2 className="font-display text-xl font-bold text-navy-950">
              Direct Support
            </h2>
            <p className="mt-1 text-xs text-navy-700">
              Reach our team directly via email or WhatsApp.
            </p>
            <div className="mt-6 space-y-4 text-sm">
              <a
                href="mailto:info@sazenterprises.com"
                className="flex items-center gap-3 font-semibold text-navy-900 transition hover:text-gold-600"
              >
                <Mail className="h-5 w-5 text-gold-600" />
                <span>info@sazenterprises.com</span>
              </a>
              <a
                href="https://wa.me/923325148507"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 font-semibold text-emerald-700 hover:underline"
              >
                <MessageCircle className="h-5 w-5" />
                <span>WhatsApp: +92 332 5148507</span>
              </a>
              <div className="flex items-center gap-3 text-navy-700">
                <MapPin className="h-5 w-5 text-gold-600" />
                <span>Gujranwala, Punjab, Pakistan</span>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-cream-200 bg-white p-7 shadow-xs lg:col-span-7"
        >
          {sentSuccess && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              Your message has been delivered to{" "}
              <a href="mailto:info@sazenterprises.com" className="font-bold underline">
                info@sazenterprises.com
              </a>
              . Our support team will respond shortly!
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
                Subject *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy-900">
              Message *
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-semibold text-gold-300 transition hover:bg-navy-800 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>{sending ? "Sending..." : "Send Message"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
