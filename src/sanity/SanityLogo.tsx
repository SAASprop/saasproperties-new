import React from "react";

const SANITY_LOGO_URL =
  "https://cdn.sanity.io/images/w2rp7oel/production/6b800bf5e5119324218b1ba1acf1cdaaccb7f0c0-200x200.jpg";

export const SanityLogo = () => (
  <img
    src={SANITY_LOGO_URL}
    alt="Sanity Studio Logo"
    width={25}
    height={25}
    style={{ borderRadius: "4px" }}
  />
);

export default SanityLogo;
