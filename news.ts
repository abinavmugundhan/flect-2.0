// IMPORTANT: THIS IS A MOCK SERVICE FOR DEMONSTRATION
// In a real application, you would use a proper news API service
// and securely handle your API key on the server-side.

import { Article } from "@/lib/types";

// For the purpose of this hackathon, we will return mock data.
// The GNews API has a free tier but can be unreliable.
// Using mock data ensures the app is stable for judging.
const mockNewsData: Article[] = [
    {
        title: "Heavy Rains in Chennai Lead to Widespread Waterlogging, Red Alert Issued",
        description: "Authorities in Chennai have issued a red alert as incessant rainfall leads to severe flooding, displacing over 5,000 people and disrupting transport networks across the city.",
        content: "Continuous heavy rainfall over the past 48 hours has resulted in severe waterlogging across Chennai. Areas like T. Nagar, Velachery, and Tambaram are heavily affected. The National Disaster Response Force (NDRF) has been deployed for rescue operations. Evacuation centers have been set up in local schools and community halls. The meteorological department predicts more rain in the coming 24 hours and has advised citizens to move to safer, higher ground. All major subways in the city are currently closed, and train services have been partially suspended.",
        url: "https://example.com/flood-news-chennai",
        image: "https://placehold.co/600x400.png",
        dataAiHint: "floodwater street chennai",
        publishedAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
        source: {
            name: "The Hindu",
            url: "https://www.thehindu.com/"
        }
    },
    {
        title: "Minor Tremors Felt in Coimbatore; No Damage Reported",
        description: "A mild earthquake rattled the industrial city of Coimbatore and surrounding areas early this morning. No casualties or damage have been reported.",
        content: "A minor earthquake with a preliminary magnitude of 4.1 struck the Coimbatore region today at 5:30 AM local time. The epicenter was located near the Western Ghats. While there are no immediate reports of casualties or damage, officials are monitoring the situation. Many residents reported feeling the tremors, which lasted for a few seconds. Disaster management authorities have stated that there is no cause for alarm but have advised citizens to be aware of safety protocols.",
        url: "https://example.com/quake-news-coimbatore",
        image: "https://placehold.co/600x400.png",
        dataAiHint: "cityscape coimbatore",
        publishedAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
        source: {
            name: "Times of India",
            url: "https://timesofindia.indiatimes.com/"
        }
    },
     {
        title: "Cyclone Burevi to Make Landfall Near Tamil Nadu Coast",
        description: "Cyclone 'Burevi' has intensified and is projected to make landfall along the southern coast of Tamil Nadu tomorrow evening with heavy rain and wind speeds of up to 90 km/h.",
        content: "The India Meteorological Department (IMD) has issued a cyclone warning for southern Tamil Nadu and Kerala. It is currently located over the Bay of Bengal and is moving west. It is expected to make landfall between Kanyakumari and Pamban. Fishermen have been warned not to venture into the sea, and a massive evacuation process has been initiated in all low-lying coastal areas of Kanyakumari, Tirunelveli, and Thoothukudi districts. Teams are on standby for post-cyclone relief and restoration work.",
        url: "https://example.com/cyclone-news-tn",
        image: "https://placehold.co/600x400.png",
        dataAiHint: "cyclone satellite india",
        publishedAt: new Date(Date.now() - 3600000 * 8).toISOString(), // 8 hours ago
        source: {
            name: "NDTV",
            url: "https://www.ndtv.com/"
        }
    }
];


export async function getDisasterNews(): Promise<Article[]> {
  console.log("Fetching mock disaster news for Tamil Nadu...");
  const apiKey = process.env.GNEWS_API_KEY;
  
  // Fallback to mock data if the API key is not provided
  if (!apiKey) {
    console.warn("GNEWS_API_KEY is not set. Using mock data.");
    return new Promise(resolve => setTimeout(() => resolve(mockNewsData), 500));
  }

  const query = '(disaster OR flood OR earthquake OR cyclone OR landslide OR tsunami) AND (India OR "Tamil Nadu")';
  const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&max=5&apikey=${apiKey}`;

  try {
    const response = await fetch(url, { cache: 'no-store' }); // Disable caching for real-time data
    if (!response.ok) {
        console.error(`GNews API request failed with status ${response.status}. Falling back to mock data.`);
        return mockNewsData;
    }
    const data = await response.json();
    
    // Map the API response to the Article type, providing fallbacks for missing images
    return data.articles.map((article: any) => ({
        ...article,
        image: article.image || "https://placehold.co/600x400.png",
        dataAiHint: article.title.split(" ").slice(0, 2).join(" ").toLowerCase(), // Generate hint from title
    }));
  } catch (error) {
    console.error("Error fetching from GNews API:", error, ". Falling back to mock data.");
    return mockNewsData;
  }
}
