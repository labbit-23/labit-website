"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Heading, HStack, Text } from "@chakra-ui/react";
import { CALL_DISPLAY, CALL_TEL, WHATSAPP_URL } from "../siteConfig";
import { addToCart, itemKey } from "../lib/cart";
import { useCartItems } from "./cartHooks";
import { track } from "../lib/analytics";

export function AddToCartButton({ item }) {
  const { items } = useCartItems();
  const [full, setFull] = useState(false);
  const inCart = items.some((c) => itemKey(c) === itemKey(item));
  if (inCart) {
    return <Button as={NextLink} href="/cart" size="sm" variant="outline" color="teal.200" borderColor="teal.300" _hover={{ bg: "whiteAlpha.200" }}>Added, view cart</Button>;
  }
  return (
    <>
      <Button size="sm" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }} onClick={() => { const ok = addToCart(item); setFull(!ok); if (ok) track("add_to_cart", { item_type: item.type, item_code: item.code || undefined }); }}>Add to cart</Button>
      {full ? <Text fontSize="xs" color="orange.200" mt={1}>Cart is full (20 items max).</Text> : null}
    </>
  );
}

export function CatalogueNotice({ sample }) {
  if (!sample) return null;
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

export function Breadcrumbs({ crumbs }) {
  return (
    <Breadcrumb mb={4} fontSize="sm" color="whiteAlpha.700" separator="/" sx={{ "ol": { flexWrap: "wrap" } }}>
      {crumbs.map((c, i) => (
        <BreadcrumbItem key={c.path} isCurrentPage={i === crumbs.length - 1}>
          {i === crumbs.length - 1 ? <Text as="span" color="whiteAlpha.900">{c.name}</Text> : <BreadcrumbLink as={NextLink} href={c.path} color="cyan.200">{c.name}</BreadcrumbLink>}
        </BreadcrumbItem>
      ))}
    </Breadcrumb>
  );
}

export function UnavailableNotice({ title = "Our test list is temporarily unavailable" }) {
  return (
    <Box p={6} borderRadius="xl" border="1px solid" borderColor="yellow.300" bg="whiteAlpha.100" mb={6}>
      <Heading size="sm" mb={2}>{title}</Heading>
      <Text mb={4} color="whiteAlpha.800">Please call or message us and we will help you choose and book your tests.</Text>
      <HStack spacing={3} flexWrap="wrap">
        <Button as="a" href={`tel:${CALL_TEL}`} bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Call {CALL_DISPLAY}</Button>
        <Button as="a" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>WhatsApp</Button>
      </HStack>
    </Box>
  );
}

export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
