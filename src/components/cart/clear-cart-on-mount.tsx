"use client";

import { useEffect } from "react";

import { cartStore } from "@/components/cart/cart-store";
/* Det här är en React-komponent som tömmer kundvagnen när den monteras.
När komponenten renderas, anropas useEffect-hooken som kör cartStore.clear() för att ta bort alla artiklar från kundvagnen. 
Komponenten returnerar null eftersom den inte behöver rendera något i användargränssnittet. */
export function ClearCartOnMount() {
  useEffect(() => {
    cartStore.clear();
  }, []);
  return null;
}
