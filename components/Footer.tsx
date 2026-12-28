import Link from "next/link";
import { InstagramIcon, MailIcon } from "./icons";

interface FooterProps {
  name: string;
  location: string;
  email: string;
  instagramUrl: string;
}

export default function Footer({ name, location, email, instagramUrl }: FooterProps) {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div>
          <p className="font-serif text-lg tracking-[0.15em] text-neutral-900 uppercase">{name}</p>
          <p className="mt-1 text-sm text-neutral-500">{location}</p>
        </div>

        <ul className="flex gap-8 text-sm tracking-wide text-neutral-600 uppercase">
          <li>
            <Link href="/portfolio" className="hover:text-neutral-900">
              Portfolio
            </Link>
          </li>
          <li>
            <Link href="/about" className="hover:text-neutral-900">
              About
            </Link>
          </li>
          <li>
            <Link href="/contact" className="hover:text-neutral-900">
              Contact
            </Link>
          </li>
        </ul>

        <div className="flex items-center gap-5 text-neutral-600">
          <a href={`mailto:${email}`} aria-label="Email" className="transition-colors hover:text-neutral-900">
            <MailIcon className="h-5 w-5" />
          </a>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="transition-colors hover:text-neutral-900"
          >
            <InstagramIcon className="h-5 w-5" />
          </a>
        </div>
      </div>

      <div className="border-t border-neutral-100 px-6 py-5 text-center text-xs tracking-wide text-neutral-400 lg:px-10">
        &copy; {new Date().getFullYear()} {name}. All rights reserved.
      </div>
    </footer>
  );
}
