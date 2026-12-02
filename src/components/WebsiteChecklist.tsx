"use client";

import { useState } from "react";

interface Item {
  title: string;
  detail: string;
}
interface Section {
  id: string;
  title: string;
  intro: string;
  items: Item[];
}

const SECTIONS: Section[] = [
  {
    id: "speed",
    title: "1. Speed and mobile",
    intro:
      "Most diners look you up on a phone, often on mobile data. A slow page costs you the order before they see your menu.",
    items: [
      {
        title: "Your homepage loads in under three seconds on a phone",
        detail:
          "Test it free at pagespeed.web.dev. Aim for a Largest Contentful Paint under 2.5 seconds.",
      },
      {
        title: "Photos are compressed and sized for the screen",
        detail:
          "One huge hero photo is the most common reason restaurant sites are slow. Use JPEG or WebP at a sensible size and lazy-load images below the fold.",
      },
      {
        title: "The page doesn't jump around while it loads",
        detail:
          "Set width and height on images and avoid banners that pop in late. Aim for a layout shift score under 0.1.",
      },
      {
        title: "Your menu is real text, not just a PDF or a photo of a menu",
        detail:
          "Text menus load faster, are readable on small screens, and can be read by Google. Offer a PDF as an extra, not the only option.",
      },
    ],
  },
  {
    id: "conversion",
    title: "2. Turning visitors into guests",
    intro:
      "A visitor should be able to do the thing they came for (order, call, or book) in one tap.",
    items: [
      {
        title: "“Order online” is visible without scrolling on mobile",
        detail:
          "Put it in the header and the first screen of the homepage, in a color that stands out.",
      },
      {
        title: "Your phone number is a tap-to-call link",
        detail:
          "Use a tel: link near the top of the page so mobile visitors can call in one tap.",
      },
      {
        title: "The menu is one tap from the homepage",
        detail:
          "Don't make people hunt through navigation. A clear “Menu” button beats a hidden menu page.",
      },
      {
        title: "Address, hours and a map link are on the homepage",
        detail:
          "If you take reservations, link to your booking page (OpenTable, Resy, Tock, or your own) right next to them.",
      },
    ],
  },
  {
    id: "ordering",
    title: "3. Online ordering",
    intro:
      "Owning the ordering relationship means better margins and a customer list you can reach.",
    items: [
      {
        title: "You offer direct online ordering on or from your own site",
        detail:
          "Use a provider that lets guests order from your website or a page you control, not only from a marketplace listing.",
      },
      {
        title: "Your ordering button doesn't send guests only to delivery apps",
        detail:
          "Marketplaces can be one option, but your primary “Order” button should go to your own checkout when you have one.",
      },
      {
        title: "Ordering takes few taps on a phone",
        detail:
          "Offer guest checkout, saved details and clear pickup times. Place a test order yourself on your own phone.",
      },
      {
        title: "Prices, hours and availability match everywhere",
        detail:
          "Your site, ordering page, Google profile and delivery apps should agree. Mismatches cause cancellations and bad reviews.",
      },
    ],
  },
  {
    id: "local",
    title: "4. Google Business Profile and local SEO",
    intro:
      "For most restaurants, your Google profile is the real homepage. It's what people see in Maps and the local results.",
    items: [
      {
        title: "Your Google Business Profile is claimed and verified",
        detail:
          "If you haven't claimed it, someone else can suggest edits. Search your restaurant name and look for “Claim this business.”",
      },
      {
        title: "Your primary category is specific",
        detail:
          "“Italian restaurant” or “Mexican restaurant” beats a generic “Restaurant.” Add secondary categories that truly apply.",
      },
      {
        title: "Name, address and phone are identical everywhere",
        detail:
          "Match your website, Google, Yelp, Apple Maps and other listings exactly. Inconsistencies confuse search engines and customers.",
      },
      {
        title: "Hours are accurate, including holidays",
        detail:
          "Set special hours for holidays and closures. Wrong hours are one of the fastest ways to lose a guest's trust.",
      },
      {
        title: "Your profile has plenty of recent, real photos",
        detail:
          "Food, interior, exterior and team. Add new ones regularly; guests also upload photos, so make sure the best ones represent you.",
      },
      {
        title: "Your profile links to your website, menu and ordering page",
        detail:
          "Fill in the website, menu and order/reservation links so guests can act without leaving Google.",
      },
      {
        title: "Your site has Restaurant structured data",
        detail:
          "Add schema.org Restaurant markup (address, hours, cuisine, menu link, reservations). Test it with Google's Rich Results Test.",
      },
    ],
  },
  {
    id: "reputation",
    title: "5. Reviews and reputation",
    intro:
      "Rating and review volume are visible in the first search result. They decide who gets the click.",
    items: [
      {
        title: "Your Google rating is around 4.3 or higher",
        detail:
          "If it isn't, find the repeated complaints in your recent reviews and fix the operational cause first.",
      },
      {
        title: "You have a simple way to ask happy guests for reviews",
        detail:
          "A QR code on receipts or table tents, or a follow-up text after pickup. Never offer rewards for reviews; Google's policies prohibit it.",
      },
      {
        title: "You reply to reviews, good and bad",
        detail:
          "A short, calm, specific reply within a few days shows future guests how you treat people.",
      },
      {
        title: "New reviews arrive every month",
        detail:
          "Recent reviews matter more than old ones. A steady trickle looks healthier than a burst followed by silence.",
      },
    ],
  },
  {
    id: "retention",
    title: "6. Bringing guests back",
    intro:
      "Acquiring a guest is expensive. A list you own makes the second and third visit cheap.",
    items: [
      {
        title: "There's an email or SMS signup on your site",
        detail:
          "Put it somewhere visible, not buried in the footer, and keep the form to one or two fields.",
      },
      {
        title: "You give people a reason to join",
        detail:
          "A first-order offer, birthday treat, early access to specials or events. “Subscribe to our newsletter” alone rarely works.",
      },
      {
        title: "You have a loyalty or rewards option",
        detail:
          "It can be simple, like a punch card or points tied to online orders. The goal is a reason to choose you again.",
      },
      {
        title: "You collect contact details at checkout, with clear consent",
        detail:
          "Ask permission, honor opt-outs, and follow the rules that apply to email and text marketing where you operate.",
      },
    ],
  },
  {
    id: "brand",
    title: "7. Brand and content",
    intro:
      "Your site has seconds to make the food look worth the trip.",
    items: [
      {
        title: "You use real photos of your food and space",
        detail:
          "Generic stock images hurt trust. Aim for at least eight strong, recent photos across the homepage.",
      },
      {
        title: "Your page title and meta description name your cuisine and city",
        detail:
          "For example, “Casa Maria | Cuban Restaurant in Miami, FL.” This is what appears in search results.",
      },
      {
        title: "A social preview image is set",
        detail:
          "Set an og:image so links shared on Facebook, iMessage and WhatsApp show a great photo, and link to your Instagram and Facebook.",
      },
      {
        title: "You tell your story and cover the extras",
        detail:
          "A short about section, dietary information, and pages for catering and private events that people actually search for.",
      },
    ],
  },
];

