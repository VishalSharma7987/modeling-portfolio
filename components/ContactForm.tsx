"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm({ contactEmail }: { contactEmail: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const openMailto = () => {
    const subject = encodeURIComponent(`Booking inquiry from ${name || "your website"}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) {
        // Email sending isn't configured (or failed) — fall back to the visitor's own email app.
        openMailto();
        setStatus("idle");
        return;
      }
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      openMailto();
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <div className="rounded-md border border-neutral-200 bg-neutral-50 p-8 text-center">
        <p className="font-serif text-xl text-neutral-900">Message sent ✓</p>
        <p className="mt-2 text-sm text-neutral-600">Thanks for reaching out — you&apos;ll hear back soon.</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 text-xs tracking-widest text-neutral-600 uppercase underline hover:text-neutral-900"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="name" className="mb-2 block text-xs tracking-widest text-neutral-500 uppercase">
          Name
        </label>
        <input
          id="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border-0 border-b border-neutral-300 bg-transparent py-2 text-neutral-900 focus:border-neutral-900 focus:ring-0 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-xs tracking-widest text-neutral-500 uppercase">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border-0 border-b border-neutral-300 bg-transparent py-2 text-neutral-900 focus:border-neutral-900 focus:ring-0 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="message" className="mb-2 block text-xs tracking-widest text-neutral-500 uppercase">
          Message
        </label>
        <textarea
          id="message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full resize-none border-0 border-b border-neutral-300 bg-transparent py-2 text-neutral-900 focus:border-neutral-900 focus:ring-0 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full bg-neutral-900 py-4 text-xs tracking-[0.2em] text-white uppercase transition-colors hover:bg-neutral-700 disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </button>

      <p className="text-xs text-neutral-400">
        Your message is emailed straight to me. Prefer to write directly? Email{" "}
        <a href={`mailto:${contactEmail}`} className="underline">
          {contactEmail}
        </a>
        .
      </p>
    </form>
  );
}
