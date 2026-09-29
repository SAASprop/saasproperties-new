/**
 * Countries shown in the selector.
 *
 * Gulf / primary markets are intentionally placed first.
 */
export const COUNTRIES = [
  { iso: "ae", name: "United Arab Emirates", dial: "+971" },
  { iso: "sa", name: "Saudi Arabia", dial: "+966" },
  { iso: "qa", name: "Qatar", dial: "+974" },
  { iso: "kw", name: "Kuwait", dial: "+965" },
  { iso: "bh", name: "Bahrain", dial: "+973" },
  { iso: "om", name: "Oman", dial: "+968" },

  { iso: "gb", name: "United Kingdom", dial: "+44" },
  { iso: "us", name: "United States", dial: "+1" },
  { iso: "in", name: "India", dial: "+91" },
  { iso: "pk", name: "Pakistan", dial: "+92" },
  { iso: "eg", name: "Egypt", dial: "+20" },
  { iso: "jo", name: "Jordan", dial: "+962" },
  { iso: "lb", name: "Lebanon", dial: "+961" },
  { iso: "tr", name: "Türkiye", dial: "+90" },
  { iso: "ru", name: "Russia", dial: "+7" },
  { iso: "cn", name: "China", dial: "+86" },
  { iso: "de", name: "Germany", dial: "+49" },
  { iso: "fr", name: "France", dial: "+33" },
] as const;

export type Country = (typeof COUNTRIES)[number];
