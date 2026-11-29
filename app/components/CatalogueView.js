"use client";

import NextLink from "next/link";
import { Badge, Box, Button, Flex, Heading, HStack, Input, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import StoreShell from "./StoreShell";
import { AddToCartButton, CatalogueNotice, PriceNote } from "./StoreBits";
import { priceLabel } from "../lib/catalogue";
import { detailPath } from "../lib/slug";
import { CALL_DISPLAY, CALL_TEL, WHATSAPP_URL } from "../siteConfig";

function ItemCard({ item }) {
  return (
    <Flex direction="column" justify="space-between" gap={3} p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
      <Box>
        <Heading size="sm" mb={2}><NextLink href={detailPath(item)}>{item.name}</NextLink></Heading>
        <HStack spacing={2} mb={2} flexWrap="wrap">
          {item.home_collection ? <Badge colorScheme="teal">Home collection</Badge> : <Badge colorScheme="gray">Centre only</Badge>}
          {item.fasting ? <Badge colorScheme="orange">Fasting</Badge> : null}
          {item.popular ? <Badge colorScheme="cyan">Popular</Badge> : null}
        </HStack>
        {item.type === "package" && item.contents.length ? (
          <Text fontSize="sm" color="whiteAlpha.800" mb={2}>Includes: {item.contents.join(", ")}</Text>
        ) : null}
        <Text fontSize="sm" color="cyan.200">{priceLabel(item.price)}{item.price ? ", final price confirmed at booking" : ""}</Text>
      </Box>
      <HStack spacing={2} flexWrap="wrap"><AddToCartButton item={item} /><Button as={NextLink} href={detailPath(item)} size="sm" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>View details</Button></HStack>
    </Flex>
  );
}

export default function CatalogueView({ kind, items, sample, unavailable, q, home, popular, page, pages, total }) {
  const isTests = kind === "tests";
  const base = isTests ? "/tests" : "/packages";
  const qs = (p) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (home) sp.set("home", "1");
    if (popular) sp.set("popular", "1");
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `${base}?${s}` : base;
  };
  return (
    <StoreShell>
      <Box maxW="3xl" mb={6}>
        <Heading fontSize={{ base: "2xl", md: "4xl" }} mb={2}>{isTests ? "Lab tests" : "Health packages"}</Heading>
        <Text color="whiteAlpha.800" mb={2}>
          {isTests ? "Search and add the tests you need. We collect your sample at home or you can visit a centre, and your report arrives digitally." : "Bundled checkups at a package price, each with a clear list of what is included."}
        </Text>
        <PriceNote />
      </Box>
      <CatalogueNotice sample={sample} />
      {unavailable ? (
        <Box p={6} borderRadius="xl" border="1px solid" borderColor="yellow.300" bg="whiteAlpha.100" mb={6}>
          <Heading size="sm" mb={2}>Our test list is temporarily unavailable</Heading>
          <Text mb={4} color="whiteAlpha.800">Please call or message us and we will help you choose and book your tests.</Text>
          <HStack spacing={3} flexWrap="wrap">
            <Button as="a" href={`tel:${CALL_TEL}`} bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Call {CALL_DISPLAY}</Button>
            <Button as="a" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>WhatsApp</Button>
          </HStack>
        </Box>
      ) : (<>

      <Box as="form" method="get" action={base} mb={6}>
        <Stack direction={{ base: "column", md: "row" }} spacing={3} align={{ md: "center" }}>
          <Input name="q" defaultValue={q} placeholder={isTests ? "Search tests, e.g. thyroid" : "Search packages"} maxW={{ md: "380px" }} />
          <HStack spacing={4}>
            <label><input type="checkbox" name="home" value="1" defaultChecked={home} /> Home collection</label>
            <label><input type="checkbox" name="popular" value="1" defaultChecked={popular} /> Popular</label>
          </HStack>
          <Button type="submit" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Search</Button>
        </Stack>
      </Box>

      <Text fontSize="sm" color="whiteAlpha.700" mb={3}>{total} {isTests ? "tests" : "packages"}</Text>
      {items.length ? (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4} mb={6}>
          {items.map((i) => <ItemCard key={`${i.type}:${i.id}`} item={i} />)}
        </SimpleGrid>
      ) : (
        <Box p={6} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100" mb={6}>
          <Text>Nothing matched. Try a shorter search, or call or WhatsApp us and we will help you choose.</Text>
        </Box>
      )}

      {pages > 1 ? (
        <HStack spacing={3} mb={6}>
          {page > 1 ? <Button as={NextLink} href={qs(page - 1)} size="sm" variant="outline" color="white" borderColor="whiteAlpha.500">Previous</Button> : null}
          <Text fontSize="sm">Page {page} of {pages}</Text>
          {page < pages ? <Button as={NextLink} href={qs(page + 1)} size="sm" variant="outline" color="white" borderColor="whiteAlpha.500">Next</Button> : null}
        </HStack>
      ) : null}
      </>)}
      <Button as={NextLink} href="/cart" bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>View cart</Button>
    </StoreShell>
  );
}
