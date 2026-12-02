import { GA_MEASUREMENT_ID } from "@/lib/analytics";

/**
 * EEA, UK and Switzerland: analytics storage (cookies) stays off by default
 * until/unless consent is given. Everywhere else it is on. Advertising
 * features are never enabled.
 */
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES",
  "SE", "IS", "LI", "NO", "GB", "CH",
];

const INIT = `
(function(){
if(/^\\/admin(\\/|$)/.test(location.pathname))return;
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
window.gtag=gtag;
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',region:${JSON.stringify(CONSENT_REGIONS)}});
gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('js',new Date());
gtag('config','${GA_MEASUREMENT_ID}',{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}';document.head.appendChild(s);
})();
`;
/**
 * The GA4 tag. Rendered in <head>, production only. Page views are sent by
 * PageViewTracker. Nothing loads on /admin, so the admin area is never reported
 * to Google.
 */
export function GoogleAnalytics() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <script dangerouslySetInnerHTML={{ __html: INIT }} />
  );
}
