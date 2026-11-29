"use client";

import { Badge, Box, HStack, Text } from "@chakra-ui/react";
import { promoLines } from "../lib/compare";
import { priceLabel } from "../lib/catalogue";

// Shown only when the hub supplied a promo; text is exactly as supplied.
export function PromoBanner({ promo }) {
  const lines = promoLines(promo);
  if (!lines.length) return null;
  return (
    <Box p={3} borderRadius="lg" border="1px solid" borderColor="orange.300" bg="whiteAlpha.100" mb={3}>
      {lines.map((l, i) => <Text key={i} fontSize="sm" color="orange.100">{l}</Text>)}
    </Box>
  );
}

export function PackageFlags({ pkg }) {
  return (
    <HStack spacing={2} flexWrap="wrap">
      {pkg.home_collection === true ? <Badge colorScheme="teal">Home collection</Badge> : null}
      {pkg.home_collection === false ? <Badge colorScheme="gray">Centre only</Badge> : null}
      {pkg.fasting === true ? <Badge colorScheme="orange">Fasting</Badge> : null}
    </HStack>
  );
}

export function PackagePrice({ price }) {
  return <Text fontSize="sm" color="cyan.200">{priceLabel(price)}{price ? ", final price confirmed at booking" : ""}</Text>;
}

export function countsLine(pkg) {
  const parts = [];
  if (pkg.test_count) parts.push(`${pkg.test_count} tests`);
  if (pkg.parameter_count) parts.push(`${pkg.parameter_count} parameters`);
  return parts.join(" · ");
}
