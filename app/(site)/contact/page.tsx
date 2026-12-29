import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { InstagramIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { getContent } from "@/lib/content";
import { FadeIn, Stagger, StaggerItem } from "@/components/FadeIn";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return { title: `Contact — ${profile.name}` };
}

export default async function ContactPage() {
  const { profile } = await getContent();

  return (
    <div className="mx-auto max-w-6xl px-6 pt-36 pb-24 lg:px-10">
      <div className="grid gap-16 lg:grid-cols-2">
        <div>
          <FadeIn>
            <p className="mb-3 text-xs tracking-[0.3em] text-neutral-400 uppercase">Contact</p>
            <h1 className="font-serif text-4xl text-neutral-900 sm:text-5xl">Let&apos;s work together</h1>
            <p className="mt-5 max-w-md text-neutral-600">
              For bookings, castings, and collaborations, reach out directly or send a message using the
              form. {profile.agency}.
            </p>
          </FadeIn>

          <Stagger className="mt-12 space-y-6">
            <StaggerItem>
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-neutral-300 transition-colors">
                  <MailIcon className="h-5 w-5 text-neutral-700" />
                </span>
                <div>
                  <p className="text-xs tracking-widest text-neutral-400 uppercase">Email</p>
                  <a href={`mailto:${profile.email}`} className="text-neutral-900 hover:underline">
                    {profile.email}
                  </a>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-neutral-300">
                  <PhoneIcon className="h-5 w-5 text-neutral-700" />
                </span>
                <div>
                  <p className="text-xs tracking-widest text-neutral-400 uppercase">Phone</p>
                  <a
                    href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`}
                    className="text-neutral-900 hover:underline"
                  >
                    {profile.phone}
                  </a>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-neutral-300">
                  <WhatsAppIcon className="h-5 w-5 text-neutral-700" />
                </span>
                <div>
                  <p className="text-xs tracking-widest text-neutral-400 uppercase">WhatsApp</p>
                  <a
                    href={`https://wa.me/${profile.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-neutral-900 hover:underline"
                  >
                    Message on WhatsApp
                  </a>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-neutral-300">
                  <InstagramIcon className="h-5 w-5 text-neutral-700" />
                </span>
                <div>
                  <p className="text-xs tracking-widest text-neutral-400 uppercase">Instagram</p>
                  <a
                    href={profile.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-neutral-900 hover:underline"
                  >
                    {profile.instagramHandle}
                  </a>
                </div>
              </div>
            </StaggerItem>
          </Stagger>
        </div>

        <FadeIn delay={0.1}>
          <ContactForm contactEmail={profile.email} />
        </FadeIn>
      </div>
    </div>
  );
}
