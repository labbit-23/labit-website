"use client";

import NextLink from "next/link";
import { Badge, Box, Button, Heading, HStack, List, ListItem, Stack, Text } from "@chakra-ui/react";
import StoreShell from "./StoreShell";
import { AddToCartButton, Breadcrumbs, CatalogueNotice, PriceNote, UnavailableNotice } from "./StoreBits";
import ComparisonTable from "./ComparisonTable";
import LeadForm from "./LeadForm";
import { ViewItem } from "./AnalyticsProvider";
import { PackageFlags, PackagePrice, PromoBanner, countsLine } from "./PackageBits";
import { moreCount, triLabel } from "../lib/compare";

export function CatalogueDownShell({ kind }) {
  const tests = kind === "test";
  return (
    <StoreShell>
      <Breadcrumbs crumbs={[{ name: "Home", path: "/" }, { name: tests ? "Tests" : "Packages", path: tests ? "/tests" : "/packages" }]} />
      <UnavailableNotice />
    </StoreShell>
  );
}

export default function PackageDetail({ pkg, siblings, crumbs, sample, leadsReady }) {
  const more = moreCount(pkg);
  const counts = countsLine(pkg);
  return (
    <StoreShell>
      <ViewItem itemType="package" itemCode={pkg.code} />
      <Breadcrumbs crumbs={crumbs} />
      <CatalogueNotice sample={sample} />
      <Box maxW="3xl" mb={6}>
        {pkg.group_name ? <Text fontSize="sm" color="cyan.200" mb={1}>{pkg.group_name}</Text> : null}
        <Heading as="h1" fontSize={{ base: "2xl", md: "4xl" }} mb={3}>{pkg.name}</Heading>
        <PromoBanner promo={pkg.promo} />
        {pkg.description ? <Text color="whiteAlpha.800" mb={3}>{pkg.description}</Text> : null}
        <Box mb={2}><PackageFlags pkg={pkg} /></Box>
        <PackagePrice price={pkg.price} />
        <PriceNote />
        <HStack spacing={3} mt={4} flexWrap="wrap">
          <AddToCartButton item={pkg} />
          <Button as={NextLink} href="/cart" size="sm" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>View cart</Button>
        </HStack>
      </Box>

      <Stack spacing={6} maxW="3xl" mb={8}>
        {pkg.key_inclusions.length ? (
          <Box p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
            <Heading as="h2" size="sm" mb={2}>Key inclusions</Heading>
            <List spacing={1}>{pkg.key_inclusions.map((k) => <ListItem key={k} fontSize="sm">{"✓"} {k}</ListItem>)}</List>
          </Box>
        ) : null}

        <Box p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
          <Heading as="h2" size="sm" mb={2}>What is included</Heading>
          {counts ? <Text fontSize="sm" color="whiteAlpha.800" mb={2}>{counts}</Text> : null}
          {pkg.contents.length ? (
            <>
              <List spacing={1} styleType="disc" pl={5}>{pkg.contents.map((t) => <ListItem key={t} fontSize="sm">{t}</ListItem>)}</List>
              {more ? <Text fontSize="sm" color="whiteAlpha.800" mt={2}>and {more} more</Text> : null}
            </>
          ) : <Text fontSize="sm" color="whiteAlpha.700">The full test list is confirmed when you book.</Text>}
        </Box>

        <Box p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
          <Heading as="h2" size="sm" mb={2}>Fasting and collection</Heading>
          <Text fontSize="sm">Fasting: {triLabel(pkg.fasting, "Required", "Not required")}</Text>
          <Text fontSize="sm">Home collection: {triLabel(pkg.home_collection, "Available", "Centre visit only")}</Text>
        </Box>
      </Stack>

      {siblings.length ? (
        <Box mb={8}>
          <Heading as="h2" size="md" mb={3}>Other options in {pkg.group_name || "this group"}</Heading>
          <ComparisonTable variants={[pkg, ...siblings].slice(0, 3)} currentId={pkg.id} />
        </Box>
      ) : null}

      <Box maxW="3xl" mb={8}>
        <LeadForm
          ready={leadsReady}
          kind="patient_callback"
          title="Request a call back"
          intro={`We will call you about ${pkg.name} and help you book a time.`}
          fields={["name", "phone", "preferred_time"]}
          submitLabel="Request a call back"
          details={{ items: [{ n: String(pkg.name).slice(0, 120), ...(pkg.code ? { c: String(pkg.code).slice(0, 40) } : {}) }] }}
        />
      </Box>
      <Button as={NextLink} href="/packages" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200", color: "white" }}>Back to all packages</Button>
    </StoreShell>
  );
}
