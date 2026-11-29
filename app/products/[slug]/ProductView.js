"use client";

import NextLink from "next/link";
import { Box, Button, Container, Heading, HStack, Icon, Link, SimpleGrid, Text, VStack } from "@chakra-ui/react";
import { ArrowForwardIcon, CheckCircleIcon } from "@chakra-ui/icons";
import { ScreenFrame, SiteFooter, SiteNav } from "../../components/site";

export default function ProductView({ product, others }) {
  return (
    <Box minH="100vh" color="white" bg="linear-gradient(165deg, #1B222A 0%, #1c2630 45%, #1f2b36 100%)">
      <Container maxW="7xl" py={{ base: 6, md: 10 }}>
        <SiteNav />

        <Box maxW="3xl" mb={10}>
          <Text fontSize="xs" letterSpacing="0.22em" color="cyan.200" textTransform="uppercase" mb={2}>{product.tag}</Text>
          <Heading fontSize={{ base: "3xl", md: "5xl" }} mb={3}>{product.name}</Heading>
          <Text fontSize={{ base: "md", md: "lg" }} color="whiteAlpha.800" mb={2}>{product.audience}</Text>
          <Text color="whiteAlpha.800">{product.blurb}</Text>
        </Box>

        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mb={10}>
          {product.points.map((pt) => (
            <HStack key={pt} align="flex-start" spacing={3} p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
              <Icon as={CheckCircleIcon} mt="3px" color="teal.200" />
              <Text color="whiteAlpha.900">{pt}</Text>
            </HStack>
          ))}
        </SimpleGrid>

        <Heading size="md" mb={4}>Screens</Heading>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5} mb={12}>
          <ScreenFrame title={`${product.name} / overview`} caption="Sample-data screenshot coming soon." />
          <ScreenFrame title={`${product.name} / detail`} caption="Sample-data screenshot coming soon." />
        </SimpleGrid>

        <Box p={{ base: 5, md: 6 }} borderRadius="2xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)" mb={10}>
          <Heading size="md" mb={2}>Want to see {product.name} in action?</Heading>
          <Text color="whiteAlpha.800" mb={4}>Get in touch for a walkthrough on sample data.</Text>
          <Button as={NextLink} href="/#contact" bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Contact us</Button>
        </Box>

        <Heading size="sm" mb={3} color="whiteAlpha.800">Also in the platform</Heading>
        <HStack spacing={5} flexWrap="wrap">
          {others.map((o) => (
            <Link key={o.slug} as={NextLink} href={`/products/${o.slug}`} color="cyan.200" _hover={{ color: "cyan.100" }}>
              {o.name} <ArrowForwardIcon />
            </Link>
          ))}
        </HStack>

        <SiteFooter />
      </Container>
    </Box>
  );
}
