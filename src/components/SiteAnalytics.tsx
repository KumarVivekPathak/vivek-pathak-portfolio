"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";

/** Skip tracking in any browser where localStorage has "va-disable" set (e.g. your own). */
const beforeSend: BeforeSend = (event) => (localStorage.getItem("va-disable") ? null : event);

/* A Client Component so `beforeSend` (a function) never has to cross from the Server Component layout. */
const SiteAnalytics = () => <Analytics beforeSend={beforeSend} />;

export default SiteAnalytics;