const TOTAL = SECTIONS.reduce((n, s) => n + s.items.length, 0);

/** Interactive restaurant website checklist (progress kept in the page only). */
export function WebsiteChecklist() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const count = Object.values(done).filter(Boolean).length;
  const pct = Math.round((count / TOTAL) * 100);

  return (
    <div>
      <div
        className="sticky top-0 z-10 -mx-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border"
        role="status"
        aria-live="polite"
      >
        <p className="text-sm font-semibold text-ink">
          {count} of {TOTAL} checked
          <span className="font-normal text-ink-muted"> · {pct}%</span>
        </p>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
          aria-hidden
        >
          <div
            className="h-full rounded-full bg-brand-500 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {SECTIONS.map((section) => (
        <section key={section.id} id={section.id} className="mt-8">
          <h2 className="!mt-0 text-xl font-bold text-ink">{section.title}</h2>
          <p className="mt-1 text-ink-soft">{section.intro}</p>
          <ul className="mt-4 !list-none space-y-3 !pl-0">
            {section.items.map((item, i) => {
              const key = `${section.id}-${i}`;
              return (
                <li key={key}>
                  <label className="flex cursor-pointer gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-300">
                    <input
                      type="checkbox"
                      className="mt-1 h-5 w-5 flex-none rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      checked={Boolean(done[key])}
                      onChange={(e) =>
                        setDone((d) => ({ ...d, [key]: e.target.checked }))
                      }
                    />
                    <span>
                      <span className="block font-semibold text-ink">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-sm text-ink-soft">
                        {item.detail}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
