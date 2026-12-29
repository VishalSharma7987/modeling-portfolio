"use client";

import { useState, type FormEvent } from "react";

export default function ContactForm({ contactEmail }: { contactEmail: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Booking inquiry from ${name || "your website"}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  };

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
        className="w-full bg-neutral-900 py-4 text-xs tracking-[0.2em] text-white uppercase transition-colors hover:bg-neutral-700 sm:w-auto sm:px-10"
      >
        Send message
      </button>

      <p className="text-xs text-neutral-400">
        This opens your email app with the message pre-filled. Prefer to write directly? Email{" "}
        <a href={`mailto:${contactEmail}`} className="underline">
          {contactEmail}
        </a>
        .
      </p>
    </form>
  );
}
