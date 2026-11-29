"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { Box, Button, Text } from "@chakra-ui/react";
import { addToCart, itemKey } from "../lib/cart";
import { useCartItems } from "./cartHooks";

export function AddToCartButton({ item }) {
  const { items } = useCartItems();
  const [full, setFull] = useState(false);
  const inCart = items.some((c) => itemKey(c) === itemKey(item));
  if (inCart) {
    return <Button as={NextLink} href="/cart" size="sm" variant="outline" color="teal.200" borderColor="teal.300" _hover={{ bg: "whiteAlpha.200" }}>Added, view cart</Button>;
  }
  return (
    <>
      <Button size="sm" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }} onClick={() => setFull(!addToCart(item))}>Add to cart</Button>
      {full ? <Text fontSize="xs" color="orange.200" mt={1}>Cart is full (20 items max).</Text> : null}
    </>
  );
}

export function CatalogueNotice({ fixture }) {
  if (!fixture) return null;
  return (
    <Box mb={6} p={4} borderRadius="lg" border="1px solid" borderColor="yellow.300" bg="whiteAlpha.100">
      <Text fontSize="sm" color="yellow.100">
        We could not load the live test list just now, so you are seeing a small sample with placeholder prices. Please try again in a few minutes, or call or WhatsApp us to book.
      </Text>
    </Box>
  );
}

export function PriceNote() {
  return <Text fontSize="xs" color="whiteAlpha.700">Prices are indicative. The final price is confirmed at booking.</Text>;
}

export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
