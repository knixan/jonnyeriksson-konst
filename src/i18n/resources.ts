import cartEn from "./locales/en/cart.json";
import checkoutEn from "./locales/en/checkout.json";
import commonEn from "./locales/en/common.json";
import contactEn from "./locales/en/contact.json";
import homeEn from "./locales/en/home.json";
import shopEn from "./locales/en/shop.json";
import cartSv from "./locales/sv/cart.json";
import checkoutSv from "./locales/sv/checkout.json";
import commonSv from "./locales/sv/common.json";
import contactSv from "./locales/sv/contact.json";
import homeSv from "./locales/sv/home.json";
import shopSv from "./locales/sv/shop.json";

// Statiskt importerade — bara två språk och en handfull små filer, så det är
// inte värt komplexiteten med lazy-loading (i18next-resources-to-backend).
export const resources = {
  sv: {
    common: commonSv,
    home: homeSv,
    shop: shopSv,
    cart: cartSv,
    checkout: checkoutSv,
    contact: contactSv,
  },
  en: {
    common: commonEn,
    home: homeEn,
    shop: shopEn,
    cart: cartEn,
    checkout: checkoutEn,
    contact: contactEn,
  },
} as const;
