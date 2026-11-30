"use client";

import NextLink from "next/link";
import { Badge, Box, Button, Heading, HStack, SimpleGrid, Text } from "@chakra-ui/react";
import StoreShell from "./StoreShell";
import { AddToCartButton, Breadcrumbs, CatalogueNotice, PriceNote } from "./StoreBits";
import { ViewItem } from "./AnalyticsProvider";
import { priceLabel } from "../lib/catalogue";
import { detailPath } from "../lib/slug";

export default function TestDetail({ test, related, crumbs, sample }) {
  return (
    <StoreShell>
      <ViewItem itemType="test" itemCode={test.code} />
      <Breadcrumbs crumbs={crumbs} />
      <CatalogueNotice sample={sample} />
      <Box maxW="3xl" mb={8}>
        <Heading as="h1" fontSize={{ base: "2xl", md: "4xl" }} mb={2}>{test.name}</Heading>
        {test.code ? <Text fontSize="sm" color="whiteAlpha.700" mb={3}>Test code: {test.code}</Text> : null}
        <HStack spacing={2} mb={3} flexWrap="wrap">
          {test.home_collection ? <Badge colorScheme="teal">Home collection</Badge> : <Badge colorScheme="gray">Centre only</Badge>}
          {test.fasting ? <Badge colorScheme="orange">Fasting</Badge> : <Badge colorScheme="gray">No fasting flag</Badge>}
          {test.popular ? <Badge colorScheme="cyan">Popular</Badge> : null}
        </HStack>
        <Text fontSize="sm" color="cyan.200">{priceLabel(test.price)}{test.price ? ", final price confirmed at booking" : ""}</Text>
        <PriceNote />
        <HStack spacing={3} mt={4} flexWrap="wrap">
          <AddToCartButton item={test} />
          <Button as={NextLink} href="/cart" size="sm" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>View cart</Button>
        </HStack>
      </Box>
      {related.length ? (
        <Box mb={8}>
          <Heading as="h2" size="md" mb={3}>Related tests</Heading>
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={3}>
            {related.map((t) => (
              <Box key={t.id} p={3} borderRadius="lg" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
                <NextLink href={detailPath(t)}><Text fontWeight="semibold">{t.name}</Text></NextLink>
                <Text fontSize="sm" color="cyan.200">{priceLabel(t.price)}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </Box>
      ) : null}
      <Button as={NextLink} href="/tests" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>Back to all tests</Button>
    </StoreShell>
  );
}
