import type { Metadata } from "next";
import Link from "next/link";

import { CommissionCalculator } from "@/components/CommissionCalculator";
import { ContentPage } from "@/components/ContentPage";
import { GUIDES, pageMetadata } from "@/lib/seo";

const page = GUIDES.find((g) => g.path === "/direct-ordering-vs-delivery-apps")!;

export const metadata: Metadata = pageMetadata(page);

export default function DirectOrderingPage() {
  return (
    <ContentPage
      page={page}
      heading="Direct Online Ordering vs. Delivery Apps: What the Commissions Really Cost"
      lead="Delivery apps bring orders, and take a cut of every one. Use the calculator to see what that cut adds up to over a year, and what moving even a fraction of your regulars to direct ordering could keep in your pocket."
    >
      <CommissionCalculator />

      <h2>How the math works</h2>
      <p>
        The commission you pay is simply your monthly app sales multiplied by
        your commission rate. Delivery-app plans commonly charge somewhere in the
        range of 15% to 30% of the order, and other fees can sit on top, so
        check your own agreement and monthly statements for your real number.
      </p>
      <p>
        Direct orders aren&rsquo;t free: you still pay card processing and, in
        most cases, a fee or monthly cost to your ordering provider. The
        calculator subtracts that cost from the commission you would have paid,
        so the savings figure is the difference on the orders you move.
      </p>

      <h2>Delivery apps vs. direct ordering</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-ink">
              <th className="py-2 pr-4 font-semibold">&nbsp;</th>
              <th className="py-2 pr-4 font-semibold">Delivery apps</th>
              <th className="py-2 font-semibold">Direct ordering</th>
            </tr>
          </thead>
          <tbody className="align-top">
            <tr className="border-b border-slate-200">
              <th className="py-2 pr-4 font-medium text-ink">Cost per order</th>
              <td className="py-2 pr-4">Commission, plus other fees</td>
              <td className="py-2">Payment processing, plus any software fee</td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="py-2 pr-4 font-medium text-ink">New customers</th>
              <td className="py-2 pr-4">Strong discovery inside the app</td>
              <td className="py-2">Comes from your own search, social and word of mouth</td>
            </tr>
            <tr className="border-b border-slate-200">
              <th className="py-2 pr-4 font-medium text-ink">Customer data</th>
              <td className="py-2 pr-4">Mostly stays with the platform</td>
              <td className="py-2">Yours to use (with consent) for email and SMS</td>
            </tr>
            <tr>
              <th className="py-2 pr-4 font-medium text-ink">Control</th>
              <td className="py-2 pr-4">Platform sets rankings, promos and rules</td>
              <td className="py-2">You set menu, prices, offers and the experience</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Which orders to move to direct</h2>
      <p>
        You don&rsquo;t need to leave the apps. They are good at finding new
        customers. The opportunity is your <strong>regulars</strong>: people who
        already know you and order again and again. Every repeat order you
        move to your own channel keeps the commission.
      </p>
      <ul>
        <li>
          Put a direct-order link and QR code on packaging, receipts and menus
          going out with app orders.
        </li>
        <li>
          Make &ldquo;Order online&rdquo; the first thing visitors see on your
          website and Google Business Profile.
        </li>
        <li>
          Offer something the apps can&rsquo;t match: a loyalty reward, a
          direct-only special, or a small perk for ordering from you.
        </li>
        <li>
          Collect email or SMS (with consent) so you can invite past guests to
          order direct.
        </li>
      </ul>
      <p>
        Not sure if your site is ready? Run the{" "}
        <Link href="/#score">free Restaurant Score</Link>: the online ordering
        and conversion areas show whether guests can order from you directly.
        For more ways to grow revenue, see{" "}
        <Link href="/increase-restaurant-sales">
          how to increase restaurant sales
        </Link>
        .
      </p>
    </ContentPage>
  );
}
