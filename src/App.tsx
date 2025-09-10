// src/App.tsx
import { useState, useEffect } from "react";
import axios from "axios";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Flex,
  Input,
  SimpleGrid,
  Spinner,
  Text,
  useToast,
} from "@chakra-ui/react";

import {
  GoogleMap,
  LoadScript,
  Polyline,
  Marker,
} from "@react-google-maps/api";
import polyline from "@mapbox/polyline";

export interface PlaceQuery {
  query: string;
  results: Result[];
}

export interface PlacesResponse {
  prompt: string;
  queries: PlaceQuery[];
  places: PlaceQuery[];
  timestamp: string;
}

interface Result {
  name: string;
  address: string;
  embedUrl: string;
  mapsUrl: string;
  lat: number;
  lng: number;
  directions?: {
    distanceMeters: number;
    duration: string;
    polyline: {
      encodedPolyline: string;
    };
  };
}

interface Group {
  query: string;
  results: Result[];
}

const mapContainerStyle = {
  width: "100%",
  height: "250px",
};

const centerFallback = { lat: -6.2, lng: 106.8 }; // Jakarta fallback

function App() {
  const [prompt, setPrompt] = useState("");
  const [resp, setResp] = useState<PlacesResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const toast = useToast();

  useEffect(() => {
    if (prompt.trim() === "") {
      setResp(null);
    }
  }, [prompt]);

  // Auto get browser location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setOrigin({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        (err) => {
          console.error("Geolocation error:", err);
          // alert("Please allow location access for directions.");
          toast({
            title: "Geolocation error",
            description: "Please allow location access for directions.",
            status: "warning",
            duration: 3000,
            isClosable: true,
          });
        }
      );
    }
  }, []);

  async function doSearch() {
    if (!origin) {
      // alert("Origin not available yet, please enable location.");
      toast({
        title: "Origin not available",
        description: "Please enable location access for directions.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);
    try {
      const r = await axios.post(
        "http://localhost:3000/api/search",
        {
          prompt,
          origin,
          travelMode: "DRIVE",
          routingPreference: "TRAFFIC_AWARE",
          computeAlternativeRoutes: false,
          routeModifiers: {
            avoidTolls: true,
            avoidHighways: true,
            avoidFerries: true,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_JWT_TOKEN}`,
          },
        }
      );
      setResp(r.data);
    } catch (e) {
      console.error(e);
      setResp(null);
      // alert("Error: " + e);
      toast({
        title: "Error",
        description: (e as Error).message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Flex direction="column" align="center" p={4} gap={4}>
      <Text fontSize="3xl" fontWeight="bold">
        Local LLM → Google Maps demo
      </Text>
      <Flex gap={2} alignItems={"center"}>
        <Input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Where to eat ramen near me?"
          style={{ width: 400 }}
        />
        <Button
          onClick={doSearch}
          isLoading={loading}
          colorScheme="teal"
          disabled={loading || prompt.trim() === ""}
        >
          Search
        </Button>
      </Flex>

      {loading && (
        <Flex
          mt={4}
          height={"80vh"}
          width={"100%"}
          justifyContent="center"
          alignItems="center"
        >
          <Spinner size="lg" mt={4} colorScheme="teal" />
        </Flex>
      )}
      <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
        {!loading &&
          resp?.places?.map((group: Group, i: number) => (
            <Flex key={i} direction="column" gap={2} mt={4} width="100%">
              <Flex>
                <Text color={"gray.600"}>Query:</Text>
                <Text fontWeight="bold" ml={2}>
                  {group.query}
                </Text>
              </Flex>
              <SimpleGrid columns={2} spacing={4} width="100%">
                {group.results.map((p: Result, j: number) => {
                  const decodedPath = p.directions?.polyline?.encodedPolyline
                    ? polyline
                        .decode(p.directions.polyline.encodedPolyline)
                        .map(([lat, lng]) => ({ lat, lng }))
                    : [];

                  return (
                    <Card key={j} width={"100%"} boxShadow="xl">
                      <CardHeader fontWeight="bold">{p.name}</CardHeader>
                      <CardBody gap={2} display="flex" flexDirection="column">
                        <Flex direction="column" gap={1}>
                          <Text fontSize="sm">{p.address}</Text>
                          {p.directions && (
                            <Text fontSize="xs" color="gray.600">
                              Distance:{" "}
                              {(p.directions.distanceMeters / 1000).toFixed(1)}{" "}
                              km · Duration:{" "}
                              {Math.floor(
                                parseFloat(p.directions.duration) / 60
                              )}{" "}
                              mins
                            </Text>
                          )}
                        </Flex>

                        {/* Interactive Map */}

                        <GoogleMap
                          mapContainerStyle={mapContainerStyle}
                          center={origin || centerFallback}
                          zoom={13}
                        >
                          {origin && <Marker position={origin} />}
                          <Marker position={{ lat: p.lat, lng: p.lng }} />
                          {decodedPath.length > 0 && (
                            <Polyline
                              path={decodedPath}
                              options={{
                                strokeColor: "#1976D2",
                                strokeOpacity: 0.8,
                                strokeWeight: 5,
                              }}
                            />
                          )}
                        </GoogleMap>
                      </CardBody>
                      <CardFooter>
                        <Button
                          as="a"
                          href={p.mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          size={"sm"}
                          colorScheme="blue"
                        >
                          Open in Maps
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </SimpleGrid>
            </Flex>
          ))}
      </LoadScript>
    </Flex>
  );
}

export default App;
