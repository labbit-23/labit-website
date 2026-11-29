"use client";

import { Box, Container } from "@chakra-ui/react";
import { SiteFooter, SiteNav } from "./site";

export default function StoreShell({ children }) {
  return (
    <Box minH="100vh" color="white" bg="linear-gradient(165deg, #1B222A 0%, #1c2630 45%, #1f2b36 100%)">
      <Container maxW="7xl" py={{ base: 6, md: 10 }}>
        <SiteNav />
        {children}
        <SiteFooter />
      </Container>
    </Box>
  );
}
