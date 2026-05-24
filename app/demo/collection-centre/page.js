"use client";

import { Box, Container, HStack, Heading, SimpleGrid, Spinner, Table, Tbody, Td, Text, Th, Thead, Tr, VStack } from "@chakra-ui/react";
import { useEffect, useState } from "react";

const PICKUP_STATUS = {
  "Delivered":  { color: "#10b981", bg: "rgba(16,185,129,0.15)" },
  "In Transit": { color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  "Picked":     { color: "#d97706", bg: "rgba(217,119,6,0.15)" },
  "Pending":    { color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
};

function StatusBadge({ status }) {
  const s = PICKUP_STATUS[status] || { color: "#9ca3af", bg: "rgba(156,163,175,0.15)" };
  return (
    <Box as="span" px={2} py="1px" borderRadius="full" fontSize="xs" fontWeight="semibold"
      style={{ color: s.color, background: s.bg }}>
      {status}
    </Box>
  );
}

export default function CollectionCentreDemoPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/demo/collection-centre").then((r) => r.json()).then(setData)
      .catch(() => setData({ metrics: [], pickups: [], notifications: [] }));
  }, []);

  if (!data) return <Box minH="100vh" display="grid" placeItems="center" bg="#111923"><Spinner color="cyan.300" size="xl" /></Box>;

  return (
    <Box minH="100vh" bg="#111923" color="white">
      <Box bg="rgba(7,18,30,0.97)" borderBottom="1px solid" borderColor="whiteAlpha.100" px={6} py={3} position="sticky" top={0} zIndex={10}>
        <HStack justify="space-between">
          <HStack spacing={3}>
            <Box w={2} h={5} bg="teal.400" borderRadius="sm" />
            <Text fontWeight="bold" fontSize="sm">Collection Centre</Text>
            <Box px={2} py="1px" bg="whiteAlpha.100" borderRadius="md" fontSize="xs" color="whiteAlpha.500">Demo</Box>
          </HStack>
          <Text fontSize="xs" color="whiteAlpha.400">Sat, 24 May 2026</Text>
        </HStack>
      </Box>

      <Container maxW="7xl" py={6}>
        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4} mb={6}>
          {data.metrics.map((m) => (
            <Box key={m.label} p={4} border="1px solid" borderColor="whiteAlpha.200" borderRadius="xl" bg="whiteAlpha.50">
              <Text fontSize="xs" color="whiteAlpha.600" mb={1}>{m.label}</Text>
              <Text fontSize="xl" fontWeight="bold" color="cyan.200">{m.value}</Text>
              <Text fontSize="xs" color="green.300">{m.trend}</Text>
            </Box>
          ))}
        </SimpleGrid>

        <Heading size="sm" mb={4} color="whiteAlpha.700">Pickup History</Heading>
        <Box overflowX="auto" borderRadius="lg" border="1px solid" borderColor="whiteAlpha.100" mb={6}>
          <Table size="sm" variant="simple">
            <Thead bg="whiteAlpha.50">
              <Tr>
                <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Date</Th>
                <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Code</Th>
                <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Centre</Th>
                <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Rider</Th>
                <Th color="whiteAlpha.500" borderColor="whiteAlpha.100" isNumeric>Samples</Th>
                <Th color="whiteAlpha.500" borderColor="whiteAlpha.100">Status</Th>
              </Tr>
            </Thead>
            <Tbody>
              {data.pickups.map((p) => (
                <Tr key={p.code}>
                  <Td borderColor="whiteAlpha.100"><Text fontSize="sm" color="whiteAlpha.600">{p.date}</Text></Td>
                  <Td borderColor="whiteAlpha.100"><Text fontSize="xs" fontFamily="mono" color="whiteAlpha.500">{p.code}</Text></Td>
                  <Td borderColor="whiteAlpha.100"><Text fontWeight="semibold" fontSize="sm">{p.centre}</Text></Td>
                  <Td borderColor="whiteAlpha.100"><Text fontSize="sm">{p.rider}</Text></Td>
                  <Td borderColor="whiteAlpha.100" isNumeric><Text fontSize="sm">{p.samples}</Text></Td>
                  <Td borderColor="whiteAlpha.100"><StatusBadge status={p.status} /></Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>

        <Heading size="sm" mb={3} color="whiteAlpha.700">Operational Alerts</Heading>
        <VStack align="stretch" spacing={2}>
          {data.notifications.map((n) => (
            <Box key={n} p={3} border="1px solid" borderColor="whiteAlpha.200" borderRadius="lg" bg="whiteAlpha.50">
              <Text fontSize="sm" color="whiteAlpha.800">{n}</Text>
            </Box>
          ))}
        </VStack>
      </Container>
    </Box>
  );
}
