"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Box, Button, Checkbox, Flex, Heading, HStack, Input, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import StoreShell from "./StoreShell";
import { AddToCartButton, CatalogueNotice, PriceNote, UnavailableNotice } from "./StoreBits";
import ComparisonTable from "./ComparisonTable";
import { PackageFlags, PackagePrice, PromoBanner, countsLine } from "./PackageBits";
import { MAX_COMPARE, toggleCompare } from "../lib/compare";
import { detailPath } from "../lib/slug";
import { track } from "../lib/analytics";

function VariantCard({ pkg, selected, onToggle }) {
  const inclusions = pkg.key_inclusions.slice(0, 4);
  return (
    <Flex direction="column" justify="space-between" gap={3} p={4} borderRadius="xl" border="1px solid" borderColor={selected ? "cyan.300" : "whiteAlpha.200"} bg="whiteAlpha.100">
      <Box>
        <Heading size="sm" mb={2}>{pkg.name}</Heading>
        <PromoBanner promo={pkg.promo} />
        <Box mb={2}><PackageFlags pkg={pkg} /></Box>
        {countsLine(pkg) ? <Text fontSize="sm" color="whiteAlpha.800" mb={1}>{countsLine(pkg)}</Text> : null}
        {inclusions.length ? (
          <Text fontSize="sm" color="whiteAlpha.800" mb={2}>
            Key inclusions: {inclusions.join(", ")}{pkg.key_inclusions.length > inclusions.length ? ` and ${pkg.key_inclusions.length - inclusions.length} more` : ""}
          </Text>
        ) : null}
        <PackagePrice price={pkg.price} />
      </Box>
      <Stack spacing={3}>
        <Checkbox isChecked={selected} onChange={onToggle} colorScheme="cyan" size="sm">Compare</Checkbox>
        <HStack spacing={2} flexWrap="wrap">
          <AddToCartButton item={pkg} />
          <Button as={NextLink} href={detailPath(pkg)} size="sm" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>View details</Button>
        </HStack>
      </Stack>
    </Flex>
  );
}

export default function PackagesExplorer({ groups, total, sample, unavailable, q, home }) {
  const [ids, setIds] = useState([]);
  const [full, setFull] = useState(false);
  const all = groups.flatMap((g) => g.variants);
  const picked = ids.map((id) => all.find((p) => p.id === id)).filter(Boolean);
  const onToggle = (id) => {
    const r = toggleCompare(ids, id);
    setIds(r.ids);
    if (r.ids.length >= 2 && r.ids.length > ids.length) track("compare_packages", { count: r.ids.length });
    setFull(r.full);
  };
  return (
    <StoreShell>
      <Box maxW="3xl" mb={6}>
        <Heading fontSize={{ base: "2xl", md: "4xl" }} mb={2}>Health packages</Heading>
        <Text color="whiteAlpha.800" mb={2}>Bundled checkups, each with a clear list of what is included. Tick up to {MAX_COMPARE} to compare them side by side.</Text>
        <PriceNote />
      </Box>
      <CatalogueNotice sample={sample} />
      {unavailable ? <UnavailableNotice /> : (
        <>
          <Box as="form" method="get" action="/packages" mb={6}>
            <Stack direction={{ base: "column", md: "row" }} spacing={3} align={{ md: "center" }}>
              <Input name="q" defaultValue={q} placeholder="Search packages" maxW={{ md: "380px" }} />
              <label><input type="checkbox" name="home" value="1" defaultChecked={home} /> Home collection</label>
              <Button type="submit" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Search</Button>
            </Stack>
          </Box>
          <Text fontSize="sm" color="whiteAlpha.700" mb={4}>{total} packages</Text>

          {picked.length ? (
            <Box mb={8} p={3} borderRadius="xl" border="1px solid" borderColor="cyan.300" bg="rgba(8, 19, 36, 0.6)">
              <Flex justify="space-between" align="center" mb={3} gap={3} wrap="wrap">
                <Heading size="sm">Comparing {picked.length} of {MAX_COMPARE}</Heading>
                <Button size="sm" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200" }} onClick={() => { setIds([]); setFull(false); }}>Clear</Button>
              </Flex>
              {picked.length < 2 ? <Text fontSize="sm" color="whiteAlpha.800">Tick one more package to see the comparison.</Text> : <ComparisonTable variants={picked} />}
            </Box>
          ) : null}
          {full ? <Text fontSize="sm" color="orange.200" mb={3} role="status">You can compare up to {MAX_COMPARE} packages. Untick one to add another.</Text> : null}

          {groups.length ? groups.map((g) => (
            <Box key={g.name} as="section" mb={8}>
              <Heading size="md" mb={3}>{g.name}</Heading>
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                {g.variants.map((p) => <VariantCard key={p.id} pkg={p} selected={ids.includes(p.id)} onToggle={() => onToggle(p.id)} />)}
              </SimpleGrid>
            </Box>
          )) : (
            <Box p={6} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100" mb={6}>
              <Text>Nothing matched. Try a shorter search, or call or WhatsApp us and we will help you choose.</Text>
            </Box>
          )}
        </>
      )}
      <Button as={NextLink} href="/cart" bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>View cart</Button>
    </StoreShell>
  );
}
