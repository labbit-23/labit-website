"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Box, Button, Flex, Heading, HStack, Input, Radio, RadioGroup, Stack, Text } from "@chakra-ui/react";
import { itemKey, removeFromCart } from "../lib/cart";
import { priceLabel } from "../lib/catalogue";
import { encodeCart } from "../lib/handoff";
import { useCartItems } from "./cartHooks";
import LeadForm from "./LeadForm";
import { track } from "../lib/analytics";

export default function CartView({ leadsReady = false, bookReady = false }) {
  const { items, ready } = useCartItems();
  const [visit, setVisit] = useState("home");
  const [pin, setPin] = useState("");

  if (!ready) return <Text color="whiteAlpha.700">Loading your cart...</Text>;
  if (!items.length) {
    return (
      <Box p={6} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
        <Text mb={4}>Your cart is empty.</Text>
        <HStack spacing={3}>
          <Button as={NextLink} href="/tests" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Browse tests</Button>
          <Button as={NextLink} href="/packages" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200" }}>Browse packages</Button>
        </HStack>
      </Box>
    );
  }

  const total = items.reduce((s, i) => s + (Number(i.price) || 0), 0);
  const pinOk = pin === "" || /^[1-9][0-9]{5}$/.test(pin);
  const cleanPin = visit === "home" && /^[1-9][0-9]{5}$/.test(pin) ? pin : "";
  const cart = encodeCart(items.map((i) => ({ k: i.type === "package" ? "p" : "t", n: String(i.name).slice(0, 120), ...(i.code ? { c: i.code } : {}) })));
  const href = `/go?cart=${cart}&visit=${visit}${cleanPin ? `&pin=${cleanPin}` : ""}`;

  return (
    <Stack spacing={5}>
      <Stack spacing={3}>
        {items.map((i) => (
          <Flex key={itemKey(i)} p={4} gap={3} justify="space-between" align="center" borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
            <Box minW={0}>
              <Text fontWeight="semibold">{i.name}</Text>
              <Text fontSize="sm" color="whiteAlpha.700">{i.type === "package" ? "Package" : "Test"} · {priceLabel(Number(i.price) || null)}</Text>
            </Box>
            <Button size="sm" variant="outline" color="white" borderColor="whiteAlpha.500" _hover={{ bg: "whiteAlpha.200" }} onClick={() => { track("remove_from_cart", { item_type: i.type, item_code: i.code || undefined }); removeFromCart(itemKey(i)); }}>Remove</Button>
          </Flex>
        ))}
      </Stack>

      <Box p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.300" bg="rgba(8, 19, 36, 0.75)">
        <Flex justify="space-between" mb={1}><Text>Indicative total</Text><Heading size="md">{"₹"}{total.toLocaleString("en-IN")}</Heading></Flex>
        <Text fontSize="xs" color="whiteAlpha.700">Prices are indicative. The final price (including any home visit charge) is confirmed at booking.</Text>
      </Box>

      <Box p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.200" bg="whiteAlpha.100">
        <Heading size="sm" mb={3}>How would you like to give your sample?</Heading>
        <RadioGroup value={visit} onChange={setVisit} mb={3}>
          <Stack>
            <Radio value="home" colorScheme="teal">Home visit (a phlebotomist comes to you)</Radio>
            <Radio value="centre" colorScheme="teal">Centre visit</Radio>
          </Stack>
        </RadioGroup>
        {visit === "home" ? (
          <Box>
            <Text fontSize="sm" mb={1}>Pincode (optional)</Text>
            <Input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="6-digit pincode" maxW="220px" isInvalid={!pinOk} />
            {!pinOk ? <Text fontSize="xs" color="red.200" mt={1}>Enter a valid 6-digit pincode, or leave it blank.</Text> : null}
          </Box>
        ) : null}
      </Box>

      {bookReady ? (
        <Button as="a" href={pinOk ? href : undefined} isDisabled={!pinOk} onClick={() => track("begin_checkout", { count: items.length })} size="lg" bg="cyan.300" color="black" _hover={{ bg: "cyan.200" }}>Continue to book</Button>
      ) : (
        <Box p={4} borderRadius="xl" border="1px solid" borderColor="yellow.300" bg="whiteAlpha.100"><Heading size="sm">Online booking opens shortly</Heading></Box>
      )}
      <LeadForm
        ready={leadsReady}
        kind="patient_callback"
        title="Prefer us to call you? Request a call back"
        intro="We will call you to confirm your tests and book a time."
        fields={["name", "phone", "preferred_time"]}
        submitLabel="Request a call back"
        details={{ visit, ...(cleanPin ? { pincode: cleanPin } : {}), items: items.slice(0, 20).map((i) => ({ n: String(i.name).slice(0, 120), ...(i.code ? { c: String(i.code).slice(0, 40) } : {}) })) }}
      />
      {bookReady ? <Text fontSize="xs" color="whiteAlpha.600">You will sign in with your phone number on the Labit App to confirm and pay.</Text> : null}
    </Stack>
  );
}
