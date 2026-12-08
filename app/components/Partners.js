"use client";

import { Badge, Box, Heading, HStack, Image, Link, SimpleGrid, Text } from "@chakra-ui/react";
import { ExternalLinkIcon } from "@chakra-ui/icons";
import { PARTNERS } from "./partners";

export default function Partners({ id = "partners", mb = 12 }) {
  return (
    <Box id={id} mb={mb} scrollMarginTop="110px">
      <Text fontSize="xs" letterSpacing="0.22em" color="cyan.200" mb={2}>OUR PARTNERS</Text>
      <Heading size="md" mb={4}>Partner labs</Heading>
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
        {PARTNERS.map((p) => (
          <Box key={p.slug} gridColumn={p.image ? { md: "1 / -1" } : undefined} display="grid" gridTemplateColumns={p.image ? { base: "1fr", lg: "3fr 2fr" } : "1fr"} alignItems="center" overflow="hidden" borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
            {p.image ? <Image src={p.image} alt={p.imageAlt} width={1024} height={572} w="100%" h="auto" loading="lazy" /> : null}
            <Box p={5}>
            <Heading size="sm" mb={1}>{p.name}</Heading>
            <Text fontSize="sm" color="cyan.200" mb={1}>{p.role}</Text>
            <Text fontSize="xs" color="whiteAlpha.700" mb={3}>{p.location}</Text>
            <Text fontSize="sm" color="whiteAlpha.800" mb={3}>{p.summary}</Text>
            <HStack spacing={2} flexWrap="wrap" mb={4}>
              {p.badges.map((b) => (
                <Badge key={b} colorScheme="teal" variant="subtle" textTransform="none" px={2} py={0.5} borderRadius="md">{b}</Badge>
              ))}
            </HStack>
            <Link href={p.url} isExternal rel="noopener noreferrer" fontSize="sm" color="cyan.200" _hover={{ color: "cyan.100" }}>
              Visit {p.urlLabel} <ExternalLinkIcon mx="2px" />
            </Link>
            </Box>
          </Box>
        ))}
      </SimpleGrid>
    </Box>
  );
}
