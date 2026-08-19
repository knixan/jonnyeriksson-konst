"use client";

import { useSyncExternalStore } from "react";

import { cartStore } from "@/components/cart/cart-store";

export function useCart() {
  const items = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  );
  /* Det här return statement är för att hämta kundvagnens innehåll och funktioner som användaren kan använda för att hantera kundvagnen. Det returnerar ett objekt som innehåller en lista med artiklar i kundvagnen (items), 
antalet artiklar (itemCount), summan av priserna för alla artiklar (subtotalOre), 
och funktioner för att lägga till, ta bort, ändra kvantitet och tömma kundvagnen. */

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalOre = items.reduce(
    (sum, item) => sum + item.quantity * item.priceOre,
    0,
  );

  return {
    items,
    itemCount,
    subtotalOre,
    addItem: cartStore.addItem,
    removeItem: cartStore.removeItem,
    setQuantity: cartStore.setQuantity,
    clear: cartStore.clear,
  };
}
