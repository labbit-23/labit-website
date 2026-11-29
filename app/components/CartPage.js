"use client";

import { Heading } from "@chakra-ui/react";
import StoreShell from "./StoreShell";
import CartView from "./CartView";

export default function CartPage({ leadsReady = false, bookReady = false }) {
  return (
    <StoreShell>
      <Heading fontSize={{ base: "2xl", md: "4xl" }} mb={6}>Your cart</Heading>
      <CartView leadsReady={leadsReady} bookReady={bookReady} />
    </StoreShell>
  );
}
