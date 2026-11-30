"use client";

import NextLink from "next/link";
import { Box, Button, Container, Flex, Heading, HStack, Image, Text } from "@chakra-ui/react";

const LABBIT_LOGO = process.env.NEXT_PUBLIC_LABBIT_LOGO || "/logo_inverted.png";

import { PRODUCTS } from "./products";
import { useCartItems } from "./cartHooks";
export { PRODUCTS };

export function SiteNav() {
  return (
    <>
      <Flex justify="space-between" align="center" mb={{ base: 6, md: 8 }} gap={4} wrap="wrap">
        <HStack as={NextLink} href="/" spacing={4}>
          <Image src={LABBIT_LOGO} alt="Labit" h={{ base: "40px", md: "52px" }} w="auto" />
          <Box>
            <Text fontSize="xs" letterSpacing="0.22em" textTransform="uppercase" color="cyan.200">Platform</Text>
            <Heading size="md" letterSpacing="0.04em">Labit</Heading>
          </Box>
        </HStack>
        <Button as={NextLink} href="/#contact" bg="teal.300" color="black" _hover={{ bg: "teal.200" }}>Contact Us</Button>
      </Flex>

      <Box position="sticky" top="10px" zIndex={3} mb={{ base: 8, md: 10 }} border="1px solid" borderColor="whiteAlpha.300" borderRadius="full" bg="rgba(7, 15, 31, 0.86)" backdropFilter="blur(10px)" px={{ base: 2, md: 4 }} py={2}>
        <HStack spacing={{ base: 0, md: 2 }} justify="center" flexWrap="wrap">
          <NavLink href="/tests">Tests</NavLink>
          <NavLink href="/packages">Packages</NavLink>
          <CartLink />
          <NavLink href="/#how">How it works</NavLink>
          <NavLink href="/#partners">Partner labs</NavLink>
          <NavLink href="/platform">Software for labs</NavLink>
          <NavLink href="/partner">Partner with us</NavLink>
          <NavLink href="/#contact">Contact</NavLink>
        </HStack>
      </Box>
    </>
  );
}

function CartLink() {
  const { items } = useCartItems();
  return (
    <Button as={NextLink} href="/cart" size="sm" variant="ghost" color="white" _hover={{ bg: "whiteAlpha.200" }}>
      Cart{items.length ? ` (${items.length})` : ""}
    </Button>
  );
}

function NavLink({ href, children }) {
  return (
    <Button as={NextLink} href={href} size="sm" variant="ghost" color="white" _hover={{ bg: "whiteAlpha.200" }}>
      {children}
    </Button>
  );
}

export function SiteFooter() {
  return (
    <Box mt={{ base: 12, md: 16 }} pt={6} borderTop="1px solid" borderColor="whiteAlpha.200">
      <Text fontSize="sm" color="whiteAlpha.600">
        Labit is a diagnostic-lab platform. Screens on this site use sample data only; no real patient information is shown.
      </Text>
      <Text fontSize="sm" color="whiteAlpha.600" mt={2}>We use cookie-free, anonymous analytics to improve this site.</Text>
    </Box>
  );
}

/**
 * Browser-style frame for a product screenshot. Pass `src` once a real capture
 * exists (public/screens/...); until then it renders a labelled placeholder.
 */
export function ScreenFrame({ title, caption, src, alt }) {
  return (
    <Box border="1px solid" borderColor="whiteAlpha.300" borderRadius="xl" overflow="hidden" bg="rgba(9, 20, 34, 0.72)">
      <Flex align="center" gap={2} px={3} py={2} bg="whiteAlpha.100" borderBottom="1px solid" borderColor="whiteAlpha.200">
        <Box w="9px" h="9px" borderRadius="full" bg="red.300" />
        <Box w="9px" h="9px" borderRadius="full" bg="yellow.300" />
        <Box w="9px" h="9px" borderRadius="full" bg="green.300" />
        <Text ml={2} fontSize="xs" color="whiteAlpha.700" noOfLines={1}>{title}</Text>
      </Flex>
      {src ? (
        <Image src={src} alt={alt || title} w="100%" h="auto" display="block" />
      ) : (
        <Flex aspectRatio={16 / 10} align="center" justify="center" direction="column" gap={2} bg="linear-gradient(150deg, rgba(11,25,47,0.85), rgba(6,15,30,0.92))">
          <Text fontSize="xs" letterSpacing="0.16em" color="cyan.200">SCREEN PREVIEW</Text>
          <Text fontSize="sm" color="whiteAlpha.600" px={6} textAlign="center">Sample-data screenshot goes here</Text>
        </Flex>
      )}
      {caption ? (
        <Text px={4} py={3} fontSize="sm" color="whiteAlpha.800" borderTop="1px solid" borderColor="whiteAlpha.200">{caption}</Text>
      ) : null}
    </Box>
  );
}
